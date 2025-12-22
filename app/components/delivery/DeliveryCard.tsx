import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { API_ORIGIN } from "../../config/api";

export type DeliveryStatus = "online" | "offline" | "in_route" | "inactive";

export type Delivery = {
  id: number | string;
  name: string;
  avatar?: string | null;
  status: DeliveryStatus;
  mode: "Moto" | "Bike" | "A pe";
  completed: number;
  rating: number;
  fee: string | null;
  origin?: "store" | "provider" | "app";
};

type Props = {
  delivery: Delivery;
  onEdit: (d: Delivery) => void;
  onDetails: (d: Delivery) => void;
  onHistory: (d: Delivery) => void;
  onRequest?: (d: Delivery) => void;
  onToggle: (d: Delivery) => void;
  onRemove: (d: Delivery) => void;
};

const statusLabel: Record<DeliveryStatus, string> = {
  online: "Online",
  offline: "Offline",
  in_route: "Em rota",
  inactive: "Inativo",
};

const statusColor: Record<DeliveryStatus, string> = {
  online: "#16a34a",
  offline: "#9ca3af",
  in_route: "#f59e0b",
  inactive: "#6b7280",
};

export default function DeliveryCard({ delivery, onEdit, onDetails, onHistory, onRequest, onToggle, onRemove }: Props) {
  const isProvider = delivery.origin === "provider";
  const color = statusColor[delivery.status];
  const apiBase = API_ORIGIN;
  const avatar =
    delivery.avatar && delivery.avatar.startsWith("/uploads")
      ? { uri: `${apiBase}${delivery.avatar}` }
      : delivery.avatar
      ? { uri: delivery.avatar }
      : require("../../../assets/dummy/donut-bg.png");

  const renderStars = () => {
    const full = Math.floor(delivery.rating || 0);
    return (
      <View style={styles.stars}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Feather key={i} name="star" size={14} color={i < full ? "#facc15" : "#e5e7eb"} />
        ))}
        <Text style={styles.ratingText}>{delivery.rating?.toFixed(1) ?? "0.0"}</Text>
      </View>
    );
  };

  return (
    <View style={styles.cardShadow}>
      <View style={styles.card}>
        <View style={styles.row}>
          <Image source={avatar} style={styles.avatar} />

          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={styles.rowTop}>
              <Text style={styles.name} numberOfLines={1} ellipsizeMode="tail">
                {delivery.name}
              </Text>
              <View style={[styles.badge, { borderColor: color, backgroundColor: `${color}12` }]}>
                <View style={[styles.dot, { backgroundColor: color }]} />
                <Text style={[styles.badgeText, { color }]}>{statusLabel[delivery.status]}</Text>
              </View>
            </View>
            <View style={[styles.metaRow, { marginTop: 10 }]}>
              <Text style={styles.meta}>Entregas: {delivery.completed}</Text>
              <Text style={[styles.meta, styles.separator]}>Taxa: {delivery.fee}</Text>
            </View>
            {renderStars()}
          </View>

          {!isProvider && (
            <View style={styles.actionsInline}>
              <TouchableOpacity onPress={() => onToggle(delivery)} style={styles.iconBtn}>
                <Feather name={delivery.status === "inactive" ? "play" : "pause"} size={18} color="#111" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => onRemove(delivery)} style={styles.iconBtn}>
                <Feather name="trash-2" size={18} color="#b91c1c" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => onEdit(delivery)} style={styles.iconBtn}>
                <Feather name="more-vertical" size={18} color="#374151" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.actionsRow}>
          {isProvider ? (
            <>
              <ActionButton icon="info" label="Detalhes" onPress={() => onDetails(delivery)} />
              <ActionButton icon="send" label="Solicitar serviço" onPress={() => (onRequest ? onRequest(delivery) : onDetails(delivery))} />
            </>
          ) : (
            <>
              <ActionButton icon="edit-3" label="Editar" onPress={() => onEdit(delivery)} />
              <ActionButton icon="info" label="Detalhes" onPress={() => onDetails(delivery)} />
              <ActionButton icon="clock" label="Histórico" onPress={() => onHistory(delivery)} />
            </>
          )}
        </View>
      </View>
    </View>
  );
}

type ActionProps = { icon: any; label: string; onPress: () => void };
function ActionButton({ icon, label, onPress }: ActionProps) {
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress}>
      <Feather name={icon} size={14} color="#111" />
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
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
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ededed",
    padding: 14,
  },
  row: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  rowTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#f3f4f6",
  },
  actionsInline: { flexDirection: "row", alignItems: "center", gap: 4, paddingTop: 12 },
  name: { fontWeight: "900", fontSize: 16, color: "#111" },
  meta: { color: "#6b7280", fontWeight: "700", marginTop: 2, fontSize: 13 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  separator: { marginLeft: 6 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 4,
    paddingHorizontal: 8,
    gap: 6,
  },
  badgeText: { fontWeight: "800", fontSize: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  iconBtn: { padding: 6 },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
  },
  actionBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionText: { fontWeight: "700", color: "#111" },
  stars: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 10 },
  ratingText: { fontSize: 12, color: "#6b7280", fontWeight: "700" },
});
