import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./AuthContext";
import { CatalogContext } from "./CatalogContext";
import { API_URL } from "../config/api";

export type PromotionType = "product_discount" | "combo" | "flash_sale" | "category_discount" | "featured";
export type DiscountType = "percentage" | "fixed" | null;

export type Promotion = {
  id: number;
  store_id: number;
  type: PromotionType;
  name: string;
  products?: any;
  category_id?: number | null;
  discount_type?: DiscountType;
  discount_value?: number | null;
  combo_price?: number | null;
  start_at?: string | null;
  end_at?: string | null;
  days_of_week?: number[] | null;
  time_start?: string | null;
  time_end?: string | null;
  duration_minutes?: number | null;
  active: boolean;
  status_label?: string;
};

type PromotionsContextValue = {
  promotions: Promotion[];
  loading: boolean;
  loadPromotions: () => Promise<void>;
  createPromotion: (data: Partial<Promotion>) => Promise<Promotion>;
  updatePromotion: (id: number, data: Partial<Promotion>) => Promise<Promotion>;
  togglePromotionStatus: (id: number, active: boolean) => Promise<Promotion>;
  deletePromotion: (id: number) => Promise<void>;
};

const PromotionsContext = createContext<PromotionsContextValue>({} as any);

export function PromotionsProvider({ children }) {
  const { token, store } = useAuth();
  const { loadProducts } = React.useContext(CatalogContext);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(false);

  const api = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL, timeout: 12000 });
    instance.interceptors.request.use(async (config) => {
      const storageToken = await AsyncStorage.getItem("token");
      const authToken = token || storageToken;
      if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
      return config;
    });
    return instance;
  }, [token]);

  const loadPromotions = async () => {
    if (!store?.id) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/promotions/store/${store.id}`);
      setPromotions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Erro ao carregar promoções:", err);
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  const createPromotion = async (data: Partial<Promotion>) => {
    const { data: created } = await api.post("/promotions", data);
    await loadPromotions();
    loadProducts?.();
    return created;
  };

  const updatePromotion = async (id: number, data: Partial<Promotion>) => {
    const { data: updated } = await api.put(`/promotions/${id}`, data);
    await loadPromotions();
    loadProducts?.();
    return updated;
  };

  const togglePromotionStatus = async (id: number, active: boolean) => {
    const { data: updated } = await api.patch(`/promotions/${id}/status`, { active });
    await loadPromotions();
    loadProducts?.();
    return updated;
  };

  const deletePromotion = async (id: number) => {
    try {
      await api.delete(`/promotions/${id}`);
      await loadPromotions();
      loadProducts?.();
    } catch (err: any) {
      const msg = err?.response?.data?.error || "Erro ao excluir promoção.";
      throw new Error(msg);
    }
  };

  // Carrega promoções automaticamente ao mudar/entrar na loja
  useEffect(() => {
    if (store?.id) {
      loadPromotions();
    } else {
      setPromotions([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store?.id]);

  return (
    <PromotionsContext.Provider
      value={{
        promotions,
        loading,
        loadPromotions,
        createPromotion,
        updatePromotion,
        togglePromotionStatus,
        deletePromotion,
      }}
    >
      {children}
    </PromotionsContext.Provider>
  );
}

export function usePromotions() {
  return useContext(PromotionsContext);
}

export default PromotionsProvider;
