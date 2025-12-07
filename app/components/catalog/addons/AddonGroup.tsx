import React, { useContext, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

import AddonItem from "./AddonItem";
import CreateAddonItemModal from "./CreateAddonItemModal";
import { CatalogContext } from "../../../context/CatalogContext";

type Props = {
  group: any;
};

export default function AddonGroup({ group }: Props) {
  const { createAddonItem } = useContext(CatalogContext);
  const [active, setActive] = useState(group.active ?? true);
  const [items, setItems] = useState(group.items || []);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    setItems(group.items || []);
  }, [group]);

  async function handleSaveAddon(newItem) {
    try {
      // Repassa todos os dados (incluindo arquivo) e garante o group_id correto
      const created = await createAddonItem({
        ...newItem,
        group_id: group.id,
      });
      setItems((prev) => [...prev, created]);
    } catch (err) {
      console.log("Erro ao criar item:", err);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.groupName}>{group.name}</Text>
          <Text style={styles.ruleText}>
            {`${group.min || 0}-${group.max || "∞"} opções`}
          </Text>
        </View>

        <TouchableOpacity activeOpacity={1} onPress={() => setActive(!active)}>
          <Feather
            name={active ? "toggle-right" : "toggle-left"}
            size={32}
            color={active ? "#007AFF" : "#aaa"}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuButton}>
          <Feather name="more-vertical" size={22} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      <View style={{ marginTop: 8 }}>
        <TouchableOpacity
          style={styles.addItemButton}
          onPress={() => setModalVisible(true)}
        >
          <Feather name="plus" size={18} color="#E30613" />
          <Text style={styles.addItemText}>Adicionar complemento</Text>
        </TouchableOpacity>

        {items.map((item) => (
          <AddonItem key={item.id} item={item} />
        ))}
      </View>

      <CreateAddonItemModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveAddon}
        groupId={group.id}
        groupName={group.name}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  headerRow: {
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  groupName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111",
  },
  ruleText: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  menuButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E5E5",
    width: "100%",
  },
  addItemButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 4,
    marginBottom: 6,
  },
  addItemText: {
    marginLeft: 6,
    fontSize: 15,
    color: "#E30613",
    fontWeight: "600",
  },
});
