import React, { useContext, useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Switch, Modal, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";

import CreateAddonGroupModal from "../../../components/catalog/addons/CreateAddonGroupModal";
import { CatalogContext } from "../../../context/CatalogContext";

interface Props {
  formData: any;
  setFormData: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Step3Addons({
  formData,
  setFormData,
  onNext,
  onBack,
}: Props) {
  const { addonGroups, loadAddonGroups, createAddonGroup } = useContext(CatalogContext);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  useEffect(() => {
    loadAddonGroups();
  }, []);

  function updateSelected(groupId: number) {
    let selected = formData.addonGroups || [];

    if (selected.includes(groupId)) {
      selected = selected.filter((id) => id !== groupId);
    } else {
      selected.push(groupId);
    }

    setFormData({ ...formData, addonGroups: selected });
  }

  async function handleCreateGroup(data) {
    try {
      const created = await createAddonGroup({
        name: data.name,
        required: data.required,
        min: data.required ? 1 : 0,
        max: 1,
      });

      if (created?.id) {
        setFormData((prev) => ({
          ...prev,
          addonGroups: [...(prev.addonGroups || []), created.id],
        }));
      }
      setShowCreateGroup(false);
    } catch (err) {
      console.log("Erro ao criar grupo:", err);
    }
  }

  return (
    <View style={styles.container}>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Complementos</Text>
        <Text style={styles.subtitle}>
          Escolha quais grupos de complementos este produto vai oferecer.
        </Text>

        <TouchableOpacity
          style={styles.buttonCreate}
          onPress={() => setShowCreateGroup(true)}
        >
          <Feather name="plus" size={18} color="#fff" />
          <Text style={styles.buttonCreateText}>Criar novo grupo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.buttonSort}>
          <Feather name="menu" size={18} color="#111" />
          <Text style={styles.buttonSortText}>Reordenar grupos</Text>
        </TouchableOpacity>

        <View style={{ marginTop: 20 }}>
          {addonGroups.length === 0 && (
            <Text style={styles.emptyText}>Nenhum grupo criado ainda.</Text>
          )}
          {addonGroups.map((group) => {
            const isActive =
              formData.addonGroups &&
              formData.addonGroups.includes(group.id);

            return (
              <View key={group.id} style={styles.groupItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Text style={styles.groupDesc}>
                    {group.min || 0}-{group.max || "∞"} opções
                  </Text>
                </View>

                <Switch
                  value={isActive}
                  onValueChange={() => updateSelected(group.id)}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.nextBtn} onPress={onNext}>
          <Text style={styles.nextText}>Continuar</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showCreateGroup} transparent animationType="fade">
        <CreateAddonGroupModal
          visible={showCreateGroup}
          onClose={() => setShowCreateGroup(false)}
          onCreate={handleCreateGroup}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingBottom: 80,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
  },
  subtitle: {
    color: "#666",
    marginTop: 6,
    fontSize: 14,
  },
  buttonCreate: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 20,
  },
  buttonCreateText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 8,
  },
  buttonSort: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#f3f3f3",
    borderRadius: 10,
    marginTop: 10,
  },
  buttonSortText: {
    fontWeight: "600",
    marginLeft: 8,
  },
  groupItem: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
    paddingVertical: 14,
  },
  groupName: {
    fontSize: 17,
    fontWeight: "600",
  },
  groupDesc: {
    color: "#777",
    fontSize: 13,
    marginTop: 2,
  },
  emptyText: {
    marginTop: 20,
    color: "#777",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: 18,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  backBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#eee",
    marginRight: 10,
    alignItems: "center",
  },
  nextBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#111",
    alignItems: "center",
  },
  backText: { fontSize: 16, fontWeight: "600" },
  nextText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});
