import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Switch,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

// Base para montar URLs das imagens
const API = process.env.EXPO_PUBLIC_API_URL || "http://192.168.0.102:3333/api";
const API_BASE = API.replace(/\/api$/, "");

function resolveAddonImage(image?: string | null) {
  if (!image) return "https://via.placeholder.com/80";
  if (image.startsWith("http")) return image;

  const clean = image.replace(/^\/+/, "");

  // Se jÇ­ vier com uploads/..., só prefixa o host
  if (clean.startsWith("uploads/")) {
    return `${API_BASE}/${clean}`;
  }

  // Caso venha apenas o filename (padrÇœo do backend), monta o caminho de addons
  return `${API_BASE}/uploads/addons/${clean}`;
}

export default function AddonItem({ item }) {
  const [active, setActive] = useState(item?.active ?? true);
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => {
        // NAVEGAR PARA TELA DE EDIÇÃO NO FUTURO
        router.push(`/catalog/addon/${item.id}`);
      }}
    >

      {/* FOTO DO COMPLEMENTO */}
      <Image
        source={{
          uri: resolveAddonImage(item?.image),
        }}
        style={styles.image}
      />

      {/* INFORMAÇÕES */}
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>
  R$ {Number(item?.price || 0).toFixed(2)}
</Text>

      </View>

      {/* SWITCH + MENU */}
      <View style={styles.actions}>

        {/* SWITCH */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          <Switch
            value={active}
            onValueChange={setActive}
            trackColor={{ false: "#d1d1d1", true: "#8ec5ff" }}
            thumbColor={active ? "#007AFF" : "#f4f3f4"}
          />
        </TouchableOpacity>

        {/* 3 PONTINHOS */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={(e) => {
            e.stopPropagation();
            console.log("Menu do complemento:", item.name);
          }}
        >
          <Feather name="more-vertical" size={22} color="#333" />
        </TouchableOpacity>

      </View>

    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",

    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },

  image: {
    width: 55,
    height: 55,
    borderRadius: 10,
    marginRight: 12,
    backgroundColor: "#f2f2f2",
  },

  info: {
    flex: 1,
    justifyContent: "center",
  },

  name: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },

  price: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },

  /* ===== SWITCH + MENU FINALIZADO ===== */
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 6,
  },

  menuButton: {
    padding: 4,
  },
});
