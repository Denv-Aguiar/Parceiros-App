import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Switch,
} from "react-native";
import { Feather } from "@expo/vector-icons";

type Props = {
  visible: boolean;
  onClose: () => void;
  onCreate: (payload: {
    store_id: number;
    name: string;
    required: boolean;
    min?: number | null;
    max?: number | null;
    active?: boolean;
  }) => Promise<any>;
  storeId: number;
};

export default function CreateAddonGroupModal({
  visible,
  onClose,
  onCreate,
  storeId,
}: Props) {
  const [name, setName] = useState("");
  const [required, setRequired] = useState(false);

  async function handleSave() {
    if (!name.trim()) return;

    const created = await onCreate({
      store_id: storeId,
      name,
      required,
      min: null,
      max: null,
      active: true,
    });

    setName("");
    setRequired(false);
    onClose();
    return created;
  }

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.backdrop}>

        {/* CAIXA CENTRAL */}
        <View style={styles.modalBox}>

          {/* HEADER */}
          <View style={styles.header}>
            <Text style={styles.title}>Novo grupo de complementos</Text>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={26} color="#333" />
            </TouchableOpacity>
          </View>

          {/* FORM */}
          <View style={styles.content}>

            <Text style={styles.label}>Nome do grupo</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Adicionais, Molhos..."
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
            />

            {/* SWITCH - OBRIGATORIO? */}
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Obrigatório selecionar ao menos 1?</Text>

              <Switch
                value={required}
                onValueChange={setRequired}
                trackColor={{ false: "#d1d1d1", true: "#ff8d8d" }}
                thumbColor={required ? "#E30613" : "#f4f3f4"}
              />
            </View>

            {/* TEXTO INFORMATIVO */}
            <Text style={styles.infoText}>
              Este grupo não possui limite máximo de seleção. O cliente poderá escolher livremente.
            </Text>
          </View>

          {/* FOOTER BUTTONS */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveText}>Salvar</Text>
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

  title: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111",
  },

  closeBtn: {
    padding: 4,
  },

  content: {
    marginTop: 12,
  },

  label: {
    fontSize: 14,
    color: "#555",
    marginTop: 12,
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

  switchRow: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  switchText: {
    fontSize: 15,
    color: "#333",
    flex: 1,
    paddingRight: 12,
  },

  infoText: {
    marginTop: 12,
    fontSize: 12.5,
    color: "#777",
    lineHeight: 18,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 20,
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
