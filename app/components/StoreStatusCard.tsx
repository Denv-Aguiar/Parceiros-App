import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";

export default function StoreStatusCard() {
  return (
    <View style={styles.cardContainer}>
      {/* ILUSTRAÇÃO ESCURA PREMIUM */}
      <View style={styles.bgDark1} />
      <View style={styles.bgDark2} />
      <View style={styles.bgDark3} />

      {/* LAYER DE VIDRO ESCURO */}
      <LinearGradient
        colors={[
          "rgba(0,0,0,0.55)",
          "rgba(0,0,0,0.65)",
          "rgba(0,0,0,0.75)",
        ]}
        style={styles.inner}
      >
        {/* CABEÇALHO */}
        <View style={styles.headerRow}>
          <Feather name="zap" size={26} color="#E50914" />
          <Text style={styles.title}>Painel Premium</Text>
        </View>

        {/* TEXTO */}
        <Text style={styles.subtitle}>
          Otimize sua operação com insights inteligentes
        </Text>

        {/* BOTÃO */}
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Explorar recursos</Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginTop: 20,
    width: "100%",
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "rgba(0,0,0,0.80)", // FUNDO ESCURO
    borderWidth: 1,
    borderColor: "rgba(229,9,20,0.35)",

    shadowColor: "#E50914",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 5 },
    elevation: 12,
  },

  /* ILUSTRAÇÃO PREMIUM ESCURA */
  bgDark1: {
    position: "absolute",
    top: -60,
    left: -50,
    width: 180,
    height: 180,
    backgroundColor: "rgba(229,9,20,0.12)",
    borderRadius: 200,
    zIndex: 1,
  },

  bgDark2: {
    position: "absolute",
    bottom: -50,
    right: -40,
    width: 160,
    height: 160,
    backgroundColor: "rgba(229,9,20,0.07)",
    borderRadius: 200,
    zIndex: 1,
  },

  bgDark3: {
    position: "absolute",
    bottom: 20,
    left: -20,
    width: 120,
    height: 120,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 200,
    zIndex: 1,
  },

  inner: {
    padding: 32,
    zIndex: 3,
    ...Platform.select({
      ios: { backdropFilter: "blur(18px)" },
      android: {},
    }),
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 8,
  },

  title: {
    fontSize: 20,
    fontWeight: "900",
    color: "#FFF",
    letterSpacing: 0.3,
  },

  subtitle: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 26,
    marginTop: 4,
  },

  button: {
    backgroundColor: "#E50914",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#E50914",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },

  buttonText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 15,
    letterSpacing: 0.4,
  },
});
