import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Switch,
  Modal,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { CatalogContext } from "../../../context/CatalogContext";

export default function ProductItemSmall({ product, onEdit }) {
  const router = useRouter();

  const { toggleProductStatus, deleteProduct } = useContext(CatalogContext);

  const [active, setActive] = useState(product.active ?? true);
  const [showMenu, setShowMenu] = useState(false);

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

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => {
        onEdit?.(product.id);
      }}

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

      {/* INFORMAÇÕES */}
      <View style={styles.info}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>R$ {Number(product.price).toFixed(2)}</Text>

        <Text style={styles.addons}>Abrir complementos →</Text>
      </View>

      {/* AÇÕES */}
      <View style={styles.actionsRow}>
        <TouchableOpacity activeOpacity={1}>
          <Switch
            value={active}
            onValueChange={() => {
              const newState = !active;
              setActive(newState);
              toggleProductStatus(product.id, newState);
            }}
            trackColor={{ false: "#d1d1d1", true: "#8ec5ff" }}
            thumbColor={active ? "#007AFF" : "#f4f3f4"}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.moreButton}
          activeOpacity={0.6}
          onPress={() => setShowMenu(true)}
        >
          <Feather name="more-vertical" size={22} color="#444" />
        </TouchableOpacity>
      </View>

      {/* MENU POPUP */}
      <Modal transparent visible={showMenu} animationType="fade">
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuBox}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                onEdit?.(product);
              }}
            >
              <Feather name="edit-3" size={18} color="#111" />
              <Text style={styles.menuText}>Editar produto</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                deleteProduct(product.id);
              }}
            >
              <Feather name="trash-2" size={18} color="#d00" />
              <Text style={[styles.menuText, { color: "#d00" }]}>
                Excluir produto
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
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

  addons: {
    fontSize: 13,
    color: "#444",
    marginTop: 4,
  },

  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingRight: 2,
  },

  moreButton: {
    padding: 4,
  },

  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "center",
    paddingHorizontal: 50,
  },

  menuBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 6,

    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
  },

  menuText: {
    fontSize: 15,
    color: "#111",
    marginLeft: 8,
  },

  menuDivider: {
    height: 1,
    width: "96%",
    alignSelf: "center",
    backgroundColor: "#ececec",
  },
});
