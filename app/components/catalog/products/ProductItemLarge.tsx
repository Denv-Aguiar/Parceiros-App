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

export default function ProductItemLarge({ product, onPress }) {
  const [active, setActive] = useState(product?.active ?? true);

  const apiBase =
    (process.env.EXPO_PUBLIC_API_URL || "http://192.168.0.102:3333/api").replace(
      /\/api$/,
      ""
    );

  const rawImage = product?.image || product?.image_url || "";
  const imageUri =
    rawImage && rawImage.startsWith("/uploads")
      ? `${apiBase}${rawImage}`
      : rawImage || null;

  // ============================
  // ATIVAR / DESATIVAR PRODUTO
  // ============================
  async function toggleActive(value: boolean) {
    setActive(value);

    try {
      await fetch(`${apiBase}/api/products/${product.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ active: value }),
      });
    } catch (err) {
      console.log("Erro ao alterar ativo:", err);
    }
  }

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={onPress}
    >
      {/* IMAGEM */}
      <Image
        source={
          imageUri
            ? { uri: imageUri }
            : require("../../../../assets/dummy/donut-bg.png")
        }
        style={styles.image}
      />

      {/* INFO */}
      <View style={styles.info}>
        <Text style={styles.name}>{product.name}</Text>

        <Text style={styles.price}>R$ {product.price.toFixed(2)}</Text>

        {product?.description ? (
          <Text numberOfLines={2} style={styles.description}>
            {product.description}
          </Text>
        ) : (
          <Text style={styles.descriptionMuted}>Sem descrição cadastrada</Text>
        )}
      </View>

      {/* AÇÕES */}
      <View style={styles.actions}>
        {/* Switch */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
        >
          <Switch
            value={active}
            onValueChange={toggleActive}
            trackColor={{ false: "#d1d1d1", true: "#8ec5ff" }}
            thumbColor={active ? "#007AFF" : "#f4f3f4"}
          />
        </TouchableOpacity>

        {/* Menu */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={(e) => {
            e.stopPropagation();
            console.log("menu:", product.name);
          }}
        >
          <Feather name="more-vertical" size={22} color="#333" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

// =========================
// ESTILOS
// =========================
const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    marginBottom: 14,
    alignItems: "center",

    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  image: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: "#f0f0f0",
  },

  info: {
    flex: 1,
    justifyContent: "center",
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },

  price: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },

  description: {
    marginTop: 4,
    fontSize: 13,
    color: "#444",
  },

  descriptionMuted: {
    marginTop: 4,
    fontSize: 13,
    color: "#aaa",
  },

  actions: {
    justifyContent: "space-between",
    alignItems: "center",
    height: 70,
    paddingLeft: 8,
  },

  menuButton: {
    padding: 4,
  },
});
