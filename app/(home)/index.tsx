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
import { getAllowedCategories, resolveHomeByCategory } from "../constants/access";

export default function HomeScreen() {
  const { user, store, loading, refreshStore } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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

  const access = resolveHomeByCategory(store.categoria);
  const isGourmet = access?.home === "gourmet";

  if (!isGourmet) {
    const allowedList = getAllowedCategories("gourmet").join(", ");
    const targetHome = access ? `(home-${access.home})` : "(home-gourmet)";
    const message = access
      ? `Sua categoria "${store.categoria}" esta mapeada para ${targetHome} e ainda nao esta disponivel neste app.`
      : `Sua categoria "${store.categoria}" nao tem acesso a home gourmet.`;

    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>{message}</Text>
        <Text style={styles.helperText}>Categorias habilitadas na home gourmet: {allowedList}.</Text>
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
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 18 },
  errorText: { color: "#D00", fontSize: 16, textAlign: "center", fontWeight: "700", marginBottom: 8 },
  helperText: { color: "#6B7280", fontSize: 14, textAlign: "center" },
});
