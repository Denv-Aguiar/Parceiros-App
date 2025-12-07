import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";

export default function Sucesso() {
  const router = useRouter();

  return (
    <View style={styles.container}>

      {/* ÍCONE DE SUCESSO */}
      <Text style={styles.emoji}>🎉</Text>

      {/* TÍTULO */}
      <Text style={styles.title}>Cadastro enviado!</Text>

      {/* SUBTÍTULO */}
      <Text style={styles.subtitle}>
        Recebemos suas informações e estamos analisando seu cadastro.
        {"\n\n"}
        Em breve você será notificado sobre a aprovação.
      </Text>

      {/* BOTÃO VOLTAR */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.replace("/")}
      >
        <Text style={styles.buttonText}>Voltar para o início</Text>
      </TouchableOpacity>

    </View>
  );
}

/* ========== ESTILOS ========== */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  emoji: {
    fontSize: 90,
    marginBottom: 20,
  },

  title: {
    fontSize: 30,
    fontWeight: "900",
    color: "#000",
    marginBottom: 15,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 40,
  },

  button: {
    backgroundColor: "#E30000",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
});
