import React, { useEffect, useState } from "react";
import { View, ScrollView, StyleSheet, Text, ActivityIndicator } from "react-native";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import BottomTab from "../components/BottomTab";
import KPISection from "../components/KPISection";
import OnlineCard from "../components/OnlineCard";
import OrdersList from "../components/OrdersList";
import QuickActions from "../components/QuickActions";
import SalesChart from "../components/SalesChart";
import StoreStatusCard from "../components/StoreStatusCard";
import Banners from "../components/home/Banners";

import { useAuth } from "../context/AuthContext";

// REMOVE ACENTOS
function normalize(str: string) {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export default function HomeScreen() {
  const { user, store, loading, refreshStore, updateStoreStatus } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const allowed = [
    "restaurante",
    "lanchonete",
    "hamburgueria",
    "pizzaria",
    "bar",
    "espetaria",
    "sorveteria",
    "padaria",
  ];

  // ❌ REMOVIDO → não chamar loadUserData()

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF4D4D" />
        <Text style={{ marginTop: 10 }}>Carregando dados...</Text>
      </View>
    );
  }

  if (!store) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ marginTop: 10 }}>Nenhuma loja encontrada.</Text>
      </View>
    );
  }

  const normalized = normalize(store.categoria);

  if (!allowed.includes(normalized)) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>
          Sua categoria <Text style={{ fontWeight: "bold" }}>{store.categoria}</Text>{" "}
          não tem acesso ao painel Parceiros.
        </Text>
      </View>
    );
  }

  useEffect(() => {
    refreshStore();
  }, []);

  return (
    <View style={styles.container}>
      <Header onMenuPress={() => setIsSidebarOpen(true)} storeName={store.nome_fantasia} />

      <Sidebar
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        storeName={store.nome_fantasia}
        userName={user?.nome}
        userEmail={user?.email}
      />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <Banners />
        <View style={styles.content}>
          <KPISection />
          <OnlineCard />
          <OrdersList />
          <QuickActions />
          <SalesChart />
          <StoreStatusCard />
        </View>
      </ScrollView>

      <BottomTab />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  scrollContainer: { paddingBottom: 40 },
  content: { paddingHorizontal: 16 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { color: "#D00", fontSize: 16, textAlign: "center", paddingHorizontal: 18 },
});
