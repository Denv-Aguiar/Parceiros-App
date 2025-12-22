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

export type DayKey = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export type DayConfig = {
  enabled: boolean;
  open: string;
  close: string;
};

export type OpeningHours = Record<DayKey, DayConfig>;

export type VisibilitySettings = {
  isOpen: boolean;
  useSchedule: boolean;
  openTime: string;
  closeTime: string;
  closedMessage: string;
};

export type StoreHoursPayload = {
  opening_hours?: OpeningHours;
  auto_open_close_enabled?: boolean;
  closed_message?: string;
};

export async function getStoreHours(token: string) {
  const { data } = await api.get("/store/settings", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    opening_hours: data.opening_hours || null,
    auto_open_close_enabled: data.auto_open_close_enabled || false,
    closed_message: data.closed_message || null,
  };
}

export async function updateStoreHours(token: string, payload: StoreHoursPayload) {
  const { data } = await api.put("/store/settings", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}
