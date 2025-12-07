import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";

import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import StoreStatusCard from "../../components/StoreStatusCard";
import FiltersBar from "../../components/orders/FiltersBar";
import OrdersList from "../../components/orders/OrdersList";
import OrderDetailSheet from "../../components/orders/OrderDetailSheet";
import { Order, OrderStatus } from "../../components/orders/StatusMeta";
import { useAuth } from "../../context/AuthContext";

const mockOrders: Order[] = [
  {
    id: "1024",
    code: "1024",
    customer: "Joao da Silva",
    total: "R$ 58,90",
    status: "novo",
    bucket: "hoje",
    placedAt: "12:34",
    slaMinutes: 12,
    eta: "12:46",
    deliveryMethod: "entrega",
    payment: "Pix",
    address: "Av. Paulista, 1000 - Apto 42",
    items: [
      { name: "Combo Burger Artesanal", qty: 1, note: "Sem cebola", price: "R$ 32,90" },
      { name: "Batata rustica", qty: 1, price: "R$ 14,00" },
      { name: "Coca-Cola 350ml", qty: 1, price: "R$ 12,00" },
    ],
    timeline: [
      { label: "Pedido recebido", time: "12:34", done: true },
      { label: "Confirmado", time: "12:35", done: true },
      { label: "Em preparo", time: "--", done: false },
      { label: "Saiu para entrega", time: "--", done: false },
      { label: "Entregue", time: "--", done: false },
    ],
  },
  {
    id: "1023",
    code: "1023",
    customer: "Maria Oliveira",
    total: "R$ 42,70",
    status: "preparando",
    bucket: "hoje",
    placedAt: "12:05",
    slaMinutes: 18,
    eta: "12:23",
    deliveryMethod: "retirada",
    payment: "Cartao",
    address: "Retirada no balcao",
    items: [
      { name: "Pizza Margherita", qty: 1, price: "R$ 29,90" },
      { name: "Suco de laranja 500ml", qty: 1, price: "R$ 12,80" },
    ],
    timeline: [
      { label: "Pedido recebido", time: "12:05", done: true },
      { label: "Confirmado", time: "12:06", done: true },
      { label: "Em preparo", time: "12:08", done: true },
      { label: "Pronto para retirada", time: "--", done: false },
      { label: "Entregue/Retirado", time: "--", done: false },
    ],
  },
  {
    id: "1022",
    code: "1022",
    customer: "Carlos Santos",
    total: "R$ 87,50",
    status: "a-caminho",
    bucket: "hoje",
    placedAt: "11:30",
    slaMinutes: 25,
    eta: "12:00",
    deliveryMethod: "entrega",
    payment: "Dinheiro",
    address: "Rua das Flores, 250 - Casa 2",
    items: [
      { name: "Yakissoba Tradicional", qty: 2, price: "R$ 69,00" },
      { name: "Guarana lata", qty: 2, price: "R$ 18,50" },
    ],
    timeline: [
      { label: "Pedido recebido", time: "11:30", done: true },
      { label: "Confirmado", time: "11:31", done: true },
      { label: "Em preparo", time: "11:33", done: true },
      { label: "Saiu para entrega", time: "11:50", done: true },
      { label: "Entregue", time: "--", done: false },
    ],
  },
  {
    id: "1021",
    code: "1021",
    customer: "Ana Souza",
    total: "R$ 35,00",
    status: "entregue",
    bucket: "ontem",
    placedAt: "20:10",
    slaMinutes: 22,
    eta: "20:32",
    deliveryMethod: "entrega",
    payment: "Pix",
    address: "Rua Bela Vista, 15",
    items: [
      { name: "Salada Caesar", qty: 1, price: "R$ 22,00" },
      { name: "Limonada", qty: 1, price: "R$ 13,00" },
    ],
    timeline: [
      { label: "Pedido recebido", time: "20:10", done: true },
      { label: "Confirmado", time: "20:11", done: true },
      { label: "Em preparo", time: "20:12", done: true },
      { label: "Saiu para entrega", time: "20:25", done: true },
      { label: "Entregue", time: "20:34", done: true },
    ],
  },
];

const statusFilters: { value: OrderStatus | "todos"; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "novo", label: "Novos" },
  { value: "preparando", label: "Preparando" },
  { value: "a-caminho", label: "A caminho" },
  { value: "entregue", label: "Entregue" },
  { value: "cancelado", label: "Cancelado" },
];

const dateFilters: { value: Order["bucket"] | "todos"; label: string }[] = [
  { value: "hoje", label: "Hoje" },
  { value: "ontem", label: "Ontem" },
  { value: "7d", label: "Ultimos 7 dias" },
  { value: "todos", label: "Todos" },
];

export default function OrdersScreen() {
  const { user, store } = useAuth();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "todos">("todos");
  const [dateFilter, setDateFilter] = useState<Order["bucket"] | "todos">("hoje");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const filteredOrders = useMemo(() => {
    return mockOrders.filter((order) => {
      const statusOk = statusFilter === "todos" || order.status === statusFilter;
      const dateOk = dateFilter === "todos" || order.bucket === dateFilter;
      return statusOk && dateOk;
    });
  }, [statusFilter, dateFilter]);

  return (
    <View style={styles.container}>
      <Header
        onMenuPress={() => setIsSidebarOpen(true)}
        storeName={store?.nome_fantasia}
        isOnline={store?.is_online}
      />

      <Sidebar
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        storeName={store?.nome_fantasia}
        userName={user?.nome}
        userEmail={user?.email}
      />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Pedidos</Text>
            <Text style={styles.subtitle}>Acompanhe SLA, status e entregas</Text>
          </View>
          <TouchableOpacity style={styles.alertButton}>
            <Feather name="bell" size={18} color="#B45309" />
            <Text style={styles.alertButtonText}>Alertas de SLA</Text>
          </TouchableOpacity>
        </View>

        <StoreStatusCard />

        <FiltersBar
          statusOptions={statusFilters}
          statusValue={statusFilter}
          onStatusChange={(value) => setStatusFilter(value)}
          dateOptions={dateFilters}
          dateValue={dateFilter}
          onDateChange={(value) => setDateFilter(value)}
        />

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Fila atual</Text>
          <View style={styles.listHeaderRight}>
            <Feather name="clock" size={16} color="#6B7280" />
            <Text style={styles.listHeaderText}>SLA medio 18 min</Text>
          </View>
        </View>

        <OrdersList orders={filteredOrders} onSelect={(order) => setSelectedOrder(order)} />
      </ScrollView>

      {selectedOrder && <OrderDetailSheet order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  scrollContainer: { paddingBottom: 48, paddingHorizontal: 16 },
  titleRow: {
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 22, fontWeight: "800", color: "#0F172A" },
  subtitle: { fontSize: 13, color: "#6B7280", marginTop: 4 },
  alertButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7E6",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#FCD34D",
    gap: 6,
  },
  alertButtonText: { color: "#92400E", fontWeight: "700", fontSize: 13 },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 22,
    marginBottom: 10,
  },
  listTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  listHeaderRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  listHeaderText: { color: "#6B7280", fontWeight: "600" },
});
