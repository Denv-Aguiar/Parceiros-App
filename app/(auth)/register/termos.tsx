import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function Termos() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Termos de uso</Text>
      <Text style={styles.subtitle}>Conteúdo em breve.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "800", marginBottom: 8 },
  subtitle: { color: "#6b7280", fontWeight: "600" },
});
