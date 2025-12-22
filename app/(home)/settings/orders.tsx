import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Text, TextInput, Switch, TouchableOpacity, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";

type OrdersConfig = {
  alertLate: boolean;
  alertSLA: boolean;
  autoRejectLate: boolean;
  msgAccepted: string;
  msgRejected: string;
  msgReady: string;
  msgDelay: string;
  slaTime: string;
  autoAccept: boolean;
  acceptLimitMinutes: string;
};

const slaOptions = ["20 min", "30 min", "40 min", "50 min", "60 min"];

export default function OrdersSettingsScreen() {
  const [ordersConfig, setOrdersConfig] = useState<OrdersConfig>({
    alertLate: true,
    alertSLA: true,
    autoRejectLate: false,
    msgAccepted: "Seu pedido foi aceito! Estamos preparando tudo.",
    msgRejected: "Infelizmente não podemos atender seu pedido agora.",
    msgReady: "Seu pedido está pronto para retirada!",
    msgDelay: "Estamos finalizando seu pedido, agradecemos a paciência!",
    slaTime: "30 min",
    autoAccept: false,
    acceptLimitMinutes: "2",
  });

  const setField = <K extends keyof OrdersConfig>(field: K, value: OrdersConfig[K]) => {
    setOrdersConfig((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!ordersConfig.autoAccept && !ordersConfig.acceptLimitMinutes.trim()) {
      Alert.alert("Atenção", "Defina o limite de minutos para aceitar pedidos manualmente.");
      return;
    }
    console.log("Configurações de pedidos (mock):", ordersConfig);
    Alert.alert("Sucesso", "Configurações salvas (mock).");
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Pedidos" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Pedidos</Text>
        <Text style={styles.description}>Configure alertas, mensagens automáticas e regras de SLA.</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="bell" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Alertas Automáticos</Text>
            </View>
          </View>
          <SettingRow
            label="Avisar quando pedido atrasar"
            value={ordersConfig.alertLate}
            onChange={(v) => setField("alertLate", v)}
          />
          <SettingRow
            label="Avisar quando estiver próximo do tempo limite (SLA)"
            value={ordersConfig.alertSLA}
            onChange={(v) => setField("alertSLA", v)}
          />
          <SettingRow
            label="Rejeitar automaticamente pedidos com atraso crítico"
            value={ordersConfig.autoRejectLate}
            onChange={(v) => setField("autoRejectLate", v)}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="message-square" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Mensagens Automáticas</Text>
            </View>
          </View>
          <LabeledInput
            label="Ao aceitar"
            value={ordersConfig.msgAccepted}
            onChangeText={(t) => setField("msgAccepted", t)}
          />
          <LabeledInput
            label="Ao rejeitar"
            value={ordersConfig.msgRejected}
            onChangeText={(t) => setField("msgRejected", t)}
          />
          <LabeledInput
            label="Pedido pronto"
            value={ordersConfig.msgReady}
            onChangeText={(t) => setField("msgReady", t)}
          />
          <LabeledInput
            label="Atraso"
            value={ordersConfig.msgDelay}
            onChangeText={(t) => setField("msgDelay", t)}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="clock" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>SLA (Tempo Máximo)</Text>
            </View>
          </View>
          <View style={styles.chipRow}>
            {slaOptions.map((opt) => {
              const active = ordersConfig.slaTime === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setField("slaTime", opt)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="settings" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Política de Pedidos</Text>
            </View>
          </View>
          <SettingRow
            label="Aceitar pedidos automaticamente"
            value={ordersConfig.autoAccept}
            onChange={(v) => setField("autoAccept", v)}
          />
          {!ordersConfig.autoAccept && (
            <View style={{ marginTop: 8 }}>
              <Text style={styles.fieldLabel}>Tempo para aceitar manualmente (min)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex.: 2"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={ordersConfig.acceptLimitMinutes}
                onChangeText={(t) => setField("acceptLimitMinutes", t)}
              />
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.saveBtn} activeOpacity={0.9} onPress={handleSave}>
          <Text style={styles.saveText}>Salvar alterações</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

type SettingRowProps = { label: string; value: boolean; onChange: (v: boolean) => void };
function SettingRow({ label, value, onChange }: SettingRowProps) {
  return (
    <View style={styles.rowBetween}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

type LabeledInputProps = { label: string; value: string; onChangeText: (t: string) => void };
function LabeledInput({ label, value, onChangeText }: LabeledInputProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder={`Mensagem ${label.toLowerCase()}`}
        placeholderTextColor="#9CA3AF"
        value={value}
        onChangeText={onChangeText}
        multiline
        numberOfLines={2}
        textAlignVertical="top"
      />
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
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowLabel: { fontSize: 15, fontWeight: "700", color: "#111827" },
  input: {
    borderWidth: 1,
    borderColor: "#EDEDED",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  textArea: { minHeight: 70 },
  fieldLabel: { fontWeight: "700", color: "#111827", marginBottom: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#FFFFFF",
  },
  chipActive: { borderColor: "#EA1D2C", backgroundColor: "#FFF5F5" },
  chipText: { color: "#374151", fontWeight: "700" },
  chipTextActive: { color: "#EA1D2C" },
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
