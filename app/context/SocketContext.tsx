import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { useAuth } from "./AuthContext";
import { API_ORIGIN } from "../config/api";

// Importação do socket.io-client
// socket.io-client exporta 'io' como named export
let io: any = null;

try {
  const socketModule = require("socket.io-client");
  // O módulo exporta: exports.io = lookup; exports.default = lookup;
  io = socketModule.io || socketModule.default;
  if (!io || typeof io !== "function") {
    console.warn("[Socket.IO] Função io não encontrada no módulo");
    io = null;
  }
} catch (error: any) {
  console.warn("[Socket.IO] Erro ao carregar socket.io-client:", error?.message || error);
  io = null;
}

interface SocketContextProps {
  socket: any | null;
  connected: boolean;
}

const SocketContext = createContext<SocketContextProps>({
  socket: null,
  connected: false,
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { token, store } = useAuth();
  const [socket, setSocket] = useState<any | null>(null);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<any | null>(null);

  useEffect(() => {
    // Se socket.io-client não está disponível, não tenta conectar
    if (!io) {
      console.warn("[Socket.IO] Módulo não disponível, pulando conexão");
      return;
    }

    if (!token || !store) {
      // Desconecta se não tem token ou loja
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
        setConnected(false);
      }
      return;
    }

    // Conecta ao servidor Socket.IO
    // Socket.IO usa a mesma porta do servidor HTTP, mas sem o /api
    const socketUrl = API_ORIGIN;
    console.log("[Socket.IO] Conectando a:", socketUrl);
    
    try {
      const newSocket = io(socketUrl, {
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      newSocket.on("connect", () => {
        console.log("[Socket.IO] Conectado ao servidor:", newSocket.id);
        setConnected(true);
        
        // Autentica com token
        newSocket.emit("authenticate", { token });
      });

      newSocket.on("disconnect", () => {
        console.log("[Socket.IO] Desconectado do servidor");
        setConnected(false);
      });

      newSocket.on("connect_error", (error: any) => {
        console.error("[Socket.IO] Erro de conexão:", error);
        setConnected(false);
      });

      socketRef.current = newSocket;
      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
        socketRef.current = null;
        setSocket(null);
        setConnected(false);
      };
    } catch (error) {
      console.error("[Socket.IO] Erro ao criar conexão:", error);
    }
  }, [token, store?.id]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
