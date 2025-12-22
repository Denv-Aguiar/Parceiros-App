import React, { useMemo, useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Text, TextInput, Switch, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";
import { useAuth } from "../../context/AuthContext";
import { getStoreHours, updateStoreHours, type DayKey } from "../../api/storeHours";

type DayConfig = { enabled: boolean; open: string; close: string };
type HoursState = Record<DayKey, DayConfig>;

const initialHours: HoursState = {
  monday: { enabled: false, open: "08:00", close: "18:00" },
  tuesday: { enabled: false, open: "08:00", close: "18:00" },
  wednesday: { enabled: false, open: "08:00", close: "18:00" },
  thursday: { enabled: false, open: "08:00", close: "18:00" },
  friday: { enabled: false, open: "08:00", close: "18:00" },
  saturday: { enabled: false, open: "08:00", close: "18:00" },
  sunday: { enabled: false, open: "08:00", close: "18:00" },
};

const dayLabels: Record<DayKey, string> = {
  monday: "Segunda-feira",
  tuesday: "Terça-feira",
  wednesday: "Quarta-feira",
  thursday: "Quinta-feira",
  friday: "Sexta-feira",
  saturday: "Sábado",
  sunday: "Domingo",
};

export default function HoursSettingsScreen() {
  const { token } = useAuth();
  const [hours, setHours] = useState<HoursState>(initialHours);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const dayList = useMemo(() => Object.keys(hours) as DayKey[], [hours]);

  // Carrega horários do backend
  useEffect(() => {
    async function loadHours() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data = await getStoreHours(token);
        
        if (data.opening_hours) {
          setHours(data.opening_hours as HoursState);
        }
      } catch (error: any) {
        console.error("Erro ao carregar horários:", error);
        Alert.alert("Erro", "Não foi possível carregar os horários. Tente novamente.");
      } finally {
        setLoading(false);
      }
    }

    loadHours();
  }, [token]);

  const handleToggle = (day: DayKey, enabled: boolean) => {
    setHours((prev) => ({ ...prev, [day]: { ...prev[day], enabled } }));
  };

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

  const handleTimeChange = (day: DayKey, field: "open" | "close", value: string) => {
    // Remove caracteres não numéricos, mas mantém o formato durante a digitação
    const numbers = value.replace(/\D/g, "");
    
    // Se já está formatado e o usuário está editando, permite editar
    if (value.includes(":") && numbers.length < 4) {
      // Se está editando um horário já formatado, remove os dois pontos temporariamente
      const withoutColon = numbers;
      setHours((prev) => ({ ...prev, [day]: { ...prev[day], [field]: withoutColon } }));
      return;
    }
    
    // Limita a 4 dígitos
    const limited = numbers.slice(0, 4);
    
    // Se tem 4 dígitos, formata automaticamente
    if (limited.length === 4) {
      const formatted = formatTime(limited);
      setHours((prev) => ({ ...prev, [day]: { ...prev[day], [field]: formatted } }));
    } else {
      // Durante a digitação, mantém apenas os números
      setHours((prev) => ({ ...prev, [day]: { ...prev[day], [field]: limited } }));
    }
  };

  // Formata ao perder o foco (blur)
  const handleTimeBlur = (day: DayKey, field: "open" | "close") => {
    const currentValue = hours[day][field];
    const formatted = formatTime(currentValue);
    
    // Se o valor mudou após formatação, atualiza
    if (formatted !== currentValue) {
      setHours((prev) => ({ ...prev, [day]: { ...prev[day], [field]: formatted } }));
    }
  };

  const isValidTimeRange = (open: string, close: string) => {
    const toMinutes = (time: string) => {
      const [h, m] = time.split(":").map((n) => parseInt(n, 10));
      if (isNaN(h) || isNaN(m)) return NaN;
      return h * 60 + m;
    };
    const start = toMinutes(open);
    const end = toMinutes(close);
    return !isNaN(start) && !isNaN(end) && start < end;
  };

  const handleSave = async () => {
    if (!token) {
      Alert.alert("Erro", "Você precisa estar logado para salvar os horários.");
      return;
    }

    // Valida horários
    for (const day of dayList) {
      const cfg = hours[day];
      if (cfg.enabled && !isValidTimeRange(cfg.open, cfg.close)) {
        Alert.alert("Horário inválido", `Verifique os horários de ${dayLabels[day]}.`);
        return;
      }
    }

    try {
      setSaving(true);
      await updateStoreHours(token, { opening_hours: hours });
      Alert.alert("Sucesso", "Horários salvos com sucesso!");
    } catch (error: any) {
      console.error("Erro ao salvar horários:", error);
      Alert.alert("Erro", error.response?.data?.error || "Não foi possível salvar os horários. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <HeaderSettings title="Horários" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EA1D2C" />
          <Text style={styles.loadingText}>Carregando horários...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderSettings title="Horários" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Horários de Funcionamento</Text>
        <Text style={styles.description}>Defina os dias e horários em que sua loja estará aberta.</Text>

        {dayList.map((day) => {
          const cfg = hours[day];
          return (
            <View key={day} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.rowAlign}>
                  <Feather name="clock" size={16} color="#6B7280" />
                  <Text style={styles.cardTitle}>{dayLabels[day]}</Text>
                </View>
                <View style={styles.rowAlign}>
                  <Text style={styles.switchLabel}>Loja abre neste dia</Text>
                  <Switch value={cfg.enabled} onValueChange={(v) => handleToggle(day, v)} />
                </View>
              </View>

              {cfg.enabled && (
                <View style={styles.timesRow}>
                  <View style={styles.timeCol}>
                    <Text style={styles.fieldLabel}>Abertura</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="08:00"
                      placeholderTextColor="#9CA3AF"
                      value={cfg.open}
                      onChangeText={(text) => handleTimeChange(day, "open", text)}
                      onBlur={() => handleTimeBlur(day, "open")}
                      maxLength={5}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.timeCol}>
                    <Text style={styles.fieldLabel}>Fechamento</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="18:00"
                      placeholderTextColor="#9CA3AF"
                      value={cfg.close}
                      onChangeText={(text) => handleTimeChange(day, "close", text)}
                      onBlur={() => handleTimeBlur(day, "close")}
                      maxLength={5}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              )}
            </View>
          );
        })}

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
  switchLabel: { color: "#6B7280", fontWeight: "700", fontSize: 13 },
  timesRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  timeCol: { flex: 1 },
  fieldLabel: { fontWeight: "700", color: "#111827", marginBottom: 6 },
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
