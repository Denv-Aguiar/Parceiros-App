import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import type { Delivery } from "./DeliveryCard";

type DetailStats = {
  total: number;
  avgTime: string;
  rating: number;
  complaints: number;
};

type DetailFinance = {
  earnings: string;
  pending: string;
  fee: string;
};

type Props = {
  delivery: Delivery;
  stats: DetailStats;
  finance: DetailFinance;
  onEdit: () => void;
  onToggle: () => void;
  onRemove: () => void;
};

export default function DeliveryDetails({ delivery, stats, finance, onEdit, onToggle, onRemove }: Props) {
  const rows = [
    { label: "Nome", value: delivery.name },
    { label: "Modalidade", value: delivery.mode },
    { label: "Status", value: delivery.status },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Informações pessoais</Text>
        {rows.map((row) => (
          <View key={row.label} style={styles.row}>
            <Text style={styles.label}>{row.label}</Text>
            <Text style={styles.value}>{row.value}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Estatísticas</Text>
        <GridRow items={[
          { label: "Total de entregas", value: stats.total },
          { label: "Tempo médio", value: stats.avgTime },
          { label: "Avaliação", value: stats.rating },
          { label: "Reclamações", value: stats.complaints },
        ]} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Financeiro</Text>
        <GridRow items={[
          { label: "Ganhos totais", value: finance.earnings },
          { label: "Pagamentos pendentes", value: finance.pending },
          { label: "Taxa por entrega", value: finance.fee },
        ]} columns={3} />
      </View>

      <View style={styles.actions}>
        <PrimaryGhost icon="edit-3" label="Editar" onPress={onEdit} />
        <PrimaryGhost icon="pause" label="Desativar / Reativar" onPress={onToggle} />
        <PrimaryGhost icon="trash-2" label="Remover" danger onPress={onRemove} />
      </View>
    </ScrollView>
  );
}

type GridProps = { items: { label: string; value: any }[]; columns?: number };
function GridRow({ items, columns = 2 }: GridProps) {
  return (
    <View style={[styles.grid, { flexWrap: "wrap" }]}>
      {items.map((item) => (
        <View key={item.label} style={[styles.gridItem, { width: `${100 / columns}%` }]}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.valueStrong}>{item.value}</Text>
        </View>
      ))}
    </View>
  );
}

type BtnProps = { icon: any; label: string; onPress: () => void; danger?: boolean };
function PrimaryGhost({ icon, label, onPress, danger }: BtnProps) {
  return (
    <TouchableOpacity style={[styles.btn, danger && styles.btnDanger]} onPress={onPress}>
      <Feather name={icon} size={16} color={danger ? "#b10710" : "#111"} />
      <Text style={[styles.btnText, danger && styles.btnTextDanger]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#ededed",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  sectionTitle: { fontWeight: "900", fontSize: 16, color: "#111", marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  label: { color: "#6b7280", fontWeight: "700" },
  value: { color: "#111", fontWeight: "700" },
  valueStrong: { color: "#111", fontWeight: "900", fontSize: 16 },
  grid: { flexDirection: "row", gap: 10 },
  gridItem: { paddingVertical: 6 },
  actions: { flexDirection: "row", gap: 10 },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingVertical: 12,
    backgroundColor: "#f9fafb",
  },
  btnDanger: {
    borderColor: "#fca5a5",
    backgroundColor: "#fff1f2",
  },
  btnText: { fontWeight: "800", color: "#111" },
  btnTextDanger: { color: "#b10710" },
});
