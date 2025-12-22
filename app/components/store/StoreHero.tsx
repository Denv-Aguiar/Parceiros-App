import React, { useState } from "react";
import { View, Text, StyleSheet, Switch } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

type StoreHeroProps = {
  store: any;
  onToggle: (value: boolean) => Promise<void>;
};

export default function StoreHero({ store, onToggle }: StoreHeroProps) {
  const [loading, setLoading] = useState(false);
  const isOnline = store?.is_online ?? true;

  const initial = (store?.nome_fantasia || "?").charAt(0).toUpperCase();
  const sinceYear = store?.since_year || 2024;

  const toggleStatus = async () => {
    if (loading) return;
    setLoading(true);
    await onToggle(!isOnline);
    setLoading(false);
  };

  return (
    <LinearGradient colors={["#E30613", "#b10710"]} style={styles.hero}>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.storeName} numberOfLines={1}>
            {store?.nome_fantasia || "Minha Loja"}
          </Text>
          <Text style={styles.sub}>Parceiro desde {sinceYear}</Text>
          <Text style={styles.sub}>
            {store?.cidade || ""} {store?.estado ? `• ${store.estado}` : ""}
          </Text>
        </View>

        <View style={styles.statusBox}>
          <Text style={[styles.statusText, { color: isOnline ? "#16a34a" : "#b91c1c" }]}>
            {isOnline ? "Loja aberta" : "Loja fechada"}
          </Text>
          <Switch
            value={isOnline}
            onValueChange={toggleStatus}
            thumbColor={isOnline ? "#fff" : "#f4f3f4"}
            trackColor={{ false: "#d1d5db", true: "#fca5a5" }}
          />
          {loading && <Text style={styles.loadingText}>Atualizando...</Text>}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 22,
    padding: 18,
    marginTop: 12,
    shadowColor: "#E30613",
    shadowOpacity: 0.28,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  avatarText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
  },
  storeName: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  sub: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 13,
    marginTop: 2,
  },
  statusBox: {
    alignItems: "flex-end",
  },
  statusText: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4,
  },
  loadingText: {
    color: "#fef2f2",
    fontSize: 12,
    marginTop: 4,
  },
});
