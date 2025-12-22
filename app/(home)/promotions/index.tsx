import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import PromotionCard from "../../components/promotions/PromotionCard";
import { useAuth } from "../../context/AuthContext";
import { usePromotions } from "../../context/PromotionsContext";

export default function PromotionsListScreen() {
  const router = useRouter();
  const { user, store } = useAuth();
  const { promotions, loading, loadPromotions, togglePromotionStatus, deletePromotion } = usePromotions();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    loadPromotions();
  }, []);

  const confirmDelete = (id: number) => {
    const performDelete = async () => {
      try {
        await deletePromotion(id);
      } catch (err: any) {
        const message = err?.message || "Não foi possível excluir a promoção.";
        Alert.alert("Erro", message);
      }
    };

    if (Platform.OS === "web") {
      const confirmed = typeof window !== "undefined" ? window.confirm("Deseja remover esta promoção?") : false;
      if (confirmed) performDelete();
      return;
    }

    Alert.alert("Excluir promoção", "Deseja remover esta promoção?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: performDelete },
    ]);
  };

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
          <Text style={styles.pageTitle}>Promoções</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => router.push("/promotions/create")}>
            <Feather name="plus" size={18} color="#fff" />
            <Text style={styles.addText}>Criar promoção</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#e60012" />
            <Text style={styles.loadingText}>Carregando promoções...</Text>
          </View>
        ) : promotions.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Nenhuma promoção cadastrada</Text>
            <Text style={styles.emptySubtitle}>Crie campanhas para impulsionar suas vendas.</Text>
          </View>
        ) : (
          promotions.map((promo) => (
            <PromotionCard
              key={promo.id}
              promotion={promo}
              onEdit={() => router.push({ pathname: "/promotions/edit", params: { id: String(promo.id) } })}
              onToggle={() => togglePromotionStatus(promo.id, !promo.active)}
              onDelete={() => confirmDelete(promo.id)}
            />
          ))
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => router.push("/promotions/create")}>
        <Feather name="plus" size={22} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { paddingBottom: 80, paddingHorizontal: 16, paddingTop: 10 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  pageTitle: { fontSize: 26, fontWeight: "900", color: "#101010" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#e60012",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  addText: { color: "#fff", fontWeight: "900" },
  loadingBox: { paddingVertical: 28, alignItems: "center" },
  loadingText: { color: "#6B7280", fontWeight: "600", marginTop: 8 },
  emptyBox: {
    borderWidth: 1,
    borderColor: "#ededed",
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },
  emptyTitle: { fontWeight: "900", fontSize: 16, color: "#111" },
  emptySubtitle: { marginTop: 4, color: "#6B7280" },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 30,
    backgroundColor: "#e60012",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#e60012",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
