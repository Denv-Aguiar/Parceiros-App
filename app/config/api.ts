import { Platform } from "react-native";

/**
 * Configuração centralizada da API
 * 
 * Para mudar o IP, edite apenas a constante DEFAULT_API_HOST abaixo
 * ou defina a variável de ambiente EXPO_PUBLIC_API_URL
 */

// IP padrão da API - ALTERE AQUI quando mudar de rede
const DEFAULT_API_HOST = "192.168.0.103";
const API_PORT = "3334";
const API_PATH = "/api";

/**
 * Resolve a URL base da API
 * Prioridade:
 * 1. Variável de ambiente EXPO_PUBLIC_API_URL
 * 2. Web: usa o hostname atual
 * 3. Mobile: usa o DEFAULT_API_HOST configurado acima
 */
export const resolveApiBase = (): string => {
  // 1. Verifica variável de ambiente (maior prioridade)
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // 2. Web: usa o hostname atual
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:${API_PORT}${API_PATH}`;
  }

  // 3. Mobile: usa o IP padrão configurado
  return `http://${DEFAULT_API_HOST}:${API_PORT}${API_PATH}`;
};

/**
 * URL base da API
 */
export const API_URL = resolveApiBase();

// Debug: log da URL gerada (remover em produção se necessário)
if (__DEV__) {
  console.log("🔧 API_URL configurada:", API_URL);
  console.log("🔧 API_ORIGIN configurado:", API_URL.replace(/\/api$/, ""));
}

/**
 * Origem da API (sem o /api no final)
 */
export const API_ORIGIN = API_URL.replace(/\/api$/, "");

/**
 * Função helper para normalizar URLs relativas
 */
export const normalizeUrl = (url?: string | null): string | null => {
  if (!url) return null;
  
  try {
    const base = new URL(API_ORIGIN);
    const parsed = new URL(url, API_ORIGIN);
    parsed.protocol = base.protocol;
    parsed.host = base.host;
    return parsed.toString();
  } catch {
    if (url.startsWith("/")) return `${API_ORIGIN}${url}`;
    return url;
  }
};
