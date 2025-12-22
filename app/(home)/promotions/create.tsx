import React from "react";
import { View, Text, StyleSheet, Alert, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import PromotionForm from "../../components/promotions/PromotionForm";
import { usePromotions } from "../../context/PromotionsContext";

export default function PromotionCreateScreen() {
  const router = useRouter();
  const { createPromotion } = usePromotions();

  const handleSubmit = async (data: any) => {
    try {
      await createPromotion(data);
      Alert.alert("Sucesso", "Promoção criada com sucesso!");
      router.back();
    } catch (err) {
      console.log("Erro ao criar promo:", err);
      Alert.alert("Erro", "Não foi possível criar a promoção agora.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Feather name="arrow-left" size={22} color="#111" onPress={() => router.back()} />
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={styles.title}>Criar promoção</Text>
          <Text style={styles.subtitle}>Configure campanhas com poucos toques</Text>
        </View>
        <View style={{ width: 22 }} />
      </View>

      <PromotionForm mode="create" onSubmit={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, paddingBottom: 44, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  title: { fontSize: 24, fontWeight: "900", color: "#111" },
  subtitle: { marginTop: 4, color: "#6b7280", fontWeight: "600", fontSize: 13 },
});
