import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (payload: any) => Promise<any>;
  groupId: number;
  groupName?: string;
};

export default function CreateAddonItemModal({
  visible,
  onClose,
  onSave,
  groupId,
  groupName = "Complementos",
}: Props) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<any>(null);

  // ==============================
  // SALVAR COMPLEMENTO
  // ==============================
  async function handleSave() {
    if (!name.trim()) return;

    const payload = {
      group_id: groupId,
      name,
      price,
      selectedFile,  // <-- Nome correto e compatível com o CatalogContext
      active: true,
    };

    await onSave(payload);

    setName("");
    setPrice("");
    setImage("");
    setSelectedFile(null);

    onClose();
  }

  // ==============================
  // ESCOLHER FOTO (WEB + MOBILE)
  // ==============================
  async function handlePickImage() {
    // ============================
    // WEB
    // ============================
    if (Platform.OS === "web") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";

      input.onchange = (event: any) => {
        const file = event.target.files[0];

        if (file) {
          // preview correto
          const preview = URL.createObjectURL(file);
          setImage(preview);

          // arquivo real
          setSelectedFile(file);
        }
      };

      input.click();
      return;
    }

    // ============================
    // MOBILE (EXPO)
    // ============================
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];

      // preview
      setImage(asset.uri);

      // aqui EXPO NÃO GARANTE fileName/type → por isso vou normalizar
      const safeName = asset.fileName || `addon_${Date.now()}.jpg`;
      const safeType = asset.mimeType || "image/jpeg";

      setSelectedFile({
        uri: asset.uri,
        name: safeName,
        type: safeType,
      });
    }
  }

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          <ScrollView showsVerticalScrollIndicator={false}>
            
            {/* HEADER */}
            <View style={styles.header}>
              <Text style={styles.title}>Novo complemento</Text>
              <TouchableOpacity onPress={onClose}>
                <Feather name="x" size={22} color="#444" />
              </TouchableOpacity>
            </View>

            {/* GRUPO */}
            <Text style={styles.groupLabel}>Grupo selecionado</Text>
            <View style={styles.groupBox}>
              <Feather name="layers" size={18} color="#333" />
              <Text style={styles.groupText}>{groupName}</Text>
            </View>

            {/* FOTO */}
            <View style={styles.photoBox}>
              <Image
                source={{
                  uri: image || "https://via.placeholder.com/120?text=Foto",
                }}
                style={styles.photo}
              />

              <TouchableOpacity
                style={styles.changePhotoButton}
                onPress={handlePickImage}
              >
                <Feather name="camera" size={18} color="#fff" />
                <Text style={styles.changePhotoText}>Alterar foto</Text>
              </TouchableOpacity>
            </View>

            {/* INPUT NOME */}
            <Text style={styles.label}>Nome</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Bacon, Queijo Cheddar..."
              placeholderTextColor="#999"
              value={name}
              onChangeText={setName}
            />

            {/* INPUT PREÇO */}
            <Text style={styles.label}>Preço</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 4.50"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
              value={price}
              onChangeText={setPrice}
            />

            {/* BOTÃO SALVAR */}
            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveText}>Salvar complemento</Text>
            </TouchableOpacity>

          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalBox: {
    width: "100%",
    maxHeight: "85%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },
  groupLabel: {
    fontSize: 14,
    color: "#666",
    marginTop: 6,
  },
  groupBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#F3F3F3",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    marginBottom: 20,
    marginTop: 4,
  },
  groupText: {
    marginLeft: 6,
    fontSize: 15,
    color: "#333",
    fontWeight: "500",
  },
  photoBox: {
    alignItems: "center",
    marginBottom: 20,
  },
  photo: {
    width: 110,
    height: 110,
    borderRadius: 14,
    backgroundColor: "#eee",
    marginBottom: 8,
  },
  changePhotoButton: {
    flexDirection: "row",
    backgroundColor: "#E30613",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: "center",
  },
  changePhotoText: {
    marginLeft: 6,
    color: "#fff",
    fontSize: 13,
  },
  label: {
    fontSize: 14,
    color: "#444",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#F7F7F7",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111",
    borderWidth: 1,
    borderColor: "#EAEAEA",
    marginBottom: 18,
  },
  saveButton: {
    backgroundColor: "#E30613",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 6,
    marginBottom: 30,
  },
  saveText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
