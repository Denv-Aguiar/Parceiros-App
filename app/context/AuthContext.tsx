import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config/api";

interface AuthContextProps {
  user: any;
  store: any;
  loading: boolean;
  token: string | null;

  login: (email: string, senha: string) => Promise<boolean>;
  loadUserData: (forcedToken?: string) => Promise<void>;
  refreshStore: () => Promise<void>;
  updateStoreStatus: (isOnline: boolean) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextProps>({} as any);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [store, setStore] = useState(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const api = axios.create({
    baseURL: API_URL,
    timeout: 8000,
  });

  // =======================================================
  // Envia token em todas as requisiÇõÇæes
  // =======================================================
  api.interceptors.request.use((config) => {
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // =======================================================
  // Carrega token salvo na inicializaÇõÇœo
  // =======================================================
  useEffect(() => {
    async function loadInitialToken() {
      try {
        const savedToken = await AsyncStorage.getItem("token");

        if (savedToken) {
          setToken(savedToken);
          await loadUserData(savedToken); // jÇ­ carrega /me
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.log("Erro ao carregar token inicial:", error);
        setLoading(false);
      }
    }

    loadInitialToken();
  }, []);

  // =======================================================
  // LOGIN (limpa token antigo e busca loja atualizada)
  // =======================================================
  async function login(email: string, senha: string) {
    try {
      console.log("🔍 Tentando login em:", API_URL);
      console.log("🔍 URL completa:", `${API_URL}/auth/login`);
      const { data } = await api.post("/auth/login", { email, senha });

      if (!data.ok) return false;

      // limpa token antigo
      await AsyncStorage.removeItem("token");

      // salva token novo
      await AsyncStorage.setItem("token", data.token);

      setToken(data.token);
      setUser(data.user);
      setStore(data.store);

      // garante campos novos da loja
      await refreshStore();

      return true;
    } catch (err) {
      console.log("Erro login:", err);
      return false;
    }
  }

  // =======================================================
  // /ME (trata token invÇ­lido + limpa estado)
  // =======================================================
  async function loadUserData(forcedToken?: string) {
    const authToken = forcedToken || token;

    if (!authToken) {
      setLoading(false);
      return;
    }

    try {
      console.log("🔍 Tentando /me em:", API_URL);
      const { data } = await api.get("/me", {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (!data || !data.user) {
        await AsyncStorage.removeItem("token");
        setToken(null);
        setUser(null);
        setStore(null);
        setLoading(false);
        return;
      }

      setUser(data.user);
      setStore(data.store);

      // reforÇõÇœa busca dos campos novos da loja
      await refreshStore();
    } catch (err) {
      console.log("Erro /me:", err);

      await AsyncStorage.removeItem("token");
      setToken(null);
      setUser(null);
      setStore(null);
    }

    setLoading(false);
  }

  // =======================================================
  // BUSCA DETALHES DA LOJA (/store/me)
  // =======================================================
  async function refreshStore() {
    if (!token) return;
    try {
      const { data } = await api.get("/store/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStore(data);
    } catch (err) {
      console.log("Erro ao buscar loja (/store/me):", err);
    }
  }

  // =======================================================
  // ATUALIZA STATUS (abrir/fechar loja)
  // =======================================================
  async function updateStoreStatus(isOnline: boolean) {
    if (!token) return;
    try {
      await api.patch("/store/status", { is_online: isOnline });
      setStore((prev) => (prev ? { ...prev, is_online: isOnline } : prev));
    } catch (err) {
      console.log("Erro ao atualizar status da loja:", err);
    }
  }

  // =======================================================
  // LOGOUT (remove token primeiro)
  // =======================================================
  async function logout() {
    try {
      await AsyncStorage.removeItem("token");
    } catch (err) {
      console.log("Erro ao remover token:", err);
    }

    setToken(null);
    setUser(null);
    setStore(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        store,
        token,
        loading,
        login,
        loadUserData,
        refreshStore,
        updateStoreStatus,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthProvider;
