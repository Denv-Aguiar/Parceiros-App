import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Text, Switch, TextInput, TouchableOpacity, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";

type PaymentsState = {
  cash: boolean;
  pix: boolean;
  cardMachine: boolean;
  onlinePix: boolean;
  onlineCard: boolean;
  notes: string;
};

export default function PaymentsSettingsScreen() {
  const [payments, setPayments] = useState<PaymentsState>({
    cash: false,
    pix: false,
    cardMachine: false,
    onlinePix: false,
    onlineCard: false,
    notes: "",
  });

  const handleToggle = (field: keyof PaymentsState, value: boolean) => {
    setPayments((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const hasMethod = payments.cash || payments.pix || payments.cardMachine || payments.onlinePix || payments.onlineCard;
    if (!hasMethod) {
      Alert.alert("Atenção", "Ative pelo menos um método de pagamento.");
      return;
    }
    console.log("Pagamentos (mock):", payments);
    Alert.alert("Sucesso", "Configurações salvas (mock).");
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Configurações de Pagamento" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Configurações de Pagamento</Text>
        <Text style={styles.description}>Escolha como sua loja recebe pagamentos.</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="dollar-sign" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Pagamento na Entrega</Text>
            </View>
          </View>
          <PaymentRow label="Dinheiro" value={payments.cash} onChange={(v) => handleToggle("cash", v)} />
          <PaymentRow label="PIX" value={payments.pix} onChange={(v) => handleToggle("pix", v)} />
          <PaymentRow label="Cartão na máquina" value={payments.cardMachine} onChange={(v) => handleToggle("cardMachine", v)} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="wifi" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Pagamento Online</Text>
            </View>
            <Text style={styles.helperText}>Recursos em desenvolvimento</Text>
          </View>
          <PaymentRow label="PIX Online" value={payments.onlinePix} onChange={(v) => handleToggle("onlinePix", v)} disabled />
          <PaymentRow label="Cartão Online" value={payments.onlineCard} onChange={(v) => handleToggle("onlineCard", v)} disabled />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="edit-2" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Observações</Text>
            </View>
          </View>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Ex.: Não aceitamos notas acima de 100 ou Maquineta às vezes instável."
            placeholderTextColor="#9CA3AF"
            value={payments.notes}
            onChangeText={(text) => setPayments((prev) => ({ ...prev, notes: text }))}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity style={styles.saveBtn} activeOpacity={0.9} onPress={handleSave}>
          <Text style={styles.saveText}>Salvar alterações</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

type RowProps = { label: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean };
function PaymentRow({ label, value, onChange, disabled }: RowProps) {
  return (
    <View style={styles.rowBetween}>
      <Text style={[styles.rowLabel, disabled && styles.disabledText]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} disabled={disabled} />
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
  disabledText: { color: "#9CA3AF" },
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
  textArea: { minHeight: 80 },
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
