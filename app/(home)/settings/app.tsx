import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Text, Switch, TouchableOpacity, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";

type AppConfig = {
  theme: "light" | "dark";
  language: "pt-BR" | "en-US" | "es";
  sound: boolean;
  vibration: boolean;
  autoUpdate: boolean;
};

const themeOptions: { label: string; value: AppConfig["theme"] }[] = [
  { label: "Claro", value: "light" },
  { label: "Escuro", value: "dark" },
];

const languageOptions: { label: string; value: AppConfig["language"] }[] = [
  { label: "Português (Brasil)", value: "pt-BR" },
  { label: "Inglês (EUA)", value: "en-US" },
  { label: "Espanhol", value: "es" },
];

export default function AppSettingsScreen() {
  const [appConfig, setAppConfig] = useState<AppConfig>({
    theme: "light",
    language: "pt-BR",
    sound: true,
    vibration: true,
    autoUpdate: true,
  });

  const handleSave = () => {
    console.log("Configurações do app (mock):", appConfig);
    Alert.alert("Sucesso", "Preferências salvas (mock).");
  };

  const clearCache = () => {
    Alert.alert("Cache limpo", "Cache limpo com sucesso!");
  };

  const setField = <K extends keyof AppConfig>(field: K, value: AppConfig[K]) => {
    setAppConfig((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Configurações do App" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Configurações do App</Text>
        <Text style={styles.description}>Controle o tema, idioma e preferências gerais do aplicativo.</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="sun" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Tema</Text>
            </View>
          </View>
          <View style={styles.chipRow}>
            {themeOptions.map((opt) => {
              const active = appConfig.theme === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setField("theme", opt.value)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="globe" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Idioma</Text>
            </View>
          </View>
          <View style={styles.chipRow}>
            {languageOptions.map((opt) => {
              const active = appConfig.language === opt.value;
              return (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setField("language", opt.value)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="sliders" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Preferências</Text>
            </View>
          </View>
          <PrefRow label="Som" value={appConfig.sound} onChange={(v) => setField("sound", v)} />
          <PrefRow label="Vibração" value={appConfig.vibration} onChange={(v) => setField("vibration", v)} />
          <PrefRow label="Baixar atualizações automaticamente" value={appConfig.autoUpdate} onChange={(v) => setField("autoUpdate", v)} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="trash-2" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Armazenamento</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.clearBtn} activeOpacity={0.9} onPress={clearCache}>
            <Feather name="refresh-ccw" size={16} color="#EA1D2C" />
            <Text style={styles.clearText}>Limpar Cache</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="info" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Sobre o App</Text>
            </View>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Tuppan-App Parceiros</Text>
            <Text style={styles.infoText}>Versão: 1.0.0</Text>
            <Text style={styles.infoText}>Plataforma oficial para lojistas gerenciarem sua operação no Tuppan-App.</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.saveBtn} activeOpacity={0.9} onPress={handleSave}>
          <Text style={styles.saveText}>Salvar alterações</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

type PrefRowProps = { label: string; value: boolean; onChange: (v: boolean) => void };
function PrefRow({ label, value, onChange }: PrefRowProps) {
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
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowLabel: { fontSize: 15, fontWeight: "700", color: "#111827" },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
  },
  clearText: { color: "#EA1D2C", fontWeight: "800", fontSize: 14 },
  infoBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    gap: 4,
  },
  infoTitle: { fontWeight: "800", fontSize: 15, color: "#111827" },
  infoText: { color: "#374151", fontWeight: "600" },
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
