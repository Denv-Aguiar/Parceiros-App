import React from "react";
import { View, Text, StyleSheet } from "react-native";

type Metric = {
  label: string;
  value: number | string;
  accent?: boolean;
};

type Props = {
  onlineNow: number;
  total: number;
  inRoute: number;
};

export default function DeliveryMetrics({ onlineNow, total, inRoute }: Props) {
  const metrics: Metric[] = [
    { label: "Online", value: onlineNow, accent: true },
    { label: "Cadastrados", value: total },
    { label: "Em rota", value: inRoute },
  ];

  return (
    <View style={styles.container}>
      {metrics.map((m) => (
        <View key={m.label} style={[styles.card, m.accent && styles.cardAccent]}>
          <Text style={[styles.value, m.accent && styles.valueAccent]}>{m.value}</Text>
          <Text style={[styles.label, m.accent && styles.labelAccent]}>{m.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#f0f0f0",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  cardAccent: {
    backgroundColor: "#ffe9ec",
    borderColor: "#f7c6cf",
  },
  value: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111",
    marginBottom: 2,
    textAlign: "center",
  },
  valueAccent: {
    color: "#c1111a",
  },
  label: {
    color: "#6b7280",
    fontWeight: "700",
    textAlign: "center",
  },
  labelAccent: {
    color: "#a40d17",
  },
});
