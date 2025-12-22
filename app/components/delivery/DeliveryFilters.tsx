import React from "react";
import { View, TouchableOpacity, Text, StyleSheet, ScrollView } from "react-native";

type FilterKey = "all" | "online" | "offline" | "in_route" | "active" | "inactive";

type Props = {
  value: FilterKey;
  onChange: (key: FilterKey) => void;
};

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "online", label: "Online" },
  { key: "offline", label: "Offline" },
  { key: "in_route", label: "Em entrega" },
  { key: "active", label: "Ativos" },
  { key: "inactive", label: "Inativos" },
];

export default function DeliveryFilters({ value, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {FILTERS.map((item) => {
        const active = value === item.key;
        return (
          <TouchableOpacity
            key={item.key}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => onChange(item.key)}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    gap: 10,
    paddingHorizontal: 4,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: "#ffe1e1",
    borderColor: "#e60012",
  },
  chipText: {
    fontWeight: "700",
    color: "#374151",
  },
  chipTextActive: {
    color: "#b10710",
  },
});
