import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Promotion } from "../../context/PromotionsContext";

type Props = {
  promotion: Promotion;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
};

const typeLabel: Record<string, string> = {
  product_discount: "Desconto em produto",
  combo: "Combo",
  flash_sale: "Oferta relâmpago",
  category_discount: "Desconto em categoria",
  featured: "Destaque",
};

export default function PromotionCard({ promotion, onEdit, onToggle, onDelete }: Props) {
  const status = promotion.status_label || (promotion.active ? "ativa" : "desativada");
  const statusColor =
    status === "ativa" ? "#16a34a" : status === "agendada" ? "#2563eb" : status === "expirada" ? "#6b7280" : "#ef4444";

  return (
    <View style={styles.cardShadow}>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{promotion.name}</Text>
            <Text style={styles.type}>{typeLabel[promotion.type] || promotion.type}</Text>
            <Text style={styles.period}>
              {promotion.start_at ? new Date(promotion.start_at).toLocaleDateString("pt-BR") : "--"} ·{" "}
              {promotion.end_at ? new Date(promotion.end_at).toLocaleDateString("pt-BR") : "--"}
            </Text>
          </View>
          <View style={[styles.statusPill, { backgroundColor: `${statusColor}1A`, borderColor: statusColor }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{status}</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={onEdit}>
            <Feather name="edit-3" size={16} color="#111" />
            <Text style={styles.actionText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={onToggle}>
            <Feather name={promotion.active ? "pause" : "play"} size={16} color="#111" />
            <Text style={styles.actionText}>{promotion.active ? "Desativar" : "Ativar"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { color: "#b91c1c" }]} onPress={onDelete}>
            <Feather name="trash-2" size={16} color="#b91c1c" />
            <Text style={[styles.actionText, { color: "#b91c1c" }]}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    marginBottom: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ededed",
    padding: 14,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontWeight: "900", fontSize: 16, color: "#111" },
  type: { color: "#6b7280", fontWeight: "700", marginTop: 2 },
  period: { color: "#9ca3af", fontSize: 12, marginTop: 2 },
  statusPill: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  statusText: { fontWeight: "800", fontSize: 12, textTransform: "capitalize" },
  actionsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionText: { fontWeight: "700", color: "#111" },
});
