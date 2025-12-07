
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import OrderCard from "./OrderCard";
import { Order } from "./StatusMeta";

type Props = {
  orders: Order[];
  onSelect: (order: Order) => void;
};

export default function OrdersList({ orders, onSelect }: Props) {
  if (!orders.length) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyTitle}>Nenhum pedido neste filtro</Text>
        <Text style={styles.emptySubtitle}>Tente outro status ou periodo.</Text>
      </View>
    );
  }

  return (
    <View style={{ gap: 14 }}>
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} onPress={() => onSelect(order)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyBox: {
    padding: 18,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
  },
  emptyTitle: { fontWeight: "800", color: "#0F172A", fontSize: 15 },
  emptySubtitle: { color: "#6B7280", marginTop: 6, fontSize: 13 },
});
