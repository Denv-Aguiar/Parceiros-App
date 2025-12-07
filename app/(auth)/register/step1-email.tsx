import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";

export default function Step1Email() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleNext = () => {
    if (!email || !email.includes("@") || !email.includes(".")) {
      Alert.alert("Email inválido", "Digite um email válido.");
      return;
    }

    router.push({
      pathname: "/register/step2-dados",
      params: { email },
    });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>

          {/* ================= HEADER ================= */}
          <View style={styles.header}>
            <Image
              source={require("../../../assets/logo.png")}
              style={styles.headerLogo}
              resizeMode="contain"
            />

            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.headerButton}>
                <Text style={styles.headerButtonText}>Cadastrar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuButton}>
                <Text style={styles.menuIcon}>☰</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ================= CONTEÚDO ================= */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* IMAGEM TOPO */}
            <Image
              source={require("../../../assets/login-bg.png")}
              style={styles.topImage}
              resizeMode="cover"
            />

            {/* CARD BRANCO */}
            <View style={styles.whiteCard}>
              <Text style={styles.title}>Cadastre seu negócio no TupanApp</Text>

              <Text style={styles.subtitle}>
                Entre e ganhe destaque no maior app de vendas da cidade
              </Text>

              <Text style={styles.label}>E-mail*</Text>

              <TextInput
                style={styles.input}
                placeholder="email@email.com"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleNext}
              >
                <Text style={styles.submitButtonText}>Cadastrar agora</Text>
              </TouchableOpacity>

              <Text style={styles.terms}>
                Ao continuar, você concorda em receber comunicações do TupanApp.
                Confira nossa Política de Privacidade.
              </Text>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  /* ================= HEADER ================= */
  header: {
    width: "100%",
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 4,
  },

  headerLogo: {
    width: 120,
    height: 120,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerButton: {
    backgroundColor: "#E30000",
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 12,
    marginRight: 12,
  },

  headerButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  menuButton: {
    padding: 6,
  },
  menuIcon: {
    fontSize: 34,
    fontWeight: "900",
    color: "#E30000",
  },

  /* ================= CONTEÚDO ================= */
  topImage: {
    width: "100%",
    height: 330,
  },

  whiteCard: {
    backgroundColor: "#fff",
    marginTop: -40,
    borderTopLeftRadius: 35,
    borderTopRightRadius: 35,
    padding: 20,
    paddingTop: 30,
  },

  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#000",
  },

  subtitle: {
    fontSize: 16,
    color: "#555",
    marginTop: 10,
    marginBottom: 20,
  },

  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: "600",
    color: "#333",
  },

  input: {
    width: "100%",
    height: 55,
    backgroundColor: "#f3f3f3",
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    color: "#000",
  },

  submitButton: {
    width: "100%",
    backgroundColor: "#E30000",
    marginTop: 25,
    borderRadius: 14,
    height: 55,
    justifyContent: "center",
    alignItems: "center",
  },

  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },

  terms: {
    marginTop: 15,
    fontSize: 13,
    color: "#777",
    lineHeight: 20,
  },
});
