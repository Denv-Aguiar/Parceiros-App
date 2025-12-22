
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Order, getStatusMeta } from "./StatusMeta";

type Props = {
  order: Order;
  onClose: () => void;
  loading?: boolean;
};

export default function OrderDetailSheet({ order, onClose, loading }: Props) {
  const meta = getStatusMeta(order.status);

  return (
    <View style={styles.sheetOverlay}>
      <TouchableOpacity style={styles.sheetBackdrop} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />

        <View style={styles.sheetHeader}>
          <View>
            <Text style={styles.sheetTitle}>{`Pedido #${order.code}`}</Text>
            <Text style={styles.sheetSubtitle}>{`${order.customer} - ${order.placedAt}`}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Feather name="x" size={18} color="#0F172A" />
          </TouchableOpacity>
        </View>

        <View style={styles.sheetStatus}>
          <View style={[styles.statusChip, { backgroundColor: meta.bg, borderColor: meta.border }]}>
            <Text style={[styles.statusChipText, { color: meta.text }]}>{meta.label}</Text>
          </View>
          <Text style={styles.sheetStatusText}>{`SLA ${order.slaMinutes} min - ${order.deliveryMethod === "entrega" ? "Entrega" : "Retirada"}`}</Text>
        </View>

        {loading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="small" color="#EA1D2C" />
            <Text style={styles.loadingText}>Carregando detalhes...</Text>
          </View>
        )}

        <View style={styles.timelineBox}>
          {order.timeline.map((step, index) => (
            <View key={step.label} style={styles.timelineRow}>
              <View style={styles.timelineLeft}>
                <View style={[styles.timelineDot, step.done && styles.timelineDotActive]} />
                {index < order.timeline.length - 1 && <View style={styles.timelineLine} />}
              </View>
              <View style={styles.timelineInfo}>
                <Text style={styles.timelineLabel}>{step.label}</Text>
                <Text style={styles.timelineTime}>{step.time}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.itemsBox}>
          <Text style={styles.sectionTitle}>Itens</Text>
          {order.items.map((item) => (
            <View key={`${order.id}-${item.name}`} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{`${item.qty}x ${item.name}`}</Text>
                {item.note && <Text style={styles.itemNote}>{item.note}</Text>}
              </View>
              {item.price && <Text style={styles.itemPrice}>{item.price}</Text>}
            </View>
          ))}
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.secondaryBtn} activeOpacity={0.9}>
            <Feather name="message-square" size={16} color="#111827" />
            <Text style={styles.secondaryBtnText}>Contato</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.9}>
            <Text style={styles.primaryBtnText}>
              {order.status === "novo"
                ? "Iniciar preparo"
                : order.status === "preparando"
                ? "Pronto para entrega"
                : "Atualizar status"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheetOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sheetBackdrop: { flex: 1 },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 22,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -4 },
    elevation: 16,
  },
  sheetHandle: {
    width: 42,
    height: 5,
    borderRadius: 6,
    backgroundColor: "#E5E7EB",
    alignSelf: "center",
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sheetTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  sheetSubtitle: { color: "#6B7280", fontSize: 13 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  sheetStatus: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  loadingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  loadingText: { color: "#6B7280", fontWeight: "600" },
  statusChip: {
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  statusChipText: { fontWeight: "800", fontSize: 13 },
  sheetStatusText: { color: "#374151", fontWeight: "600" },

  timelineBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 14,
  },
  timelineRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, minHeight: 30 },
  timelineLeft: { alignItems: "center" },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  timelineDotActive: { borderColor: "#EA1D2C", backgroundColor: "#EA1D2C" },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#E5E7EB",
    marginTop: 2,
  },
  timelineInfo: { flex: 1, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  timelineLabel: { fontWeight: "700", color: "#111827", fontSize: 14 },
  timelineTime: { color: "#6B7280", fontSize: 12, marginTop: 2 },

  itemsBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: "#0F172A", marginBottom: 10 },
  itemRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  itemName: { fontWeight: "700", color: "#0F172A" },
  itemNote: { color: "#6B7280", fontSize: 12, marginTop: 2 },
  itemPrice: { fontWeight: "700", color: "#111827" },

  actionsRow: { flexDirection: "row", gap: 10 },
  secondaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  secondaryBtnText: { fontWeight: "700", color: "#111827" },
  primaryBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#EA1D2C",
  },
  primaryBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
});
