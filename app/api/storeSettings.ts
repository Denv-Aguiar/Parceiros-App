import axios from "axios";
import { API_URL } from "../config/api";

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  // token será injetado pela tela via setHeader quando chamar as funções
  return config;
});

export type StoreSettingsPayload = {
  delivery_enabled: boolean;
  pickup_enabled: boolean;
  delivery_fee: string | number;
  min_delivery_value: string | number;
  delivery_radius_enabled: boolean;
  delivery_radius_km: string | number | null;
  delivery_time_label: string;
  service_fee?: string | number;
};

export async function getStoreSettings(token: string) {
  const { data } = await api.get("/store/settings", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export async function updateStoreSettings(token: string, payload: Partial<StoreSettingsPayload>) {
  const { data } = await api.put("/store/settings", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}
