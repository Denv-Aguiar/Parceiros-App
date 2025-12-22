import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Text, TextInput, Switch, TouchableOpacity, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";
import { useAuth } from "../../context/AuthContext";
import { getStoreSettings, updateStoreSettings } from "../../api/storeSettings";

type DeliveryState = {
  enabled: boolean;
  pickup: boolean;
  fixedFee: string;
  minValue: string;
  averageTime: string;
  useRadius: boolean;
  radiusKm: string;
};

const timeOptions = ["20-30 min", "30-45 min", "45-60 min"];

export default function DeliverySettingsScreen() {
  const { token } = useAuth();
  const [delivery, setDelivery] = useState<DeliveryState>({
    enabled: false,
    pickup: true,
    fixedFee: "",
    minValue: "",
    averageTime: "30-45 min",
    useRadius: false,
    radiusKm: "",
  });

  const handleChange = (field: keyof DeliveryState, value: string | boolean) => {
    setDelivery((prev) => ({ ...prev, [field]: value as any }));
  };

  const loadSettings = async () => {
    try {
      if (!token) return;
      const data = await getStoreSettings(token);
      setDelivery({
        enabled: !!data.delivery_enabled,
        pickup: !!data.pickup_enabled,
        fixedFee: data.delivery_fee ? String(data.delivery_fee) : "",
        minValue: data.min_delivery_value ? String(data.min_delivery_value) : "",
        averageTime: data.delivery_time_label || "30-45 min",
        useRadius: !!data.delivery_radius_enabled,
        radiusKm: data.delivery_radius_km ? String(data.delivery_radius_km) : "",
      });
    } catch (err) {
      console.log("Erro ao carregar configuracoes de entrega:", err);
    }
  };

  useEffect(() => {
    loadSettings();
  }, [token]);

  const validate = () => {
    if (!delivery.enabled) return true;
    if (!delivery.fixedFee.trim()) {
      Alert.alert("Complete os dados", "Informe a taxa de entrega fixa.");
      return false;
    }
    if (!delivery.averageTime.trim()) {
      Alert.alert("Complete os dados", "Informe o tempo médio de entrega.");
      return false;
    }
    if (delivery.useRadius && !delivery.radiusKm.trim()) {
      Alert.alert("Complete os dados", "Informe o raio em km ou desative a entrega por raio.");
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (!token) {
      Alert.alert("Erro", "Faça login novamente.");
      return;
    }
    updateStoreSettings(token, {
      delivery_enabled: delivery.enabled,
      pickup_enabled: delivery.pickup,
      delivery_fee: delivery.fixedFee || 0,
      min_delivery_value: delivery.minValue || 0,
      delivery_radius_enabled: delivery.useRadius,
      delivery_radius_km: delivery.useRadius ? delivery.radiusKm || null : null,
      delivery_time_label: delivery.averageTime,
    })
      .then(() => Alert.alert("Sucesso", "Configurações salvas."))
      .catch((err) => {
        console.log("Erro ao salvar configuracoes de entrega:", err);
        Alert.alert("Erro", "Não foi possível salvar. Tente novamente.");
      });
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Configurações de Entrega" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Configurações de Entrega</Text>
        <Text style={styles.description}>Defina como sua loja fará entregas e retiradas.</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="truck" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Entregas</Text>
            </View>
            <View style={styles.rowAlign}>
              <Text style={styles.switchLabel}>A loja faz entregas?</Text>
              <Switch value={delivery.enabled} onValueChange={(v) => handleChange("enabled", v)} />
            </View>
          </View>
          <Text style={styles.helperText}>Ative para configurar taxas, raio e tempo de entrega.</Text>
        </View>

        {delivery.enabled && (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.rowAlign}>
                  <Feather name="dollar-sign" size={16} color="#6B7280" />
                  <Text style={styles.cardTitle}>Taxas e Valores</Text>
                </View>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Taxa fixa (ex.: 5.90)"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={delivery.fixedFee}
                onChangeText={(text) => handleChange("fixedFee", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Valor mínimo para entrega (ex.: 20.00)"
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
                value={delivery.minValue}
                onChangeText={(text) => handleChange("minValue", text)}
              />
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.rowAlign}>
                  <Feather name="map-pin" size={16} color="#6B7280" />
                  <Text style={styles.cardTitle}>Entrega por Raio</Text>
                </View>
                <View style={styles.rowAlign}>
                  <Text style={styles.switchLabel}>Cobrar por raio</Text>
                  <Switch value={delivery.useRadius} onValueChange={(v) => handleChange("useRadius", v)} />
                </View>
              </View>
              {delivery.useRadius && (
                <TextInput
                  style={styles.input}
                  placeholder="Raio em km (ex.: 5)"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                  value={delivery.radiusKm}
                  onChangeText={(text) => handleChange("radiusKm", text)}
                />
              )}
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.rowAlign}>
                  <Feather name="clock" size={16} color="#6B7280" />
                  <Text style={styles.cardTitle}>Tempo de Entrega</Text>
                </View>
              </View>
              <View style={styles.chipRow}>
                {timeOptions.map((opt) => {
                  const active = delivery.averageTime === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => handleChange("averageTime", opt)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TextInput
                style={styles.input}
                placeholder="Outro tempo (ex.: 50-70 min)"
                placeholderTextColor="#9CA3AF"
                value={delivery.averageTime}
                onChangeText={(text) => handleChange("averageTime", text)}
              />
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.rowAlign}>
                  <Feather name="shopping-bag" size={16} color="#6B7280" />
                  <Text style={styles.cardTitle}>Retirada no Local</Text>
                </View>
                <View style={styles.rowAlign}>
                  <Text style={styles.switchLabel}>Cliente pode retirar</Text>
                  <Switch value={delivery.pickup} onValueChange={(v) => handleChange("pickup", v)} />
                </View>
              </View>
            </View>
          </>
        )}

        <TouchableOpacity style={styles.saveBtn} activeOpacity={0.9} onPress={handleSave}>
          <Text style={styles.saveText}>Salvar alterações</Text>
        </TouchableOpacity>
      </ScrollView>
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
  switchLabel: { color: "#6B7280", fontWeight: "700", fontSize: 13 },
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
