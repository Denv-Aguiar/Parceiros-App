import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Alert, ScrollView, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import PromotionForm from "../../components/promotions/PromotionForm";
import { usePromotions, Promotion } from "../../context/PromotionsContext";

export default function PromotionEditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { promotions, updatePromotion } = usePromotions();
  const [current, setCurrent] = useState<Promotion | null>(null);

  useEffect(() => {
    if (!id) return;
    const found = promotions.find((p) => String(p.id) === String(id));
    if (found) setCurrent(found);
  }, [id, promotions]);

  const handleSubmit = async (data: any) => {
    if (!id) return;
    try {
      await updatePromotion(Number(id), data);
      Alert.alert("Sucesso", "Promoção atualizada!");
      router.back();
    } catch (err) {
      console.log("Erro ao atualizar promo:", err);
      Alert.alert("Erro", "Não foi possível atualizar a promoção.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Feather name="arrow-left" size={22} color="#111" onPress={() => router.back()} />
        <Text style={styles.title}>Editar promoção</Text>
        <View style={{ width: 22 }} />
      </View>

      {!current ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#e60012" />
          <Text style={styles.loadingText}>Carregando dados...</Text>
        </View>
      ) : (
        <PromotionForm mode="edit" initial={current} onSubmit={handleSubmit} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  title: { fontSize: 22, fontWeight: "900", color: "#111" },
  loadingBox: { alignItems: "center", paddingVertical: 30 },
  loadingText: { marginTop: 8, color: "#6B7280", fontWeight: "600" },
});
