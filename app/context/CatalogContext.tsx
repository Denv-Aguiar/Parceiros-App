import React, { createContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./AuthContext";
// 💡 CORREÇÃO CRÍTICA: Importar Platform para lógica condicional (se usada)
import { Platform, AppState } from "react-native";
import { API_URL } from "../config/api"; 

type CatalogContextValue = {
  storeId: number | null;
  categories: any[];
  products: any[];
  addonGroups: any[];
  loadCategories: () => Promise<void>;
  createCategory: (payload: { name: string; order?: number }) => Promise<void>;
  editCategory: (
    id: number,
    payload: { name?: string; order?: number; active?: boolean }
  ) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;
  loadProducts: () => Promise<void>;
  createProduct: (payload: any) => Promise<any>;
  updateProduct: (id: number, payload: any) => Promise<any>;
  deleteProduct: (id: number) => Promise<void>;
  loadAddonGroups: () => Promise<void>;
  createAddonGroup: (payload: {
    name: string;
    min?: number;
    max?: number;
    required?: boolean;
  }) => Promise<any>;
  createAddonItem: (payload: {
    group_id?: number;
    addon_group_id?: number;
    name: string;
    price: any;
    image?: any;
    selectedFile?: any;
    active?: boolean;
  }) => Promise<any>;
  updateAddonGroup: (id: number, data: any) => Promise<void>;
  deleteAddonGroup: (id: number) => Promise<void>;
  updateAddonItem: (id: number, data: any) => Promise<void>;
  deleteAddonItem: (id: number) => Promise<void>;
};

export const CatalogContext = createContext<CatalogContextValue>({} as any);

export function CatalogProvider({ children }) {
  const { token, store } = useAuth();
  const storeId = store?.id || null;

  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: API_URL,
      // 🔥 CORREÇÃO 1: Aumentar o timeout para upload de arquivos
      timeout: 30000, // 30 segundos
    });

    instance.interceptors.request.use(async (config) => {
      // Token salvo no AuthContext; fallback para AsyncStorage se o app reiniciar
      const storageToken = await AsyncStorage.getItem("token");
      const authToken = token || storageToken;

      if (authToken) {
        config.headers.Authorization = `Bearer ${authToken}`;
      }
      // Garante que o Axios não tente serializar FormData como JSON
      if (config.data instanceof FormData) {
        config.headers["Content-Type"] = "multipart/form-data";
      }
      return config;
    });

    return instance;
  }, [token]);

  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [addonGroups, setAddonGroups] = useState<any[]>([]);

  // ============================
  // CATEGORIAS
  // ============================
  async function loadCategories() {
    if (!storeId) return;
    try {
      const { data } = await api.get(`/categories/store/${storeId}`);
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Erro ao carregar categorias:", err);
    }
  }

  async function createCategory({ name, order }: { name: string; order?: number }) {
    if (!storeId) return;
    try {
      await api.post("/categories", {
        name,
        order: order || 0,
        store_id: storeId,
      });
      await loadCategories();
    } catch (err) {
      console.log("Erro ao criar categoria:", err);
    }
  }

  async function editCategory(
    id: number,
    { name, order, active }: { name?: string; order?: number; active?: boolean }
  ) {
    try {
      await api.put(`/categories/${id}`, {
        name,
        order,
        active,
      });
      await loadCategories();
    } catch (err) {
      console.log("Erro ao editar categoria:", err);
    }
  }

  async function deleteCategory(id: number) {
    try {
      await api.delete(`/categories/${id}`);
      await loadCategories();
    } catch (err) {
      console.log("Erro ao excluir categoria:", err);
    }
  }

  // ============================
  // PRODUTOS
  // ============================
  async function loadProducts() {
    if (!storeId) return;
    try {
      const { data } = await api.get(`/products/store/${storeId}`);
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Erro ao carregar produtos:", err);
    }
  }

  function appendFormData(form: FormData, key: string, value: any) {
    if (value === undefined || value === null || value === "") return;
    form.append(key, value);
  }

  async function createProduct(payload: any) {
    if (!storeId) return;
    try {
      const form = new FormData();

      appendFormData(form, "store_id", String(storeId));
      appendFormData(form, "category_id", String(payload.category_id));
      appendFormData(form, "name", payload.name);
      appendFormData(form, "description", payload.description || "");
      appendFormData(form, "price", String(payload.price).replace(",", "."));
      appendFormData(form, "type", payload.type);
      appendFormData(form, "featured", String(!!payload.featured));
      appendFormData(form, "stockControl", String(!!payload.stockControl));
      appendFormData(form, "stockQty", payload.stockQty);
      appendFormData(form, "serve", payload.serve);
      appendFormData(form, "weight", payload.weight);
      appendFormData(form, "weightUnit", payload.weightUnit || "g");

      appendFormData(form, "tags", JSON.stringify(payload.tags || []));
      appendFormData(form, "drinks", JSON.stringify(payload.drinks || []));
      appendFormData(form, "addonGroups", JSON.stringify(payload.addonGroups || []));

      // Foto opcional
      if (payload.image?.file) {
        form.append("image", payload.image.file, payload.image.name || "product.jpg");
      } else if (payload.image?.uri) {
        // Uso 'image/jpg' como fallback mais seguro
        appendFormData(form, "image", {
          uri: payload.image.uri,
          name: payload.image.name || "product.jpg",
          type: payload.image.type || "image/jpg", 
        } as any);
      }

      const { data } = await api.post("/products", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await Promise.all([loadProducts(), loadCategories()]);
      return data;
    } catch (err) {
      console.log("Erro ao criar produto:", err);
      throw err;
    }
  }

  async function updateProduct(id: number, payload: any) {
    if (!storeId) return;
    try {
      const form = new FormData();

      appendFormData(form, "category_id", payload.category_id);
      appendFormData(form, "name", payload.name);
      appendFormData(form, "description", payload.description);
      appendFormData(form, "price", String(payload.price).replace(",", "."));
      appendFormData(form, "type", payload.type);
      appendFormData(form, "featured", String(!!payload.featured));
      appendFormData(form, "stockControl", String(!!payload.stockControl));
      appendFormData(form, "stockQty", payload.stockQty);
      appendFormData(form, "serve", payload.serve);
      appendFormData(form, "weight", payload.weight);
      appendFormData(form, "weightUnit", payload.weightUnit || "g");
      appendFormData(form, "tags", JSON.stringify(payload.tags || []));
      appendFormData(form, "drinks", JSON.stringify(payload.drinks || []));
      appendFormData(form, "addonGroups", JSON.stringify(payload.addonGroups || []));

      if (payload.image?.file) {
        form.append("image", payload.image.file, payload.image.name || "product.jpg");
      } else if (payload.image?.uri) {
        appendFormData(form, "image", {
          uri: payload.image.uri,
          name: payload.image.name || "product.jpg",
          type: payload.image.type || "image/jpg",
        } as any);
      }

      const { data } = await api.put(`/products/${id}`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await Promise.all([loadProducts(), loadCategories()]);
      return data;
    } catch (err) {
      console.log("Erro ao editar produto:", err);
      throw err;
    }
  }

  async function deleteProduct(id: number) {
    try {
      await api.delete(`/products/${id}`);
      await Promise.all([loadProducts(), loadCategories()]);
    } catch (err) {
      console.log("Erro ao excluir produto:", err);
      throw err;
    }
  }

  // ============================
  // COMPLEMENTOS
  // ============================
  async function loadAddonGroups() {
    if (!storeId) return;
    try {
      const { data } = await api.get(`/addons/groups/${storeId}`);
      setAddonGroups(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Erro ao carregar grupos:", err);
    }
  }

  async function createAddonGroup({
    name,
    min,
    max,
    required = false,
  }: {
    name: string;
    min?: number;
    max?: number;
    required?: boolean;
  }) {
    if (!storeId) return null;
    try {
      const { data } = await api.post("/addons/groups", {
        store_id: storeId,
        name,
        min: min ?? 0,
        max: max ?? 1,
        required,
      });
      await loadAddonGroups();
      return data;
    } catch (err) {
      console.log("Erro ao criar grupo:", err);
      throw err;
    }
  }

async function createAddonItem(payload: any) {
  try {
    const form = new FormData();

    form.append("group_id", String(payload.group_id));
    form.append("name", payload.name);
    form.append("price", String(payload.price).replace(",", "."));
    form.append("active", "1");

    // ===============================================
    // CORREÇÃO: Lógica unificada para anexar o arquivo 
    // e remover o uso direto de 'fetch'
    // ===============================================
    if (payload.selectedFile || payload.file) {
        const fileToUpload = payload.selectedFile || payload.file;
        
        // No React Native/Expo, o formato esperado para anexar o arquivo é { uri, name, type }
        // Se o arquivo for um objeto File nativo (Web), ele também será tratado corretamente.
        if (fileToUpload.uri) {
          form.append("image", {
            uri: fileToUpload.uri,
            name: fileToUpload.name || "addon.jpg",
            type: fileToUpload.type || "image/jpeg", // Garantindo um MIME type válido
          } as any);
        } else {
          // Fallback para Web onde fileToUpload é o objeto File nativo
          form.append("image", fileToUpload);
        }
    }
    
    // CORREÇÃO CRÍTICA: Usar a instância AXIOS (api) para consistência
    // O header 'Content-Type: multipart/form-data' será adicionado
    // pelo interceptor do axios ou inferido corretamente.
    const { data } = await api.post("/addons/items", form, {
        headers: { "Content-Type": "multipart/form-data" }, // Força o header
    });

    await loadAddonGroups();

    return data;

  } catch (err) {
    console.error("Erro ao criar item:", err);
    throw err;
  }
}




  async function updateAddonGroup(id: number, data: any) {
    await api.put(`/addons/groups/${id}`, data);
    await loadAddonGroups();
  }

  async function deleteAddonGroup(id: number) {
    await api.delete(`/addons/groups/${id}`);
    await loadAddonGroups();
  }

  async function updateAddonItem(id: number, data: any) {
    const hasFile = data?.selectedFile || data?.image?.uri;
    if (hasFile) {
      const form = new FormData();
      if (data.name !== undefined) form.append("name", data.name);
      if (data.price !== undefined)
        form.append("price", String(data.price).replace(",", "."));
      if (data.active !== undefined) form.append("active", String(data.active));

      const fileToUpload = data.selectedFile || data.image;

      if (fileToUpload) {
        if (fileToUpload.uri) {
          // 🔥 CORREÇÃO 4: Aplicar o mesmo ajuste de type seguro no update
          form.append("image", {
            uri: fileToUpload.uri,
            name: fileToUpload.name || `addon_${Date.now()}.jpg`,
            type: fileToUpload.type || "image/jpg", 
          } as any);
        } else {
          form.append("image", fileToUpload);
        }
      }

      await api.put(`/addons/items/${id}`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    } else {
      await api.put(`/addons/items/${id}`, data);
    }
    await loadAddonGroups();
  }

  async function deleteAddonItem(id: number) {
    await api.delete(`/addons/items/${id}`);
    await loadAddonGroups();
  }

  // ============================
  // AUTOLOAD
  // ============================
  useEffect(() => {
    if (storeId) {
      loadCategories();
      loadProducts();
      loadAddonGroups();
    }
  }, [storeId]);

  // Atualiza em tempo real quando o app volta para o primeiro plano
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && storeId) {
        loadCategories();
        loadProducts();
        loadAddonGroups();
      }
    });
    return () => sub.remove();
  }, [storeId]);

  const value: CatalogContextValue = {
    storeId,
    categories,
    products,
    addonGroups,
    loadCategories,
    createCategory,
    editCategory,
    deleteCategory,
    loadProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    loadAddonGroups,
    createAddonGroup,
    createAddonItem,
    updateAddonGroup,
    deleteAddonGroup,
    updateAddonItem,
    deleteAddonItem,
  };

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export default CatalogProvider;
