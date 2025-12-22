import React, { useState } from "react";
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

export default function CreateCategoryModal({
  visible,
  onClose,
  storeId,
  loadCategories, // opcional
  onCreate, // opcional: usar função do contexto
}) {
  const API = API_URL;

  const [name, setName] = useState("");
  const [order, setOrder] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!name.trim()) return;

    try {
      setLoading(true);

      if (onCreate) {
        await onCreate({
          name,
          order: order ? Number(order) : 0,
          store_id: storeId,
        });
      } else {
        const response = await fetch(`${API}/categories`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            store_id: storeId,
            name,
            order: order ? Number(order) : 0,
          }),
        });

        if (!response.ok) {
          console.log("Erro ao criar categoria:", await response.text());
          return;
        }
      }

      // Recarregar categorias
      if (loadCategories) {
        await loadCategories();
      }

      // Reset
      setName("");
      setOrder("");

      // Fechar modal
      onClose();

    } catch (err) {
      console.log("Erro no fetch:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.modalBox}>

          <View style={styles.header}>
            <Text style={styles.title}>Criar Categoria</Text>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={26} color="#333" />
            </TouchableOpacity>
          </View>

          {/* FORM */}
          <View style={{ marginTop: 10 }}>
            <Text style={styles.label}>Nome da categoria</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Pizzas, Lanches..."
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Ordem (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 1, 2, 3..."
              placeholderTextColor="#999"
              value={order}
              onChangeText={setOrder}
              keyboardType="numeric"
            />
          </View>

          {/* BOTÕES */}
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
