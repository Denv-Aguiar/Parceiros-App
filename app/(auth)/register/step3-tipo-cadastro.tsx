import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function Step3TipoCadastro() {
  const router = useRouter();

  // RECEBE email, nome, telefone da Step2
  const { email, nome, celular } = useLocalSearchParams();

  const handleComercio = () => {
    router.push({
      pathname: "/register/step4-comercio",
      params: {
        email: email,
        nome: nome,
        telefone: celular,
      },
    });
  };

  const handleServico = () => {
    router.push({
      pathname: "/register/step4-servicos",
      params: {
        email: email,
        nome: nome,
        telefone: celular,
      },
    });
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.btnBackText}>✕</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Tipo de Cadastro</Text>

        <View style={{ width: 40 }} />
      </View>

      {/* CONTEÚDO */}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Você é o que?</Text>
        <Text style={styles.subtitle}>Escolha uma das opções abaixo</Text>

        {/* CARD: COMERCIANTE */}
        <TouchableOpacity style={styles.optionCard} onPress={handleComercio}>
          <Text style={styles.optionText}>Comerciante</Text>
        </TouchableOpacity>

        {/* CARD: PRESTADOR DE SERVIÇOS */}
        <TouchableOpacity style={styles.optionCard} onPress={handleServico}>
          <Text style={styles.optionText}>Prestador de Serviços</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

/* ========== ESTILOS ========== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  header: {
    width: "100%",
    height: 60,
    paddingTop: 10,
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
  },

  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#000",
  },

  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 6,
    marginBottom: 25,
  },

  optionCard: {
    width: "100%",
    paddingVertical: 25,
    paddingHorizontal: 20,
    backgroundColor: "#f4f4f4",
    borderRadius: 18,
    marginBottom: 18,
  },

  optionText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
  },
});
