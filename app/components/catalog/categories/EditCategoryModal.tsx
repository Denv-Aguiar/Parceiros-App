// EditCategoryModal.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { API_URL } from "../../../config/api";

export default function EditCategoryModal({
  visible,
  onClose,
  category,
  loadCategories, // vindo do CatalogContext
}) {
  const API = API_URL;

  const [name, setName] = useState("");
  const [order, setOrder] = useState("");
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);

  // -------------------------------------------------------
  // PRÉ-CARREGAR OS DADOS DA CATEGORIA AO ABRIR O MODAL
  // -------------------------------------------------------
  useEffect(() => {
    if (visible && category) {
      setName(category.name || "");
      setOrder(String(category.order || ""));
      setActive(category.active);
    }
  }, [visible, category]);

  // -------------------------------------------------------
  // SALVAR ALTERAÇÕES
  // -------------------------------------------------------
  async function handleSave() {
    if (!name.trim()) return;

    try {
      setLoading(true);

      const response = await fetch(`${API}/categories/${category.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          order: order ? Number(order) : 0,
          active,
        }),
      });

      if (!response.ok) {
        console.log("Erro ao atualizar categoria:", await response.text());
        return;
      }

      await loadCategories(); // recarrega lista

      onClose(); // fecha modal

    } catch (err) {
      console.log("Erro no update:", err);
    } finally {
      setLoading(false);
    }
  }

  if (!category) return null;

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.modalBox}>

          {/* HEADER */}
          <View style={styles.header}>
            <Text style={styles.title}>Editar Categoria</Text>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={26} color="#333" />
            </TouchableOpacity>
          </View>

          {/* FORM */}
          <View style={{ marginTop: 10 }}>
            <Text style={styles.label}>Nome</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome da categoria"
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Ordem</Text>
            <TextInput
              style={styles.input}
              placeholder="1, 2, 3..."
              placeholderTextColor="#999"
              value={order}
              onChangeText={setOrder}
              keyboardType="numeric"
            />

            <Text style={[styles.label, { marginTop: 18 }]}>
              Categoria ativa?
            </Text>
            <TouchableOpacity
              onPress={() => setActive(!active)}
              style={styles.toggleBox}
            >
              <Feather
                name={active ? "toggle-right" : "toggle-left"}
                size={40}
                color={active ? "#007AFF" : "#aaa"}
              />
              <Text style={styles.toggleText}>
                {active ? "Ativa" : "Desativada"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveText}>Salvar</Text>
              )}
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  modalBox: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,

    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  closeBtn: {
    padding: 4,
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
  },

  label: {
    fontSize: 14,
    color: "#555",
    marginTop: 14,
  },

  input: {
    backgroundColor: "#F7F7F7",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111",
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#DDD",
  },

  toggleBox: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  toggleText: {
    marginLeft: 10,
    fontSize: 16,
    color: "#111",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 22,
  },

  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 10,
  },

  cancelText: {
    fontSize: 15,
    color: "#666",
  },

  saveBtn: {
    backgroundColor: "#E30613",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },

  saveText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});
