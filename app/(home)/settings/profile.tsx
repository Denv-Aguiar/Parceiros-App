import React, { useEffect, useMemo, useState } from "react";
import { View, ScrollView, StyleSheet, Text, TouchableOpacity, Image, TextInput, Alert, ActivityIndicator, Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";
import axios from "axios";

import HeaderSettings from "../../components/settings/HeaderSettings";
import { useAuth } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

type ProfileState = {
  photo: string | null;
  cover: string | null;
  name: string;
  category: string;
  description: string;
};

export default function ProfileSettingsScreen() {
  const { token } = useAuth();
  const [profile, setProfile] = useState<ProfileState>({
    photo: null,
    cover: null,
    name: "",
    category: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const api = useMemo(() => {
    const instance = axios.create({ baseURL: API_URL });
    instance.interceptors.request.use((config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
    return instance;
  }, [token]);

  useEffect(() => {
    const loadProfile = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const { data } = await api.get("/store/me");
        setProfile({
          photo: data.profile_image_url || data.logo_url || null,
          cover: data.cover_image_url || data.banner_url || null,
          name: data.nome_fantasia || "",
          category: data.categoria || "",
          description: data.description || data.descricao || "",
        });
      } catch (err) {
        console.log("Erro ao carregar perfil:", err);
        Alert.alert("Erro", "Nao foi possivel carregar o perfil agora.");
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [api, token]);

  const pickImage = async (field: "photo" | "cover") => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissao necessaria", "Precisamos de acesso as fotos para selecionar uma imagem.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
      aspect: field === "photo" ? [1, 1] : [16, 9],
    });
    if (!result.canceled && result.assets?.length) {
      const uri = result.assets[0].uri;
      setProfile((prev) => ({ ...prev, [field]: uri }));
    }
  };

  const shouldSendFile = (uri?: string | null) => {
    if (!uri) return false;
    return uri.startsWith("file:") || uri.startsWith("data:") || uri.startsWith("blob:");
  };

  const appendImage = async (formData: FormData, field: "profile_image" | "cover_image", uri: string) => {
    if (Platform.OS === "web") {
      const response = await fetch(uri);
      const blob = await response.blob();
      const file = new File([blob], field === "profile_image" ? "profile.jpg" : "cover.jpg", {
        type: blob.type || "image/jpeg",
      });
      formData.append(field, file as any);
    } else {
      formData.append(field, {
        uri,
        name: field === "profile_image" ? "profile.jpg" : "cover.jpg",
        type: "image/jpeg",
      } as any);
    }
  };

  const handleSave = async () => {
    if (!profile.name.trim()) {
      Alert.alert("Complete os dados", "Nome da loja e obrigatorio.");
      return;
    }
    if (!token) {
      Alert.alert("Sessao expirada", "Faca login novamente para salvar.");
      return;
    }
    console.log("Enviando perfil...", profile);
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("nome_fantasia", profile.name);
      formData.append("description", profile.description || "");

      if (shouldSendFile(profile.photo)) {
        await appendImage(formData, "profile_image", profile.photo as string);
      }
      if (shouldSendFile(profile.cover)) {
        await appendImage(formData, "cover_image", profile.cover as string);
      }

      const { data } = await api.put("/store/profile", formData);

      setProfile((prev) => ({
        ...prev,
        name: data.nome_fantasia || prev.name,
        description: data.description || prev.description,
        photo: data.profile_image_url || prev.photo,
        cover: data.cover_image_url || prev.cover,
      }));

      Alert.alert("Sucesso", "Perfil atualizado com sucesso.");
    } catch (err) {
      console.log("Erro ao salvar perfil:", err?.response?.data || err?.message || err);
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Nao foi possivel salvar as alteracoes.";
      Alert.alert("Erro", msg);
    } finally {
      setSaving(false);
    }
  };

  const renderImage = (uri: string | null, isCircle = false) => {
    if (uri) {
      return <Image source={{ uri }} style={isCircle ? styles.avatarImg : styles.coverImg} />;
    }
    return (
      <View style={[isCircle ? styles.avatarPlaceholder : styles.coverPlaceholder]}>
        <Feather name={isCircle ? "user" : "image"} size={24} color="#9CA3AF" />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Perfil da Loja" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Perfil da Loja</Text>
        <Text style={styles.description}>Atualize foto, capa e informacoes principais do seu comercio.</Text>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#EA1D2C" />
            <Text style={styles.helperText}>Carregando perfil...</Text>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Foto da Loja</Text>
                <TouchableOpacity style={styles.linkBtn} onPress={() => pickImage("photo")}>
                  <Feather name="edit-2" size={14} color="#EA1D2C" />
                  <Text style={styles.linkText}>Alterar foto</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.centerRow}>{renderImage(profile.photo, true)}</View>
            </View>

            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Capa da Loja</Text>
                <TouchableOpacity style={styles.linkBtn} onPress={() => pickImage("cover")}>
                  <Feather name="image" size={14} color="#EA1D2C" />
                  <Text style={styles.linkText}>Alterar capa</Text>
                </TouchableOpacity>
              </View>
              {renderImage(profile.cover, false)}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Nome do comercio</Text>
              <TextInput
                style={styles.input}
                placeholder="Digite o nome"
                placeholderTextColor="#9CA3AF"
                value={profile.name}
                onChangeText={(text) => setProfile((prev) => ({ ...prev, name: text }))}
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Categoria</Text>
              <View style={styles.badge}>
                <Feather name="tag" size={14} color="#EA1D2C" />
                <Text style={styles.badgeText}>{profile.category || "Nao informado"}</Text>
              </View>
              <Text style={styles.helperText}>Categoria exibida apenas para leitura.</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Descricao curta</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Ex.: Cozinha artesanal com ingredientes frescos."
                placeholderTextColor="#9CA3AF"
                value={profile.description}
                onChangeText={(text) => setProfile((prev) => ({ ...prev, description: text }))}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity style={[styles.saveBtn, saving && { opacity: 0.8 }]} activeOpacity={0.9} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveText}>Salvar alteracoes</Text>}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { paddingHorizontal: 16, paddingBottom: 40, paddingTop: 16, gap: 14 },
  pageTitle: { fontSize: 22, fontWeight: "900", color: "#0F172A", marginBottom: 4 },
  description: { fontSize: 14, fontWeight: "600", color: "#6B7280", marginBottom: 6 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EDEDED",
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  cardTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
  linkBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  linkText: { color: "#EA1D2C", fontWeight: "700" },
  centerRow: { alignItems: "center", justifyContent: "center" },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImg: { width: 90, height: 90, borderRadius: 45, backgroundColor: "#F3F4F6" },
  coverPlaceholder: {
    width: "100%",
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  coverImg: { width: "100%", height: 120, borderRadius: 12, backgroundColor: "#F3F4F6" },
  input: {
    borderWidth: 1,
    borderColor: "#EDEDED",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  textArea: { minHeight: 80 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFF5F5",
    borderWidth: 1,
    borderColor: "#EA1D2C",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  badgeText: { color: "#EA1D2C", fontWeight: "800" },
  saveBtn: {
    marginTop: 6,
    backgroundColor: "#EA1D2C",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  saveText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
  loadingBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
    alignItems: "center",
    gap: 8,
  },
  helperText: { color: "#6B7280", fontWeight: "600" },
});
