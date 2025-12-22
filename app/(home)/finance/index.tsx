import React, { useEffect, useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from "react-native";
import axios from "axios";
import { Feather } from "@expo/vector-icons";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

const formatCurrency = (value?: number | null) => {
  const num = Number(value || 0);
  return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
};

export default function FinanceScreen() {
  const { user, store, token } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingTx, setLoadingTx] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const api = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL, timeout: 12000 });
    instance.interceptors.request.use((config) => {
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
    return instance;
  }, [token]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [sRes, tRes] = await Promise.all([
        api.get("/finance/summary"),
        api.get("/finance/transactions", { params: { limit: 30 } }),
      ]);
      setSummary(sRes.data || null);
      setTransactions(Array.isArray(tRes.data) ? tRes.data : []);
    } catch (err) {
      console.log("Erro financeiro:", err);
      setError("Não foi possível carregar o financeiro agora.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  return (
    <View style={styles.container}>
      <Header onMenuPress={() => setIsSidebarOpen(true)} storeName={store?.nome_fantasia} isOnline={store?.is_online} />

      <Sidebar
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        storeName={store?.nome_fantasia}
        userName={user?.nome}
        userEmail={user?.email}
      />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <Text style={styles.pageTitle}>Financeiro</Text>
          <TouchableOpacity style={styles.refreshBtn} onPress={loadData} disabled={loading || loadingTx}>
            <Feather name="refresh-ccw" size={16} color="#111" />
            <Text style={styles.refreshText}>Atualizar</Text>
          </TouchableOpacity>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#e60012" />
            <Text style={styles.loadingText}>Carregando financeiro...</Text>
          </View>
        ) : summary ? (
          <>
            <View style={styles.cardsRow}>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Hoje</Text>
                <Text style={styles.cardValue}>{formatCurrency(summary.gross?.today)}</Text>
              </View>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Últimos 7 dias</Text>
                <Text style={styles.cardValue}>{formatCurrency(summary.gross?.last7d)}</Text>
              </View>
            </View>

            <View style={styles.cardsRow}>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Últimos 30 dias</Text>
                <Text style={styles.cardValue}>{formatCurrency(summary.gross?.last30d)}</Text>
                <Text style={styles.cardSub}>Taxas: {formatCurrency(summary.fees?.last30d)}</Text>
              </View>
              <View style={styles.card}>
                <Text style={styles.cardLabel}>Pendentes</Text>
                <Text style={styles.cardValue}>{formatCurrency(summary.gross?.pending)}</Text>
                <Text style={styles.cardSub}>Taxa padrão {(summary.fees?.rate * 100).toFixed(1)}%</Text>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Transações</Text>
              <Text style={styles.sectionSubtitle}>Últimos 60 dias</Text>
            </View>

            {loadingTx ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="small" color="#e60012" />
                <Text style={styles.loadingText}>Atualizando transações...</Text>
              </View>
            ) : transactions.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>Nenhuma transação</Text>
                <Text style={styles.emptySubtitle}>Sem vendas registradas nesse período.</Text>
              </View>
            ) : (
              transactions.map((t) => (
                <View key={t.id} style={styles.txRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txCode}>Pedido #{t.code}</Text>
                    <Text style={styles.txMeta}>
                      {t.payment_method} • {t.status} • {new Date(t.occurred_at).toLocaleDateString("pt-BR")}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={styles.txGross}>{formatCurrency(t.gross)}</Text>
                    <Text style={styles.txNet}>Líquido {formatCurrency(t.net)}</Text>
                  </View>
                </View>
              ))
            )}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { paddingBottom: 32, paddingHorizontal: 16 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10, marginBottom: 12 },
  pageTitle: { fontSize: 26, fontWeight: "900", color: "#101010" },
  refreshBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, backgroundColor: "#f4f4f4" },
  refreshText: { fontWeight: "700", color: "#111" },
  loadingBox: { paddingVertical: 28, alignItems: "center" },
  loadingText: { color: "#6B7280", fontWeight: "600", marginTop: 8 },
  errorText: { color: "#B91C1C", marginBottom: 12, fontWeight: "700" },
  cardsRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  card: { flex: 1, backgroundColor: "#f7f7f7", borderRadius: 14, padding: 14, borderWidth: 1, borderColor: "#ededed" },
  cardLabel: { color: "#7a7a7a", fontWeight: "700", fontSize: 13, marginBottom: 6 },
  cardValue: { fontSize: 18, fontWeight: "900", color: "#111" },
  cardSub: { marginTop: 4, color: "#6B7280", fontSize: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 6, marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#111" },
  sectionSubtitle: { color: "#6B7280", fontWeight: "600" },
  emptyBox: { backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: "#ededed", padding: 18, alignItems: "center" },
  emptyTitle: { fontWeight: "800", color: "#111", fontSize: 16 },
  emptySubtitle: { color: "#6B7280", marginTop: 4 },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  txCode: { fontWeight: "800", color: "#111", fontSize: 15 },
  txMeta: { color: "#6B7280", fontSize: 12, marginTop: 2 },
  txGross: { fontWeight: "800", color: "#111", fontSize: 15 },
  txNet: { color: "#6B7280", fontSize: 12 },
});
