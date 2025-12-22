import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import DeliveryMetrics from "../../components/delivery/DeliveryMetrics";
import DeliveryCard, { Delivery } from "../../components/delivery/DeliveryCard";
import DeliveryFormModal from "../../components/delivery/DeliveryFormModal";
import DeliveryDetails from "../../components/delivery/DeliveryDetails";
import DeliveryRequestModal from "../../components/delivery/DeliveryRequestModal";
import { API_URL } from "../../config/api";

type AppFilterKey = "online" | "offline" | "in_route";

export default function DeliveryScreen() {
  const { store, user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [appFilter, setAppFilter] = useState<AppFilterKey>("online");
  const [tab, setTab] = useState<"store" | "app">("store");
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [detailData, setDetailData] = useState<Delivery | null>(null);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [requestVisible, setRequestVisible] = useState(false);
  const [requestDelivery, setRequestDelivery] = useState<Delivery | null>(null);
  const [requestStatus, setRequestStatus] = useState<"searching" | "accepted" | "failed">("searching");
  const [requestMessage, setRequestMessage] = useState("Aguardando confirmação do entregador...");
  const [requestCountdown, setRequestCountdown] = useState(9);
  const requestTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Prestadores do app: origin === "app" ou "provider"; demais ficam na aba Loja
  const providerDeliveries = useMemo(
    () => deliveries.filter((d) => d.origin === "app" || d.origin === "provider"),
    [deliveries]
  );
  const storeDeliveries = useMemo(() => deliveries.filter((d) => d.origin !== "app" && d.origin !== "provider"), [deliveries]);

  const filtered = useMemo(() => {
    const source = tab === "store" ? storeDeliveries : providerDeliveries;
    if (tab === "app") {
      if (appFilter === "online") return source.filter((d) => d.status === "online");
      if (appFilter === "offline") return source.filter((d) => d.status === "offline" || d.status === "inactive");
      if (appFilter === "in_route") return source.filter((d) => d.status === "in_route");
      return source;
    }
    return source;
  }, [appFilter, tab, storeDeliveries, providerDeliveries]);

  const metrics = useMemo(() => {
    const source = tab === "store" ? storeDeliveries : providerDeliveries;
    const online = source.filter((d) => d.status === "online").length;
    const inRoute = source.filter((d) => d.status === "in_route").length;
    return { online, total: source.length, inRoute };
  }, [tab, storeDeliveries, providerDeliveries]);

  useEffect(() => {
    loadDeliveries();
    return () => {
      if (requestTimer.current) clearTimeout(requestTimer.current);
    };
  }, []);

  const authHeader = async () => {
    const token = await AsyncStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadDeliveries = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/delivery`, {
        headers: { "Content-Type": "application/json", ...(await authHeader()) },
      });
      const json = await res.json();
      if (!res.ok) {
        console.log("Erro ao carregar entregadores (status)", res.status, json);
        setDeliveries([]);
        return;
      }
      const list = Array.isArray(json) ? json : json?.data;
      console.log("Deliveries carregados:", Array.isArray(list) ? list.length : 0, list?.[0]);
      setDeliveries(Array.isArray(list) ? list : []);
    } catch (err) {
      console.log("Erro ao carregar entregadores:", err);
      try {
        const res2 = await fetch(`${API_URL.replace(/\/$/, "")}/delivery`, { headers: { ...(await authHeader()) } });
        const txt = await res2.text();
        console.log("Resposta bruta /delivery:", txt);
      } catch {}
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onSaveDelivery = async (form: FormData) => {
    try {
      const method = selectedDelivery ? "PUT" : "POST";
      const url = selectedDelivery
        ? `${API_URL.replace(/\/$/, "")}/delivery/${selectedDelivery.id}`
        : `${API_URL.replace(/\/$/, "")}/delivery`;

      const headers: any = { ...(await authHeader()) };
      await fetch(url, { method, headers, body: form });

      setIsModalOpen(false);
      setSelectedDelivery(null);
      await loadDeliveries();
    } catch (err) {
      Alert.alert("Erro", "Não foi possível salvar o entregador.");
    }
  };

  const onDelete = (delivery: Delivery) => {
    Alert.alert("Remover entregador", `Deseja remover ${delivery.name}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: async () => {
          try {
            await fetch(`${API_URL.replace(/\/$/, "")}/delivery/${delivery.id}`, {
              method: "DELETE",
              headers: { ...(await authHeader()) },
            });
            await loadDeliveries();
          } catch (err) {
            Alert.alert("Erro", "Não foi possível remover.");
          }
        },
      },
    ]);
  };

  const onToggle = async (delivery: Delivery) => {
    try {
      const nextStatus = delivery.status === "inactive" ? "online" : "inactive";
      await fetch(`${API_URL.replace(/\/$/, "")}/delivery/${delivery.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...(await authHeader()) },
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadDeliveries();
    } catch (err) {
      Alert.alert("Erro", "Não foi possível atualizar status.");
    }
  };

  const openDetails = async (delivery: Delivery) => {
    try {
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/delivery/${delivery.id}`, {
        headers: { ...(await authHeader()) },
      });
      const json = await res.json();
      setDetailData(json || delivery);
      setDetailVisible(true);
    } catch (err) {
      Alert.alert("Erro", "Não foi possível carregar detalhes.");
    }
  };

  const openHistory = async (delivery: Delivery) => {
    try {
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/delivery/${delivery.id}/history`, {
        headers: { ...(await authHeader()) },
      });
      const json = await res.json();
      setHistoryItems(Array.isArray(json?.history) ? json.history : []);
      setHistoryVisible(true);
    } catch (err) {
      Alert.alert("Erro", "Não foi possível carregar histórico.");
    }
  };

  const startRequestFlow = (delivery: Delivery) => {
    if (requestTimer.current) clearTimeout(requestTimer.current);
    if (countdownTimer.current) clearInterval(countdownTimer.current);
    setRequestDelivery(delivery);
    setRequestStatus("searching");
    setRequestMessage("Aguardando confirmação do entregador...");
    setRequestCountdown(9);
    setRequestVisible(true);

    requestTimer.current = setTimeout(() => {
      setRequestStatus("accepted");
      setRequestMessage("Entregador aceitou o serviço. Em breve estará a caminho!");
      requestTimer.current = setTimeout(() => {
        setRequestVisible(false);
        setRequestDelivery(null);
      }, 1500);
    }, 3000);

    countdownTimer.current = setInterval(() => {
      setRequestCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimer.current as any);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelRequestFlow = () => {
    if (requestTimer.current) clearTimeout(requestTimer.current);
    if (countdownTimer.current) clearInterval(countdownTimer.current);
    setRequestVisible(false);
    setRequestDelivery(null);
    setRequestStatus("searching");
    setRequestMessage("Aguardando confirmação do entregador...");
    setRequestCountdown(9);
  };

  return (
    <View style={styles.safe}>
      <Header onMenuPress={() => setIsSidebarOpen(true)} storeName={store?.nome_fantasia} isOnline={store?.is_online} />
      <Sidebar
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        storeName={store?.nome_fantasia}
        userName={user?.nome}
        userEmail={user?.email}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadDeliveries(); }} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Entregadores</Text>
            <Text style={styles.subtitle}>Gerencie os entregadores do seu negócio</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setIsModalOpen(true)}>
            <Feather name="plus" size={18} color="#fff" />
            <Text style={styles.addBtnText}>Adicionar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabRow}>
          {[
            { key: "store", label: "Loja" },
            { key: "app", label: "App" },
          ].map((t) => {
            const active = tab === t.key;
            return (
              <TouchableOpacity key={t.key} style={[styles.tab, active && styles.tabActive]} onPress={() => setTab(t.key as any)}>
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <DeliveryMetrics onlineNow={metrics.online} total={metrics.total} inRoute={metrics.inRoute} />

        {tab === "app" && (
          <View style={styles.appFilterRow}>
            {(["online", "in_route", "offline"] as AppFilterKey[]).map((key) => {
              const active = appFilter === key;
              const label = key === "in_route" ? "Em entrega" : key === "online" ? "Online" : "Offline";
              return (
                <TouchableOpacity key={key} style={[styles.appChip, active && styles.appChipActive]} onPress={() => setAppFilter(key)}>
                  <Text style={[styles.appChipText, active && styles.appChipTextActive]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#e60012" />
            <Text style={styles.loadingText}>Carregando entregadores...</Text>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Feather name="truck" size={20} color="#9ca3af" />
            <Text style={styles.emptyTitle}>Nenhum entregador encontrado</Text>
            <Text style={styles.emptySubtitle}>Adicione entregadores para acompanhar disponibilidade e desempenho.</Text>
          </View>
        ) : (
          filtered.map((delivery) => (
            <DeliveryCard
              key={delivery.id}
              delivery={delivery}
              onEdit={(d) => {
                setSelectedDelivery(d);
                setIsModalOpen(true);
              }}
              onDetails={() => openDetails(delivery)}
              onHistory={() => openHistory(delivery)}
              onRequest={() => startRequestFlow(delivery)}
              onToggle={onToggle}
              onRemove={onDelete}
            />
          ))
        )}
      </ScrollView>

      <DeliveryFormModal
        visible={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedDelivery(null);
        }}
        onSave={onSaveDelivery}
        initial={selectedDelivery || undefined}
      />

      {/* Detalhes */}
      <ModalWrapper visible={detailVisible} onClose={() => setDetailVisible(false)}>
        {detailData ? (
          <DeliveryDetails
            delivery={detailData as Delivery}
            stats={{ total: detailData.completed || 0, avgTime: "--", rating: Number(detailData.rating || 0), complaints: 0 }}
            finance={{
              earnings: detailData.fee ? `R$ ${detailData.fee}` : "R$ 0",
              pending: "--",
              fee: detailData.fee ? `R$ ${detailData.fee}` : "R$ 0",
            }}
            onEdit={() => {
              setSelectedDelivery(detailData as Delivery);
              setIsModalOpen(true);
              setDetailVisible(false);
            }}
            onToggle={() => {
              onToggle(detailData as Delivery);
              setDetailVisible(false);
            }}
            onRemove={() => {
              onDelete(detailData as Delivery);
              setDetailVisible(false);
            }}
          />
        ) : (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#e60012" />
          </View>
        )}
      </ModalWrapper>

      {/* Histórico */}
      <ModalWrapper visible={historyVisible} onClose={() => setHistoryVisible(false)}>
        <View style={{ padding: 16, maxHeight: "100%" }}>
          <Text style={{ fontSize: 18, fontWeight: "900", marginBottom: 10 }}>Histórico</Text>
          <ScrollView>
            {historyItems.length === 0 ? (
              <Text style={{ color: "#6b7280", fontWeight: "700" }}>Nenhum registro de entrega.</Text>
            ) : (
              historyItems.map((item, idx) => (
                <View key={idx} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: "#f1f1f1" }}>
                  <Text style={{ fontWeight: "800", color: "#111" }}>{item.title || "Entrega"}</Text>
                  <Text style={{ color: "#6b7280", fontWeight: "700" }}>{item.date || ""}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </ModalWrapper>

      {/* Solicitação de serviço (prestador do App) */}
      <DeliveryRequestModal
        visible={requestVisible}
        state={
          requestStatus === "accepted"
            ? "confirmed"
            : requestStatus === "searching"
            ? "available"
            : "pending"
        }
        deliveryName={requestDelivery?.name || "Motoboy"}
        deliveryAvatar={requestDelivery?.avatar}
        storeAddress={
          store
            ? `${store?.rua || "Rua Exemplo"}, ${store?.numero || "123"} — ${store?.bairro || "Centro"}`
            : "Rua Exemplo, 123 — Centro"
        }
        deliveryFee={Number(requestDelivery?.fee || 0)}
        countdown={requestCountdown}
        onCancel={cancelRequestFlow}
        onAccept={cancelRequestFlow}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f9fafb" },
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    flexWrap: "wrap",
    gap: 10,
  },
  title: { fontSize: 24, fontWeight: "900", color: "#111" },
  subtitle: { color: "#6b7280", fontWeight: "700", marginTop: 2 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#e60012",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    flexShrink: 0,
  },
  addBtnText: { color: "#fff", fontWeight: "900" },
  loadingBox: { paddingVertical: 24, alignItems: "center" },
  loadingText: { marginTop: 8, color: "#6b7280", fontWeight: "700" },
  emptyBox: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  emptyTitle: { fontWeight: "900", color: "#111", marginTop: 6 },
  emptySubtitle: { color: "#6b7280", textAlign: "center", marginTop: 4 },
  tabRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  tab: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "#f9fafb",
  },
  tabActive: {
    borderColor: "#e60012",
    backgroundColor: "#ffe9ec",
  },
  tabText: { fontWeight: "800", color: "#374151" },
  tabTextActive: { color: "#b10710" },
  appFilterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  appChip: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 10,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  appChipActive: {
    backgroundColor: "#ffe1e1",
    borderColor: "#e60012",
  },
  appChipText: { fontWeight: "800", color: "#374151" },
  appChipTextActive: { color: "#b10710" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalBox: {
    width: "100%",
    maxWidth: 520,
    maxHeight: "85%",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  modalClose: {
    alignSelf: "flex-end",
    padding: 6,
  },
});

type ModalWrapperProps = { visible: boolean; onClose: () => void; children: React.ReactNode };
function ModalWrapper({ visible, onClose, children }: ModalWrapperProps) {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalBox}>
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Feather name="x" size={18} color="#111" />
          </TouchableOpacity>
          {children}
        </View>
      </View>
    </Modal>
  );
}
