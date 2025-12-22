import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Text, Switch, TouchableOpacity, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";

type NotificationsState = {
  newOrder: boolean;
  orderCanceled: boolean;
  orderReady: boolean;
  customerMessage: boolean;
  systemUpdates: boolean;
  soundEnabled: boolean;
};

export default function NotificationsSettingsScreen() {
  const [notifications, setNotifications] = useState<NotificationsState>({
    newOrder: true,
    orderCanceled: true,
    orderReady: true,
    customerMessage: true,
    systemUpdates: false,
    soundEnabled: true,
  });

  const handleToggle = (field: keyof NotificationsState, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const hasAny =
      notifications.newOrder ||
      notifications.orderCanceled ||
      notifications.orderReady ||
      notifications.customerMessage ||
      notifications.systemUpdates ||
      notifications.soundEnabled;
    if (!hasAny) {
      Alert.alert("Atenção", "Ative pelo menos uma notificação.");
      return;
    }
    console.log("Notificações (mock):", notifications);
    Alert.alert("Sucesso", "Configurações salvas (mock).");
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Notificações" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Notificações</Text>
        <Text style={styles.description}>Escolha quais alertas você quer receber na loja.</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="shopping-bag" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Pedidos</Text>
            </View>
          </View>
          <NotifyRow label="Novo pedido" value={notifications.newOrder} onChange={(v) => handleToggle("newOrder", v)} />
          <NotifyRow label="Pedido cancelado" value={notifications.orderCanceled} onChange={(v) => handleToggle("orderCanceled", v)} />
          <NotifyRow label="Pedido pronto" value={notifications.orderReady} onChange={(v) => handleToggle("orderReady", v)} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="message-circle" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Comunicação</Text>
            </View>
          </View>
          <NotifyRow label="Mensagens do cliente" value={notifications.customerMessage} onChange={(v) => handleToggle("customerMessage", v)} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="bell" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Sistema</Text>
            </View>
            <Text style={styles.helperText}>Notícias e informações sobre o Tuppan-App</Text>
          </View>
          <NotifyRow label="Atualizações do sistema" value={notifications.systemUpdates} onChange={(v) => handleToggle("systemUpdates", v)} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="volume-2" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Som</Text>
            </View>
          </View>
          <NotifyRow label="Som de notificação" value={notifications.soundEnabled} onChange={(v) => handleToggle("soundEnabled", v)} />
          {!notifications.soundEnabled && (
            <Text style={styles.mutedText}>O app não emitirá som ao receber notificações.</Text>
          )}
        </View>

        <TouchableOpacity style={styles.saveBtn} activeOpacity={0.9} onPress={handleSave}>
          <Text style={styles.saveText}>Salvar alterações</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

type RowProps = { label: string; value: boolean; onChange: (v: boolean) => void };
function NotifyRow({ label, value, onChange }: RowProps) {
  return (
    <View style={styles.rowBetween}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { paddingHorizontal: 16, paddingBottom: 40, paddingTop: 16, gap: 14 },
  pageTitle: { fontSize: 22, fontWeight: "900", color: "#0F172A", marginBottom: 4 },
  description: { fontSize: 14, fontWeight: "600", color: "#6B7280", marginBottom: 6 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EDEDED",
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowAlign: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
  helperText: { color: "#6B7280", fontWeight: "700", fontSize: 13 },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowLabel: { fontSize: 15, fontWeight: "700", color: "#111827" },
  mutedText: { color: "#9CA3AF", fontSize: 13, marginTop: 4 },
  saveBtn: {
    marginTop: 6,
    backgroundColor: "#EA1D2C",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  saveText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
});
