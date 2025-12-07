import React, { useContext, useEffect, useState } from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, Text } from "react-native";
import { Feather } from "@expo/vector-icons";

import AddonGroup from "../../catalog/addons/AddonGroup";
import CreateAddonGroupModal from "../../catalog/addons/CreateAddonGroupModal";
import { CatalogContext } from "../../../context/CatalogContext";

export default function AddonsTab() {
  const { addonGroups, loadAddonGroups, createAddonGroup } = useContext(CatalogContext);

  const [showGroupModal, setShowGroupModal] = useState(false);

  useEffect(() => {
    loadAddonGroups();
  }, []);

  async function handleCreateGroup(data) {
    try {
      await createAddonGroup({
        name: data.name,
        required: data.required,
        min: 0,
        max: 1,
      });
      setShowGroupModal(false);
    } catch (err) {
      console.log("Erro ao criar grupo:", err);
    }
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={addonGroups}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
        renderItem={({ item }) => <AddonGroup group={item} />}
        ListEmptyComponent={() => (
          <Text style={styles.emptyText}>Nenhum grupo criado ainda.</Text>
        )}
      />

      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => setShowGroupModal(true)}
      >
        <Feather name="plus" size={28} color="#fff" />
      </TouchableOpacity>

      <CreateAddonGroupModal
        visible={showGroupModal}
        onClose={() => setShowGroupModal(false)}
        onCreate={handleCreateGroup}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyText: {
    textAlign: "center",
    color: "#777",
    marginTop: 20,
  },
  floatingButton: {
    position: "absolute",
    bottom: 30,
    right: 20,
    backgroundColor: "#E30613",
    width: 60,
    height: 60,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },
});
