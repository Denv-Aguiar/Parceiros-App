import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, ScrollView, Platform, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function Step2Dados() {
  const router = useRouter();
  const { email } = useLocalSearchParams();

  const [nome, setNome] = useState("");
  const [celular, setCelular] = useState("");

  // 📌 Máscara simples para telefone
  const formatPhone = (value: string) => {
    let v = value.replace(/\D/g, "");

    if (v.length >= 11) {
      return `(${v.substring(0, 2)}) ${v.substring(2, 7)}-${v.substring(7, 11)}`;
    } else if (v.length >= 7) {
      return `(${v.substring(0, 2)}) ${v.substring(2, 6)}-${v.substring(6)}`;
    } else if (v.length >= 3) {
      return `(${v.substring(0, 2)}) ${v.substring(2)}`;
    } else if (v.length >= 1) {
      return `(${v}`;
    }
    return v;
  };

  const handleNext = () => {
    if (!nome.trim()) {
      Alert.alert("Atenção", "Digite seu nome completo.");
      return;
    }

    if (!celular || celular.length < 14) {
      Alert.alert("Atenção", "Digite um número de celular válido.");
      return;
    }

    // 🔥 Redirecionar para Step3 enviando dados
    router.push({
      pathname: "/register/step3-tipo-cadastro",
      params: {
        email: email,
        nome: nome,
        celular: celular,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>

      {/* HEADER EXCLUSIVO */}
      <View style={styles.headerWrapper}>

        {/* Botão X */}
        <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>

        {/* LOGO CENTRALIZADA */}
        <Image
          source={require("../../../assets/logo.png")}
          style={styles.headerLogo}
          resizeMode="contain"
        />

        {/* Espaço para alinhar */}
        <View style={{ width: 35 }} />
      </View>

      <View style={styles.divider} />

      {/* CONTEÚDO */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >

        <View style={styles.innerContent}>

          <Text style={styles.title}>Que bom te ver por aqui!</Text>

          <Text style={styles.subtitle}>
            As informações abaixo serão usadas para iniciar{"\n"}
            o cadastro do seu negócio
          </Text>

          {/* Nome */}
          <Text style={styles.label}>Nome completo*</Text>
          <TextInput
            style={styles.input}
            placeholder="Nome Sobrenome"
            placeholderTextColor="#999"
            value={nome}
            onChangeText={setNome}
          />

          {/* Celular */}
          <Text style={styles.label}>Celular*</Text>
          <TextInput
            style={styles.input}
            placeholder="(00) 00000-0000"
            placeholderTextColor="#999"
            keyboardType="phone-pad"
            value={celular}
            onChangeText={(t) => setCelular(formatPhone(t))}
            maxLength={15}
          />

          {/* Email */}
          <Text style={styles.label}>E-mail*</Text>
          <View style={styles.inputDisabledWrapper}>
            <Text style={styles.inputDisabled}>{email}</Text>
          </View>

          <Text style={styles.hint}>Para ajustar, volte para a etapa anterior</Text>

          {/* BOTÕES */}
          <View style={styles.bottomButtonsRow}>

            <TouchableOpacity
              style={styles.btnBackRow}
              onPress={() => router.back()}
            >
              <Text style={styles.btnBackText}>Voltar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnNextRow}
              onPress={handleNext}
            >
              <Text style={styles.btnNextText}>Próxima Etapa</Text>
            </TouchableOpacity>

          </View>

        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

/* ============================================================
   ========================== STYLES ===========================
   ============================================================ */

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },

  headerWrapper: {
    width: "100%",
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
  },

  closeBtn: {
    width: 35,
    height: 35,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -5,
  },

  closeIcon: {
    fontSize: 30,
    fontWeight: "900",
    color: "#000",
  },

  headerLogo: {
    width: 140,
    height: 120,
    marginTop: 12,
  },

  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "#000",
    opacity: 0.1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },

  innerContent: {
    paddingTop: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#000",
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 16,
    color: "#666",
    lineHeight: 22,
    marginBottom: 20,
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 5,
  },

  input: {
    width: "100%",
    height: 50,
    backgroundColor: "#f4f4f4",
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#e6e6e6",
  },

  inputDisabledWrapper: {
    width: "100%",
    height: 50,
    backgroundColor: "#ececec",
    borderRadius: 12,
    paddingHorizontal: 15,
    justifyContent: "center",
    marginBottom: 8,
  },

  inputDisabled: {
    fontSize: 16,
    color: "#000",
  },

  hint: {
    fontSize: 14,
    color: "#777",
    marginBottom: 15,
  },

  bottomButtonsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 25,
    marginBottom: 10,
  },

  btnBackRow: {
    flex: 1,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E30000",
  },

  btnBackText: {
    color: "#E30000",
    fontSize: 18,
    fontWeight: "700",
  },

  btnNextRow: {
    flex: 1,
    height: 50,
    backgroundColor: "#E30000",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
  },

  btnNextText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});
