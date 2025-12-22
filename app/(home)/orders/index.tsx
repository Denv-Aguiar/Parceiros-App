import React, { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Image, AppState, AppStateStatus, Animated } from "react-native";
import axios from "axios";
import { Feather } from "@expo/vector-icons";

import { useRouter } from "expo-router";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import OrdersList from "../../components/orders/OrdersList";
import { Order, OrderStatus } from "../../components/orders/StatusMeta";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

const statusTabs: { value: OrderStatus | "todos"; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "novo", label: "Em aberto" },
  { value: "entregue", label: "Concluídos" },
  { value: "cancelado", label: "Cancelados" },
];

const formatCurrency = (value: number | string | null | undefined) => {
  const num = Number(value || 0);
  return `R$ ${num.toFixed(2).replace(".", ",")}`;
};

const formatHour = (value?: string | null) => {
  if (!value) return "--";
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

const mapOrderBase = (order: any): Order => ({
  id: String(order.id ?? order.code ?? Math.random()),
  code: order.code || String(order.id || ""),
  customer: order.customer || order.customer_name || "Cliente",
  total: formatCurrency(order.total || order.total_amount),
  status: (order.status || "novo") as OrderStatus,
  bucket: (["hoje", "ontem", "7d"].includes(order.bucket) ? order.bucket : "hoje") as Order["bucket"],
  placedAt: formatHour(order.placedAt || order.placed_at),
  slaMinutes: Number(order.slaMinutes ?? order.sla_minutes ?? 0),
  eta: order.eta || order.eta_at ? formatHour(order.eta || order.eta_at) : undefined,
  deliveryMethod: (order.deliveryMethod || order.delivery_method || "entrega") as Order["deliveryMethod"],
  payment: order.payment || order.payment_method || "N/I",
  address: order.address || order.address_line || "",
  items: [],
  timeline: [],
});

const mapOrderDetail = (order: any): Order => {
  const base = mapOrderBase(order);

  const items = Array.isArray(order.items)
    ? order.items.map((item: any) => ({
        name: item.name,
        qty: item.qty,
        note: item.note,
        price: formatCurrency(item.unit_price || item.price),
      }))
    : [];

  const timelineSource = order.timeline || order.events || [];
  const timeline = Array.isArray(timelineSource)
    ? timelineSource.map((e: any) => ({
        label: e.label || e.status || "Status",
        time: e.time || formatHour(e.occurred_at),
        done: e.done ?? true,
      }))
    : [];

  return { ...base, items, timeline };
};

export default function OrdersScreen() {
  const router = useRouter();
  const { user, store, token } = useAuth();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "todos">("todos");
  const [dateFilter, setDateFilter] = useState<Order["bucket"] | "todos">("todos");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const isInitialLoadRef = useRef(true);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: API_URL,
      timeout: 15000,
    });
    instance.interceptors.request.use((config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    return instance;
  }, [token]);

  // Função para carregar pedidos com loading (carregamento inicial)
  const loadOrders = useCallback(async (showLoading = true) => {
    if (!token) return;
    if (showLoading) {
      setLoadingList(true);
    } else {
      setIsRefreshing(true);
      // Animação de pulso quando atualiza
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
    setError(null);
    try {
      const { data } = await api.get("/orders", {
        params: { status: statusFilter, period: dateFilter },
      });
      const mapped = Array.isArray(data) ? data.map(mapOrderBase) : [];
      setOrders(mapped);
      isInitialLoadRef.current = false;
    } catch (err) {
      console.log("Erro ao carregar pedidos:", err);
      // Só mostra erro no carregamento inicial, não nas atualizações silenciosas
      if (showLoading || isInitialLoadRef.current) {
        setError("Não foi possível carregar os pedidos agora.");
        setOrders([]);
      }
    } finally {
      if (showLoading) {
        setLoadingList(false);
      } else {
        setIsRefreshing(false);
      }
    }
  }, [api, statusFilter, dateFilter, token, pulseAnim]);


  // Carregamento inicial
  useEffect(() => {
    loadOrders(true);
  }, [statusFilter, dateFilter]); // Recarrega quando filtros mudam

  // Polling em tempo real - atualização constante a cada 2 segundos
  useEffect(() => {
    if (!token) return;

    // Limpa intervalo anterior se existir
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    // Função para verificar se deve atualizar
    const shouldUpdate = () => {
      return appStateRef.current === 'active' && !loadingList;
    };

    // Inicia polling - atualização constante em tempo real
    pollingIntervalRef.current = setInterval(() => {
      if (shouldUpdate()) {
        loadOrders(false); // Atualização silenciosa (sem loading)
      }
    }, 2000); // Atualiza a cada 2 segundos para tempo real

    // Cleanup
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [token, statusFilter, dateFilter, loadingList, loadOrders]);

  // Monitora estado do app (foreground/background)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {
        // App voltou ao foreground - recarrega imediatamente
        loadOrders(false);
      }
      appStateRef.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    if (!search) return orders;
    const term = search.toLowerCase();
    return orders.filter((o) => o.code?.toLowerCase().includes(term));
  }, [orders, search]);

  return (
    <View style={styles.container}>
      <Header
        onMenuPress={() => setIsSidebarOpen(true)}
        storeName={store?.nome_fantasia}
        isOnline={store?.is_online}
      />

      <Sidebar
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        storeName={store?.nome_fantasia}
        userName={user?.nome}
        userEmail={user?.email}
      />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Pedidos</Text>

        <View style={styles.tabsRow}>
          {statusTabs.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <TouchableOpacity key={tab.value} style={styles.tabItem} onPress={() => setStatusFilter(tab.value)} activeOpacity={0.8}>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</Text>
                {active && <View style={styles.tabUnderline} />}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.searchBox}>
          <Feather name="search" size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Digite o número do pedido"
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {loadingList ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#EA1D2C" />
            <Text style={styles.loadingText}>Carregando pedidos...</Text>
          </View>
        ) : filteredOrders.length === 0 ? (
          <View style={styles.emptyBox}>
            <Image source={require("../../../assets/dummy/no-orders.png")} style={styles.emptyImage} resizeMode="contain" />
            <Text style={styles.emptyTitle}>Nenhum pedido encontrado</Text>
            <Text style={styles.emptySubtitle}>Tente outro status ou pesquise um número.</Text>
          </View>
        ) : (
          <>
            <View style={styles.listHeader}>
              <View style={styles.listHeaderLeft}>
                <Text style={styles.listTitle}>Pedidos</Text>
                {isRefreshing && (
                  <Animated.View style={[styles.refreshingIndicator, { transform: [{ scale: pulseAnim }] }]}>
                    <View style={styles.refreshingDot} />
                  </Animated.View>
                )}
              </View>
              <View style={styles.listHeaderRight}>
                <Feather name="clock" size={16} color="#6B7280" />
                <Text style={styles.listHeaderText}>SLA médio 18 min</Text>
              </View>
            </View>
            <OrdersList
              orders={filteredOrders}
              onSelect={(order) => {
                router.push(`/(home)/orders/${order.id}`);
              }}
            />
          </>
        )}
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { paddingBottom: 48, paddingHorizontal: 16 },
  pageTitle: { fontSize: 26, fontWeight: "900", color: "#101010", marginTop: 10, marginBottom: 8 },
  tabsRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  tabItem: { alignItems: "center" },
  tabLabel: { fontSize: 16, color: "#7a7a7a", fontWeight: "700" },
  tabLabelActive: { color: "#e60012" },
  tabUnderline: { marginTop: 6, height: 2, width: "100%", backgroundColor: "#e60012", borderRadius: 4 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#f7f7f7",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#ededed",
    marginBottom: 20,
  },
  searchInput: { flex: 1, fontSize: 16, color: "#111" },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 12,
  },
  listHeaderLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  listTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  listHeaderRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  listHeaderText: { color: "#6B7280", fontWeight: "600" },
  refreshingIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    justifyContent: "center",
    alignItems: "center",
  },
  refreshingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981",
    opacity: 0.6,
  },
  loadingBox: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingVertical: 24,
    alignItems: "center",
    gap: 8,
  },
  loadingText: { color: "#6B7280", fontWeight: "600" },
  errorText: { color: "#B91C1C", marginBottom: 12, fontWeight: "700" },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 30,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  emptyImage: { width: 240, height: 200, marginBottom: 16, opacity: 0.9 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A", marginBottom: 6 },
  emptySubtitle: { color: "#6B7280", fontSize: 14 },
});
