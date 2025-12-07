import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  FlatList,
} from "react-native";
import { Feather } from "@expo/vector-icons";

/* TIPAGEM DO ITEM */
export interface OrderItem {
  id: string;
  name: string;
  time: string;
  total: string;
  status: "novo" | "preparando" | "a-caminho" | "entregue";
}

/* LISTA PADRÃO */
const defaultOrders: OrderItem[] = [
  {
    id: "1",
    name: "João da Silva",
    time: "Hoje • 12:45",
    total: "R$ 42,90",
    status: "novo",
  },
  {
    id: "2",
    name: "Maria Oliveira",
    time: "Hoje • 11:30",
    total: "R$ 87,50",
    status: "preparando",
  },
  {
    id: "3",
    name: "Carlos Santos",
    time: "Hoje • 10:20",
    total: "R$ 25,00",
    status: "a-caminho",
  },
  {
    id: "4",
    name: "Ana Souza",
    time: "Ontem • 20:10",
    total: "R$ 58,70",
    status: "entregue",
  },
];

interface OrdersListProps {
  orders?: OrderItem[];
}

export default function OrdersList({ orders = defaultOrders }: OrdersListProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pedidos Recentes</Text>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        renderItem={({ item }) => <OrderCard {...item} />}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
      />
    </View>
  );
}

/* CARD FINAL — ESTILO IFOOD MANAGER */
function OrderCard({ name, time, total, status }: OrderItem) {
  const scale = new Animated.Value(1);

  const pressIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  };

  const pressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const statusStyles = {
    novo: { bg: "#FFF7E6", border: "#F59E0B", label: "Novo Pedido" },
    preparando: { bg: "#EFF6FF", border: "#3B82F6", label: "Preparando" },
    "a-caminho": { bg: "#ECFDF5", border: "#10B981", label: "A Caminho" },
    entregue: { bg: "#F3F4F6", border: "#9CA3AF", label: "Entregue" },
  };

  const { bg, border, label } = statusStyles[status];

  return (
    <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={pressIn}
        onPressOut={pressOut}
      >
        <View style={[styles.block, { borderLeftColor: border }]}>
          {/* HEADER DO CARD */}
          <View style={[styles.statusHeader, { backgroundColor: bg }]}>
            <Text style={[styles.statusHeaderText, { color: border }]}>
              {label}
            </Text>
          </View>

          {/* CONTEÚDO */}
          <View style={styles.inner}>
            <View>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.time}>{time}</Text>
            </View>

            <View style={styles.rightColumn}>
              <Text style={styles.total}>{total}</Text>
              <Feather name="chevron-right" size={22} color="#9CA3AF" />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

/* ESTILOS */
const styles = StyleSheet.create({
  container: {
    marginTop: 28,
    width: "100%",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 18,
  },

  /* CARD LIMPÃO, SEM BORDA CINZA */
  card: {
    backgroundColor: "#FFF",
    borderRadius: 18,

    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  block: {
    borderLeftWidth: 5,
    borderRadius: 18,
    overflow: "hidden",
  },

  statusHeader: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },

  statusHeaderText: {
    fontWeight: "700",
    fontSize: 13,
  },

  inner: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },

  time: {
    marginTop: 4,
    fontSize: 13,
    color: "#6B7280",
  },

  rightColumn: {
    alignItems: "flex-end",
  },

  total: {
    fontSize: 17,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
});
