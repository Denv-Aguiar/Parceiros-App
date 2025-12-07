import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

interface QuickActionItem {
  label: string;
  icon: any;
  route?: string;
  color?: string;
}

export default function QuickActions() {
  const actions: QuickActionItem[] = [
    { label: "Catálogo", icon: "list", route: "/(main)/catalog", color: "#2563EB" },
    { label: "Pedidos", icon: "shopping-bag", route: "/(main)/orders", color: "#E50914" },
    { label: "Financeiro", icon: "dollar-sign", route: "/(main)/finance", color: "#059669" },
    { label: "Perfil", icon: "user", route: "/(main)/profile", color: "#7C3AED" },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ações Rápidas</Text>

      <View style={styles.grid}>
        {actions.map((item, index) => (
          <QuickActionCard
            key={index}
            label={item.label}
            icon={item.icon}
            route={item.route}
            color={item.color}
          />
        ))}
      </View>
    </View>
  );
}

/* CARD INDIVIDUAL */
function QuickActionCard({ label, icon, route, color }: QuickActionItem) {
  const router = useRouter();
  const scale = new Animated.Value(1);

  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.94, useNativeDriver: true }).start();

  const pressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      tension: 40,
      useNativeDriver: true,
    }).start();

    if (route) router.push(route);
  };

  return (
    <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={styles.cardInner}
      >
        {/* Ícone mais elegante */}
        <View style={[styles.iconCircle, { backgroundColor: color }]}>
          <Feather name={icon} size={24} color="#FFF" />
        </View>

        <Text style={styles.label}>{label}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

/* ESTILOS */
const styles = StyleSheet.create({
  container: {
    marginTop: 28,
    width: "100%",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 18,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  /* CARD PREMIUM, SEM LINHA CINZA */
  card: {
    width: "48%",
    borderRadius: 18,
    backgroundColor: "#FFF",
    marginBottom: 16,

    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
      },
      android: {
        elevation: 0, // <- evita linha cinza
      },
    }),
  },

  cardInner: {
    paddingVertical: 26,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Ícone redondo premium */
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,

    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginTop: 4,
  },
});
