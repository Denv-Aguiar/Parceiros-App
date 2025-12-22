import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function Step4Servicos() {
  const router = useRouter();

  // RECEBENDO DADOS da tela Step3
  const { email, nome, telefone } = useLocalSearchParams();

  const [selected, setSelected] = useState<string | null>(null);

  const servicos = [
    "Técnico em Informática",
    "Eletricista",
    "Pedreiro",
    "Encanador",
    "Pintor",
    "Jardineiro",
    "Mecânico",
    "Manicure / Pedicure",
    "Cabeleireiro / Barbeiro",
    "Motorista Particular",
    "Cuidador",
    "Montador de Móveis",
    "Chaveiro",
    "Professor Particular",
    "Entregador / Motoboy",
  ];

  const handleNext = () => {
    if (!selected) {
      Alert.alert("Selecione um serviço primeiro.");
      return;
    }

    const categoriaSlug =
      selected.startsWith("Entregador") || selected.toLowerCase().includes("motoboy")
        ? "entregador"
        : selected;

    // Envia TODOS os dados necessários para Step5
    router.push({
      pathname: "/register/step5-comercio-info",
      params: {
        email: String(email),
        nome: String(nome),
        telefone: String(telefone),
        tipo_usuario: "servico",
        categoria: categoriaSlug,
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.btnBackText}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Tipo de Serviço</Text>

        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Qual serviço você oferece?</Text>
        <Text style={styles.subtitle}>Escolha a categoria que melhor descreve seu trabalho</Text>

        {servicos.map((item) => (
          <TouchableOpacity
            key={item}
            style={[styles.item, selected === item && styles.itemSelected]}
            onPress={() => setSelected(item)}
          >
            <Text style={[styles.itemText, selected === item && styles.itemTextSelected]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.btnFooterBack}>Voltar</Text>
        </TouchableOpacity>

        <TouchableOpacity disabled={!selected} style={[styles.btnNext, !selected && { opacity: 0.4 }]} onPress={handleNext}>
          <Text style={styles.btnNextText}>Próxima Etapa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    width: "100%",
    height: 80,
    paddingTop: 30,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  btnBackText: {
    fontSize: 32,
    fontWeight: "900",
    color: "#E30000",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#333",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 100,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#000",
  },
  subtitle: {
    fontSize: 15,
    color: "#666",
    marginTop: 6,
    marginBottom: 20,
  },
  item: {
    width: "100%",
    paddingVertical: 15,
    paddingHorizontal: 18,
    backgroundColor: "#f4f4f4",
    borderRadius: 14,
    marginBottom: 12,
  },
  itemSelected: {
    backgroundColor: "#E30000",
  },
  itemText: {
    fontSize: 16,
    color: "#333",
    fontWeight: "600",
  },
  itemTextSelected: {
    color: "#fff",
    fontWeight: "800",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  btnFooterBack: {
    fontSize: 16,
    fontWeight: "700",
    color: "#666",
  },
  btnNext: {
    backgroundColor: "#E30000",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  btnNextText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
});
