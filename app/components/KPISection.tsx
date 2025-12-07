import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function KPISection() {
  return (
    <View style={styles.wrapper}>
      {/* Cabeçalho Vendas do dia */}
      <View style={styles.sectionHeader}>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
          <Text style={styles.sectionTitle}>Vendas do dia</Text>
          <Text style={styles.sectionSub}>Hoje</Text>
        </View>
        <TouchableOpacity activeOpacity={0.8}>
          <Text style={styles.seeMore}>Ver mais</Text>
        </TouchableOpacity>
      </View>

      {/* Card principal */}
      <View style={styles.kpiCard}>
        <Text style={styles.kpiLabel}>Valor total</Text>
        <Text style={styles.kpiValue}>R$ 0,00</Text>
        <Text style={styles.kpiPercent}>0%</Text>
      </View>

      {/* Linha dupla */}
      <View style={styles.kpiRow}>
        <View style={styles.kpiCardSmall}>
          <Text style={styles.kpiLabel}>Vendas concluídas</Text>
          <Text style={styles.kpiValue}>0</Text>
          <Text style={styles.kpiPercent}>0%</Text>
        </View>
        <View style={styles.kpiCardSmall}>
          <Text style={styles.kpiLabel}>Ticket médio</Text>
          <Text style={styles.kpiValue}>R$ 0,00</Text>
          <Text style={styles.kpiPercent}>0%</Text>
        </View>
      </View>

      {/* Status da loja (mantido) */}
      <View style={styles.statusCard}>
        <LinearGradient colors={["#1F2937", "#111827"]} style={styles.statusInner}>
          <View style={styles.statusRow}>
            <View style={styles.statusDot} />
            <Text style={styles.statusLabel}>Loja Online</Text>
          </View>

          <Text style={styles.statusDesc}>Sua loja está visível e aceitando pedidos</Text>

          <TouchableOpacity style={styles.manageBtn} activeOpacity={0.8}>
            <Text style={styles.manageText}>Gerenciar Loja</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginTop: 10,
    paddingTop: 6,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111",
  },
  sectionSub: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "600",
  },
  seeMore: {
    marginLeft: "auto",
    fontSize: 14,
    color: "#2563EB",
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "rgba(37,99,235,0.08)",
  },
  kpiCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    marginBottom: 12,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 12,
  },
  kpiCardSmall: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  kpiLabel: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 6,
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },
  kpiPercent: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 2,
  },
  statusCard: {
    marginTop: 20,
    width: "100%",
  },
  statusInner: {
    borderRadius: 22,
    paddingVertical: 28,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    overflow: "hidden",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#10B981",
    marginRight: 8,
  },
  statusLabel: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFF",
  },
  statusDesc: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    marginTop: 6,
    marginBottom: 20,
  },
  manageBtn: {
    backgroundColor: "#FFF",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  manageText: {
    color: "#E50914",
    fontSize: 15,
    fontWeight: "800",
  },
});
