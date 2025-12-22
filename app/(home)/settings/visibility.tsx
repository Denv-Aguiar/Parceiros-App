import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Text, Switch, TextInput, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";
import { useAuth } from "../../context/AuthContext";
import { getStoreHours, updateStoreHours } from "../../api/storeHours";

type VisibilityState = {
  isOpen: boolean;
  useSchedule: boolean;
  openTime: string;
  closeTime: string;
  closedMessage: string;
};

export default function VisibilitySettingsScreen() {
  const { token, store, updateStoreStatus, refreshStore } = useAuth();
  const [visibility, setVisibility] = useState<VisibilityState>({
    isOpen: store?.is_online ?? true,
    useSchedule: false,
    openTime: "08:00",
    closeTime: "18:00",
    closedMessage: "Estamos fechados no momento, volte em breve!",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Carrega configurações do backend
  useEffect(() => {
    async function loadVisibility() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getStoreHours(token);
        
        setVisibility((prev) => ({
          ...prev,
          isOpen: store?.is_online ?? prev.isOpen,
          useSchedule: data.auto_open_close_enabled || false,
          closedMessage: data.closed_message || prev.closedMessage,
        }));
      } catch (error: any) {
        console.error("Erro ao carregar configurações de visibilidade:", error);
        Alert.alert("Erro", "Não foi possível carregar as configurações. Tente novamente.");
      } finally {
        setLoading(false);
      }
    }

    loadVisibility();
  }, [token, store?.is_online]);

  // Atualiza isOpen quando store.is_online mudar
  useEffect(() => {
    if (store?.is_online !== undefined) {
      setVisibility((prev) => ({ ...prev, isOpen: store.is_online }));
    }
  }, [store?.is_online]);

  // Formata horário apenas quando necessário (após digitar 4 dígitos ou ao perder foco)
  const formatTime = (input: string): string => {
    // Se já está no formato HH:MM, retorna como está
    if (/^\d{2}:\d{2}$/.test(input)) {
      return input;
    }
    
    // Remove tudo que não é número
    const numbers = input.replace(/\D/g, "");
    
    // Limita a 4 dígitos
    const limited = numbers.slice(0, 4);
    
    if (limited.length === 0) return "";
    
    // Se tem menos de 4 dígitos, permite digitar livremente (sem formatar ainda)
    if (limited.length < 4) {
      return limited;
    }
    
    // Só formata quando tem 4 dígitos completos
    const hours = limited.slice(0, 2);
    const minutes = limited.slice(2, 4);
    
    // Valida horas (0-23)
    const h = parseInt(hours, 10);
    const validHours = h > 23 ? "23" : hours;
    
    // Valida minutos (0-59)
    const m = parseInt(minutes, 10);
    const validMinutes = m > 59 ? "59" : minutes;
    
    return `${validHours}:${validMinutes}`;
  };

  const handleTimeChange = (field: "openTime" | "closeTime", value: string) => {
    // Remove caracteres não numéricos, mas mantém o formato durante a digitação
    const numbers = value.replace(/\D/g, "");
    
    // Se já está formatado e o usuário está editando, permite editar
    if (value.includes(":") && numbers.length < 4) {
      // Se está editando um horário já formatado, remove os dois pontos temporariamente
      const withoutColon = numbers;
      setVisibility((prev) => ({ ...prev, [field]: withoutColon }));
      return;
    }
    
    // Limita a 4 dígitos
    const limited = numbers.slice(0, 4);
    
    // Se tem 4 dígitos, formata automaticamente
    if (limited.length === 4) {
      const formatted = formatTime(limited);
      setVisibility((prev) => ({ ...prev, [field]: formatted }));
    } else {
      // Durante a digitação, mantém apenas os números
      setVisibility((prev) => ({ ...prev, [field]: limited }));
    }
  };

  // Formata ao perder o foco (blur)
  const handleTimeBlur = (field: "openTime" | "closeTime") => {
    const currentValue = visibility[field];
    const formatted = formatTime(currentValue);
    
    // Se o valor mudou após formatação, atualiza
    if (formatted !== currentValue) {
      setVisibility((prev) => ({ ...prev, [field]: formatted }));
    }
  };

  const setField = <K extends keyof VisibilityState>(field: K, value: VisibilityState[K]) => {
    setVisibility((prev) => ({ ...prev, [field]: value }));
    
    // Se mudou isOpen, atualiza no backend imediatamente
    if (field === "isOpen" && typeof value === "boolean") {
      updateStoreStatus(value);
    }
  };

  const isValidSchedule = () => {
    if (!visibility.useSchedule) return true;
    const toMinutes = (time: string) => {
      const [h, m] = time.split(":").map((n) => parseInt(n, 10));
      if (isNaN(h) || isNaN(m)) return NaN;
      return h * 60 + m;
    };
    const open = toMinutes(visibility.openTime);
    const close = toMinutes(visibility.closeTime);
    return !isNaN(open) && !isNaN(close) && open < close;
  };

  const handleSave = async () => {
    if (!token) {
      Alert.alert("Erro", "Você precisa estar logado para salvar as configurações.");
      return;
    }

    if (!isValidSchedule()) {
      Alert.alert("Horários inválidos", "O horário de abertura deve ser menor que o de fechamento.");
      return;
    }

    try {
      setSaving(true);
      await updateStoreHours(token, {
        auto_open_close_enabled: visibility.useSchedule,
        closed_message: visibility.closedMessage,
      });
      
      // Atualiza status da loja se necessário
      if (visibility.isOpen !== store?.is_online) {
        await updateStoreStatus(visibility.isOpen);
      }
      
      // Recarrega dados da loja
      await refreshStore();
      
      Alert.alert("Sucesso", "Configurações salvas com sucesso!");
    } catch (error: any) {
      console.error("Erro ao salvar configurações:", error);
      Alert.alert("Erro", error.response?.data?.error || "Não foi possível salvar as configurações. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <HeaderSettings title="Visibilidade" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EA1D2C" />
          <Text style={styles.loadingText}>Carregando configurações...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderSettings title="Visibilidade" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Visibilidade da Loja</Text>
        <Text style={styles.description}>Controle quando sua loja aparece aberta no app.</Text>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="eye" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Visibilidade Manual</Text>
            </View>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.rowLabel}>Loja aberta?</Text>
            <Switch value={visibility.isOpen} onValueChange={(v) => setField("isOpen", v)} />
          </View>
          <Text style={styles.helperText}>
            {visibility.isOpen ? "Sua loja está visível para clientes." : "Sua loja não aparece no app até você reabrir."}
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="calendar" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Agendamento Automático</Text>
            </View>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.rowLabel}>Abrir e fechar automaticamente</Text>
            <Switch value={visibility.useSchedule} onValueChange={(v) => setField("useSchedule", v)} />
          </View>

          {visibility.useSchedule && (
            <View style={styles.timesRow}>
              <View style={styles.timeCol}>
                <Text style={styles.fieldLabel}>Horário de abertura</Text>
                <TextInput
                  style={styles.input}
                  placeholder="08:00"
                  placeholderTextColor="#9CA3AF"
                  value={visibility.openTime}
                  onChangeText={(t) => handleTimeChange("openTime", t)}
                  onBlur={() => handleTimeBlur("openTime")}
                  maxLength={5}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.timeCol}>
                <Text style={styles.fieldLabel}>Horário de fechamento</Text>
                <TextInput
                  style={styles.input}
                  placeholder="18:00"
                  placeholderTextColor="#9CA3AF"
                  value={visibility.closeTime}
                  onChangeText={(t) => handleTimeChange("closeTime", t)}
                  onBlur={() => handleTimeBlur("closeTime")}
                  maxLength={5}
                  keyboardType="numeric"
                />
              </View>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="message-circle" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Mensagem de Loja Fechada</Text>
            </View>
          </View>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mensagem mostrada quando a loja estiver fechada"
            placeholderTextColor="#9CA3AF"
            value={visibility.closedMessage}
            onChangeText={(t) => setField("closedMessage", t)}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity 
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]} 
          activeOpacity={0.9} 
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.saveText}>Salvar alterações</Text>
          )}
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
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowLabel: { fontSize: 15, fontWeight: "700", color: "#111827" },
  helperText: { color: "#6B7280", fontSize: 13, fontWeight: "600" },
  timesRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  timeCol: { flex: 1 },
  fieldLabel: { fontWeight: "700", color: "#111827", marginBottom: 4 },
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
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "600",
  },
});
