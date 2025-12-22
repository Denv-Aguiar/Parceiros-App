import React, { useEffect, useMemo, useState } from "react";
import { View, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";
import axios from "axios";

import HeaderSettings from "../../components/settings/HeaderSettings";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

type AddressState = {
  street: string;
  number: string;
  district: string;
  city: string;
  state: string;
  cep: string;
  reference: string;
  location: {
    lat: number | null;
    lng: number | null;
  };
};

export default function AddressSettingsScreen() {
  const { token } = useAuth();
  const [address, setAddress] = useState<AddressState>({
    street: "",
    number: "",
    district: "",
    city: "",
    state: "",
    cep: "",
    reference: "",
    location: { lat: null, lng: null },
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const api = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL });
    instance.interceptors.request.use((config) => {
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
    return instance;
  }, [token]);

  useEffect(() => {
    const loadAddress = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const { data } = await api.get("/store/me");
        setAddress((prev) => ({
          ...prev,
          street: data.rua || "",
          number: data.numero || "",
          district: data.bairro || "",
          city: data.cidade || "",
          state: data.estado || "",
          cep: data.cep || "",
          // reference não existe no backend; mantemos local por enquanto
          reference: prev.reference,
        }));
      } catch (err) {
        console.log("Erro ao carregar endereço:", err);
        Alert.alert("Erro", "Não foi possível carregar o endereço agora.");
      } finally {
        setLoading(false);
      }
    };
    loadAddress();
  }, [api, token]);

  const handleChange = (field: keyof AddressState, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!address.street.trim() || !address.number.trim() || !address.district.trim() || !address.city.trim() || !address.state.trim() || !address.cep.trim()) {
      Alert.alert("Complete os dados", "Rua, número, bairro, cidade, estado e CEP são obrigatórios.");
      return;
    }
    if (!token) {
      Alert.alert("Sessão expirada", "Faça login novamente para salvar.");
      return;
    }
    setSaving(true);
    try {
      await api.put("/store/profile", {
        rua: address.street,
        numero: address.number,
        bairro: address.district,
        cidade: address.city,
        estado: address.state,
        cep: address.cep,
      });
      Alert.alert("Sucesso", "Endereço atualizado com sucesso.");
    } catch (err) {
      console.log("Erro ao salvar endereço:", err?.response?.data || err?.message || err);
      const msg = err?.response?.data?.error || err?.response?.data?.message || "Não foi possível salvar as alterações.";
      Alert.alert("Erro", msg);
    } finally {
      setSaving(false);
    }
  };

  const selectLocation = () => {
    setAddress((prev) => ({ ...prev, location: { lat: -8.7205, lng: -37.6008 } }));
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Endereço" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Endereço da Loja</Text>
        <Text style={styles.description}>Atualize o endereço comercial para garantir entregas precisas.</Text>

        {loading ? (
          <View style={styles.card}>
            <ActivityIndicator size="large" color="#EA1D2C" />
            <Text style={styles.helperText}>Carregando endereço...</Text>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Endereço Completo</Text>

              <TextInput
                style={styles.input}
                placeholder="Rua / Logradouro"
                placeholderTextColor="#9CA3AF"
                value={address.street}
                onChangeText={(text) => handleChange("street", text)}
              />
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, styles.col40]}
                  placeholder="Número"
                  placeholderTextColor="#9CA3AF"
                  value={address.number}
                  onChangeText={(text) => handleChange("number", text)}
                  keyboardType="numeric"
                />
                <TextInput
                  style={[styles.input, styles.col60]}
                  placeholder="Bairro"
                  placeholderTextColor="#9CA3AF"
                  value={address.district}
                  onChangeText={(text) => handleChange("district", text)}
                />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Cidade"
                placeholderTextColor="#9CA3AF"
                value={address.city}
                onChangeText={(text) => handleChange("city", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Estado (UF)"
                placeholderTextColor="#9CA3AF"
                value={address.state}
                onChangeText={(text) => handleChange("state", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="CEP"
                placeholderTextColor="#9CA3AF"
                value={address.cep}
                onChangeText={(text) => handleChange("cep", text)}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Ponto de Referência</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex.: Próximo ao posto, esquina com a praça..."
                placeholderTextColor="#9CA3AF"
                value={address.reference}
                onChangeText={(text) => handleChange("reference", text)}
              />
              <Text style={styles.helperText}>Campo opcional (ainda não sincronizado com o backend).</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Localização no mapa</Text>
              <Text style={styles.helperText}>Selecione um ponto no mapa para maior precisão.</Text>
              <TouchableOpacity style={styles.linkBtn} onPress={selectLocation}>
                <Feather name="map-pin" size={16} color="#EA1D2C" />
                <Text style={styles.linkText}>Selecionar localização</Text>
              </TouchableOpacity>
              {address.location.lat !== null && address.location.lng !== null && (
                <View style={styles.coordsBox}>
                  <Text style={styles.coordsText}>Latitude: {address.location.lat}</Text>
                  <Text style={styles.coordsText}>Longitude: {address.location.lng}</Text>
                </View>
              )}
            </View>

            <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.8 }]} activeOpacity={0.9} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveText}>Salvar alterações</Text>}
            </TouchableOpacity>
          </>
        )}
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
  cardTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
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
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  col40: { flex: 0.4 },
  col60: { flex: 0.6 },
  helperText: { color: "#6B7280", fontSize: 13, marginBottom: 4, fontWeight: "600" },
  linkBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  linkText: { color: "#EA1D2C", fontWeight: "700" },
  coordsBox: { marginTop: 8, borderRadius: 10, borderWidth: 1, borderColor: "#E5E7EB", padding: 10, backgroundColor: "#F9FAFB", gap: 2 },
  coordsText: { color: "#111827", fontWeight: "700", fontSize: 13 },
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
