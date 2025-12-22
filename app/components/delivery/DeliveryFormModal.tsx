import React, { useState, useRef } from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Platform, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import type { Delivery } from "./DeliveryCard";
type Photo = { uri: string; name: string; type: string; file?: any };

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (data: FormData) => Promise<void>;
  initial?: Partial<Delivery>;
};

type Mode = "Moto" | "Bike" | "A pé";

export default function DeliveryFormModal({ visible, onClose, onSave, initial }: Props) {
  const [name, setName] = useState(initial?.name || "");
  const [phone, setPhone] = useState("");
  const [document, setDocument] = useState("");
  const [mode, setMode] = useState<Mode>(initial?.mode || "Moto");
  const [fee, setFee] = useState("");
  const [status, setStatus] = useState<Delivery["status"]>(initial?.status || "inactive");
  const [photo, setPhoto] = useState<Photo | null>(null);
  const inputFileRef = useRef<HTMLInputElement | null>(null);

  const modes: Mode[] = ["Moto", "Bike", "A pé"];

  const openPicker = async () => {
    if (Platform.OS === "web") {
      inputFileRef.current?.click();
      return;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (!asset?.uri) return;
    const nameFromUri = asset.uri.split("/").pop() || "photo.jpg";
    setPhoto({ uri: asset.uri, name: nameFromUri, type: asset.mimeType || "image/jpeg" });
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setPhoto({ uri: preview, name: file.name, type: file.type || "image/jpeg", file });
  };

  const handleSave = async () => {
    const form = new FormData();
    form.append("name", name);
    form.append("phone", phone);
    form.append("document", document);
    form.append("mode", mode);
    form.append("fee", fee);
    form.append("status", status);
    if (photo) {
      if (photo.file) {
        form.append("photo", photo.file);
      } else {
        form.append("photo", {
          uri: photo.uri,
          name: photo.name,
          type: photo.type,
        } as any);
      }
    }
    await onSave(form);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <SafeAreaView style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>{initial?.id ? "Editar entregador" : "Novo entregador"}</Text>
            <TouchableOpacity onPress={onClose}>
              <Feather name="x" size={20} color="#111" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Nome</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nome completo" />

            <Text style={styles.label}>Telefone</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="(00) 00000-0000" keyboardType="phone-pad" />

            <Text style={styles.label}>Documento (CPF/CNH)</Text>
            <TextInput style={styles.input} value={document} onChangeText={setDocument} placeholder="Digite o documento" />

            <Text style={styles.label}>Foto</Text>
            <View style={styles.photoRow}>
              {photo?.uri ? <Image source={{ uri: photo.uri }} style={styles.photo} /> : <View style={styles.photoPlaceholder} />}
              <TouchableOpacity style={styles.photoBtn} onPress={openPicker}>
                <Feather name="camera" size={16} color="#fff" />
                <Text style={styles.photoBtnText}>Selecionar</Text>
              </TouchableOpacity>
              {Platform.OS === "web" && <input ref={inputFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onFileChange} />}
            </View>

            <Text style={styles.label}>Tipo de entrega</Text>
            <View style={styles.pillsRow}>
              {modes.map((m) => {
                const active = mode === m;
                return (
                  <TouchableOpacity key={m} style={[styles.pill, active && styles.pillActive]} onPress={() => setMode(m)}>
                    <Text style={[styles.pillText, active && styles.pillTextActive]}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Taxa padrão</Text>
            <TextInput style={styles.input} value={fee} onChangeText={setFee} placeholder="Ex: 8.90" keyboardType="decimal-pad" />

            <Text style={styles.label}>Status inicial</Text>
            <View style={styles.pillsRow}>
              {[
                { key: "online", label: "Online" },
                { key: "offline", label: "Offline" },
                { key: "in_route", label: "Em rota" },
                { key: "inactive", label: "Inativo" },
              ].map((opt) => {
                const active = status === opt.key;
                return (
                  <TouchableOpacity key={opt.key} style={[styles.pill, active && styles.pillActive]} onPress={() => setStatus(opt.key as any)}>
                    <Text style={[styles.pillText, active && styles.pillTextActive]}>{opt.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.btnGhost} onPress={onClose}>
              <Text style={styles.btnGhostText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnPrimary} onPress={handleSave}>
              <Text style={styles.btnPrimaryText}>Salvar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "flex-end",
  },
  modal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "92%",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  title: { fontSize: 18, fontWeight: "900", color: "#111" },
  label: {
    fontWeight: "700",
    color: "#374151",
    marginTop: 16,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111",
  },
  photoRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  photo: { width: 56, height: 56, borderRadius: 12 },
  photoPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#e60012",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  photoBtnText: { color: "#fff", fontWeight: "800" },
  pillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#f9fafb",
  },
  pillActive: { borderColor: "#e60012", backgroundColor: "#ffe9ec" },
  pillText: { fontWeight: "700", color: "#374151" },
  pillTextActive: { color: "#b10710" },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 14,
    marginBottom: 6,
  },
  btnGhost: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },
  btnGhostText: { fontWeight: "800", color: "#374151" },
  btnPrimary: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#e60012",
    alignItems: "center",
    justifyContent: "center",
  },
  btnPrimaryText: { fontWeight: "900", color: "#fff", fontSize: 16 },
});
