import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

interface BottomTabProps {
  active?: string;
  onChange?: (tab: string) => void;
}

export default function BottomTab({
  active = "home",
  onChange = () => {},
}: BottomTabProps) {
  return (
    <View style={styles.container}>
      
      {/* HOME */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onChange("home")}
      >
        <View
          style={[
            styles.activeBubble,
            active === "home" && styles.activeBubbleVisible,
          ]}
        />

        <Feather
          name="home"
          size={22}
          color={active === "home" ? "#E50914" : "#8A8A8A"}
        />

        <Text
          style={[
            styles.label,
            active === "home" && styles.labelActive,
          ]}
        >
          Home
        </Text>
      </TouchableOpacity>

      {/* PEDIDOS */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onChange("pedidos")}
      >
        <View
          style={[
            styles.activeBubble,
            active === "pedidos" && styles.activeBubbleVisible,
          ]}
        />

        <Feather
          name="shopping-bag"
          size={22}
          color={active === "pedidos" ? "#E50914" : "#8A8A8A"}
        />

        <Text
          style={[
            styles.label,
            active === "pedidos" && styles.labelActive,
          ]}
        >
          Pedidos
        </Text>
      </TouchableOpacity>

      {/* CATÁLOGO */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onChange("catalogo")}
      >
        <View
          style={[
            styles.activeBubble,
            active === "catalogo" && styles.activeBubbleVisible,
          ]}
        />

        <Feather
          name="list"
          size={22}
          color={active === "catalogo" ? "#E50914" : "#8A8A8A"}
        />

        <Text
          style={[
            styles.label,
            active === "catalogo" && styles.labelActive,
          ]}
        >
          Catálogo
        </Text>
      </TouchableOpacity>

      {/* PERFIL */}
      <TouchableOpacity
        style={styles.tabItem}
        onPress={() => onChange("perfil")}
      >
        <View
          style={[
            styles.activeBubble,
            active === "perfil" && styles.activeBubbleVisible,
          ]}
        />

        <Feather
          name="user"
          size={22}
          color={active === "perfil" ? "#E50914" : "#8A8A8A"}
        />

        <Text
          style={[
            styles.label,
            active === "perfil" && styles.labelActive,
          ]}
        >
          Perfil
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  /* Container premium */
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",

    backgroundColor: "#FFFFFFEE",
    paddingVertical: 12,
    paddingBottom: 10,

    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,

    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -3 },

    elevation: 16,
  },

  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    width: 72,
    height: 52,
    position: "relative",
  },

  /* Destaque atrás do ícone — AGORA CORRIGIDO */
  activeBubble: {
    position: "absolute",
    top: 4,               // NÃO SOBE MAIS PRA CIMA
    width: 35,
    height: 29,
    backgroundColor: "#E5091444",
    borderRadius: 10,
    opacity: 0,
    zIndex: -1,            // FICA SEMPRE ATRÁS
  },

  activeBubbleVisible: {
    opacity: 1,
  },

  label: {
    marginTop: 2,
    fontSize: 11,
    color: "#8A8A8A",
    fontWeight: "600",
  },

  labelActive: {
    color: "#E50914",
    fontWeight: "700",
  },
});
