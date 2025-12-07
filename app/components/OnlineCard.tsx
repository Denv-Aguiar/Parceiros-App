import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";

export default function OrdersMiniStats({
  accepted = 18,
  pending = 5,
  completed = 12,
  canceled = 1,
}) {
  return (
    <View style={styles.wrapper}>
      <MiniCard
        label="Aceitos"
        value={accepted}
        color="#10B981"
        icon="check-circle"
      />

      <MiniCard
        label="Novos"
        value={pending}
        color="#F59E0B"
        icon="clock"
      />

      <MiniCard
        label="Finalizados"
        value={completed}
        color="#3B82F6"
        icon="clipboard"
      />

      <MiniCard
        label="Cancelados"
        value={canceled}
        color="#EF4444"
        icon="x-circle"
      />
    </View>
  );
}

/* CARD INDIVIDUAL */
function MiniCard({ label, value, color, icon }) {
  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.card}>
      <View style={[styles.colorBar, { backgroundColor: color }]} />

      <View style={styles.content}>
        <Feather name={icon} size={22} color={color} style={styles.icon} />

        <Text style={styles.value}>{value}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}

/* ESTILOS */
const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginTop: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 14,
  },

  card: {
    width: "47%",
    backgroundColor: "#FFF",
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 14,
    position: "relative",

    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,

    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
  },

  colorBar: {
    position: "absolute",
    top: 0,
    left: 15,
    height: 4,
    width: "100%",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },

  content: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },

  icon: {
    marginBottom: 6,
    opacity: 0.85,
  },

  value: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 2,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
});

export { OrdersMiniStats };
