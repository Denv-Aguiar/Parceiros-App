import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Text, TextInput, Switch, TouchableOpacity, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";

type Device = { name: string; lastAccess: string };
type SecurityState = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  email: string;
  twoFactorEnabled: boolean;
  devices: Device[];
};

export default function SecuritySettingsScreen() {
  const [security, setSecurity] = useState<SecurityState>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    email: "",
    twoFactorEnabled: false,
    devices: [
      { name: "Chrome - Windows", lastAccess: "Hoje às 14:32" },
      { name: "Safari - iPhone", lastAccess: "Ontem às 19:11" },
    ],
  });

  const setField = <K extends keyof SecurityState>(field: K, value: SecurityState[K]) => {
    setSecurity((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (security.newPassword || security.confirmPassword) {
      if (security.newPassword.length < 6) {
        Alert.alert("Atenção", "A nova senha deve ter pelo menos 6 caracteres.");
        return false;
      }
      if (security.newPassword !== security.confirmPassword) {
        Alert.alert("Atenção", "Nova senha e confirmação precisam coincidir.");
        return false;
      }
    }
    if (security.email && !security.email.includes("@")) {
      Alert.alert("Atenção", "Informe um e-mail válido.");
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validate()) return;
    console.log("Segurança (mock):", security);
    Alert.alert("Sucesso", "Configurações salvas (mock).");
  };

  const handleRemoveDevices = () => {
    Alert.alert("Sessões desconectadas.");
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Segurança" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Segurança</Text>
        <Text style={styles.description}>Gerencie senha, e-mail e proteções da sua conta.</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="lock" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Alterar Senha</Text>
            </View>
          </View>
          <LabeledInput
            label="Senha atual"
            secure
            value={security.currentPassword}
            onChangeText={(t) => setField("currentPassword", t)}
          />
          <LabeledInput
            label="Nova senha"
            secure
            value={security.newPassword}
            onChangeText={(t) => setField("newPassword", t)}
          />
          <LabeledInput
            label="Confirmar nova senha"
            secure
            value={security.confirmPassword}
            onChangeText={(t) => setField("confirmPassword", t)}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="mail" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Alterar E-mail</Text>
            </View>
          </View>
          <LabeledInput label="Novo e-mail" value={security.email} onChangeText={(t) => setField("email", t)} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="shield" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Verificação em Duas Etapas (2FA)</Text>
            </View>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.rowLabel}>Ativar 2FA</Text>
            <Switch value={security.twoFactorEnabled} onValueChange={(v) => setField("twoFactorEnabled", v)} />
          </View>
          <Text style={styles.helperText}>Recurso em desenvolvimento.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="smartphone" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Dispositivos Conectados</Text>
            </View>
          </View>
          {security.devices.map((device, idx) => (
            <View key={idx} style={styles.deviceRow}>
              <Text style={styles.deviceName}>{device.name}</Text>
              <Text style={styles.deviceAccess}>Último acesso: {device.lastAccess}</Text>
            </View>
          ))}
          <TouchableOpacity style={styles.clearBtn} activeOpacity={0.9} onPress={handleRemoveDevices}>
            <Feather name="x-circle" size={16} color="#EA1D2C" />
            <Text style={styles.clearText}>Remover todos os dispositivos</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.saveBtn} activeOpacity={0.9} onPress={handleSave}>
          <Text style={styles.saveText}>Salvar alterações</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

type LabeledInputProps = { label: string; value: string; onChangeText: (t: string) => void; secure?: boolean };
function LabeledInput({ label, value, onChangeText, secure }: LabeledInputProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={label}
        placeholderTextColor="#9CA3AF"
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secure}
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
  helperText: { color: "#6B7280", fontSize: 13, fontWeight: "600" },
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
  fieldLabel: { fontWeight: "700", color: "#111827", marginBottom: 4 },
  deviceRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  deviceName: { fontWeight: "700", color: "#111827" },
  deviceAccess: { color: "#6B7280", fontSize: 13 },
  clearBtn: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  clearText: { color: "#EA1D2C", fontWeight: "800", fontSize: 14 },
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
