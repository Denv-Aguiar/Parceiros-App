
import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { Order, OrderStatus } from "./StatusMeta";

type StatusOption = { value: OrderStatus | "todos"; label: string };
type DateOption = { value: Order["bucket"] | "todos"; label: string };

type Props = {
  statusOptions: StatusOption[];
  statusValue: StatusOption["value"];
  onStatusChange: (value: StatusOption["value"]) => void;
  dateOptions: DateOption[];
  dateValue: DateOption["value"];
  onDateChange: (value: DateOption["value"]) => void;
};

export default function FiltersBar({
  statusOptions,
  statusValue,
  onStatusChange,
  dateOptions,
  dateValue,
  onDateChange,
}: Props) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.sectionLabel}>Filtrar por status</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {statusOptions.map((item) => (
          <TouchableOpacity
            key={item.value}
            style={[
              styles.chip,
              statusValue === item.value && styles.chipActive,
              statusValue === item.value && { borderColor: "#EA1D2C" },
            ]}
            onPress={() => onStatusChange(item.value)}
            activeOpacity={0.85}
          >
            <Text style={[styles.chipText, statusValue === item.value && styles.chipTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={[styles.sectionLabel, { marginTop: 12 }]}>Periodo</Text>
      <View style={styles.dateRow}>
        {dateOptions.map((item) => (
          <TouchableOpacity
            key={item.value}
            style={[styles.dateButton, dateValue === item.value && styles.dateButtonActive]}
            onPress={() => onDateChange(item.value)}
            activeOpacity={0.9}
          >
            <Text style={[styles.dateButtonText, dateValue === item.value && styles.dateButtonTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    marginTop: 18,
  },
  sectionLabel: { fontSize: 13, fontWeight: "700", color: "#111827", marginBottom: 8 },
  chipRow: { gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#F9FAFB",
  },
  chipActive: { backgroundColor: "#FFE4E6" },
  chipText: { fontSize: 13, color: "#111827", fontWeight: "600" },
  chipTextActive: { color: "#9F1239" },
  dateRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  dateButton: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  dateButtonActive: { borderColor: "#EA1D2C", backgroundColor: "#FFF1F2" },
  dateButtonText: { color: "#111827", fontWeight: "700", fontSize: 13 },
  dateButtonTextActive: { color: "#B91C1C" },
});
