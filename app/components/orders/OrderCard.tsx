
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Order, getStatusMeta } from "./StatusMeta";

type Props = {
  order: Order;
  onPress: () => void;
};

export default function OrderCard({ order, onPress }: Props) {
  const meta = getStatusMeta(order.status);

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.cardShadow}>
      <View style={[styles.card, { borderLeftColor: meta.border }]}>
        <View style={[styles.cardHeader, { backgroundColor: meta.bg }]}>
          <Text style={[styles.cardHeaderText, { color: meta.text }]}>{meta.label}</Text>
          <View style={styles.badge}>
            <Feather
              name={order.deliveryMethod === "entrega" ? "map-pin" : "shopping-bag"}
              size={14}
              color="#EA1D2C"
            />
            <Text style={styles.badgeText}>{order.deliveryMethod === "entrega" ? "Entrega" : "Retirada"}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={{ flex: 1 }}>
            <Text style={styles.customer}>{order.customer}</Text>
            <Text style={styles.muted}>{`Pedido #${order.code} - ${order.placedAt}`}</Text>

            {order.address && (
              <View style={styles.metaRow}>
                <Feather name="map-pin" size={14} color="#9CA3AF" />
                <Text style={styles.metaText} numberOfLines={1}>
                  {order.address}
                </Text>
              </View>
            )}

            <View style={styles.metaRow}>
              <Feather name="credit-card" size={14} color="#9CA3AF" />
              <Text style={styles.metaText}>{order.payment}</Text>
            </View>
          </View>

          <View style={styles.rightCol}>
            <Text style={styles.total}>{order.total}</Text>
            <Text style={styles.sla}>{`SLA ${order.slaMinutes} min`}</Text>
            {order.eta && (
              <View style={styles.etaPill}>
                <Feather name="clock" size={12} color="#B45309" />
                <Text style={styles.etaText}>{`Entrega ~ ${order.eta}`}</Text>
              </View>
            )}
            <Feather name="chevron-right" size={22} color="#9CA3AF" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderLeftWidth: 5,
    overflow: "hidden",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cardHeaderText: { fontSize: 13, fontWeight: "800" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFF1F2",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: { color: "#9F1239", fontWeight: "700", fontSize: 12 },

  cardBody: { flexDirection: "row", padding: 14, gap: 10 },
  customer: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  muted: { color: "#6B7280", fontSize: 13, marginTop: 2 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  metaText: { color: "#4B5563", fontSize: 13, flex: 1 },

  rightCol: { alignItems: "flex-end", gap: 6, minWidth: 120 },
  total: { fontSize: 18, fontWeight: "900", color: "#0F172A" },
  sla: { color: "#6B7280", fontSize: 13, fontWeight: "600" },
  etaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFF7E6",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  etaText: { color: "#92400E", fontWeight: "700", fontSize: 12 },
});
