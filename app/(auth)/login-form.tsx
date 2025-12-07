import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Image,
  Dimensions,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext"; // 🔥 ADICIONADO

const { width } = Dimensions.get("window");

export default function LoginForm() {
  const router = useRouter();
  const { login } = useAuth(); // 🔥 AGORA USAMOS O LOGIN DO CONTEXTO

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);

  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slide, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // ====================================================
  // 🔥 LOGIN REAL USANDO AuthContext — CORREÇÃO FINAL
  // ====================================================
  async function handleLogin() {
    const cleanEmail = email.replace(/[^a-zA-Z0-9@._-]/g, "").trim();
    const cleanSenha = senha.replace(/[^a-zA-Z0-9@._-]/g, "").trim();

    if (!cleanEmail || !cleanSenha) {
      Alert.alert("Erro", "Preencha o e-mail e a senha corretamente.");
      return;
    }

    try {
      setLoading(true);

      // 🔥 AGORA O LOGIN PASSA PELO AuthContext
      const ok = await login(cleanEmail, cleanSenha);

      setLoading(false);

      if (!ok) {
        Alert.alert("Erro", "Credenciais inválidas.");
        return;
      }

      // 🔥 LOGIN OK → IR PARA HOME
      router.push("/(home)");

    } catch (e) {
      console.log(e);
      Alert.alert("Erro", "Falha ao conectar ao servidor.");
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.wrapper}
    >
      <View style={styles.background} />

      <Animated.View
        style={[
          styles.card,
          {
            opacity: fade,
            transform: [{ translateY: slide }],
          },
        ]}
      >
        <View style={styles.logoWrapper}>
          <View style={styles.logoCircle}>
            <Image
              source={require("../../assets/logo.png")}
              style={{ width: 34, height: 34, tintColor: "white" }}
            />
          </View>
          <Text style={styles.logoText}>TupanApp</Text>
        </View>

        <Text style={styles.title}>Entrar na sua conta</Text>
        <Text style={styles.subtitle}>Entre com seus dados para continuar</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>E-mail ou telefone</Text>
          <View style={styles.inputBox}>
            <TextInput
              style={styles.input}
              placeholder="Digite seu e-mail"
              placeholderTextColor="#9ca3af"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Senha</Text>
          <View style={styles.inputBox}>
            <TextInput
              style={styles.input}
              placeholder="Digite sua senha"
              placeholderTextColor="#9ca3af"
              secureTextEntry
              value={senha}
              onChangeText={setSenha}
            />
          </View>

          <TouchableOpacity>
            <Text style={styles.forgot}>Esqueceu a senha?</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Entrando..." : "Continuar"}
          </Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Ainda não tem conta?</Text>
          <TouchableOpacity onPress={() => router.push("../register")}>
            <Text style={styles.footerLink}>Criar conta</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

// ====================================================
// ESTILOS — NENHUMA ALTERAÇÃO
// ====================================================
const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
  },

  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#ffffff",
  },

  card: {
    width: width * 0.9,
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 32,
    paddingHorizontal: 24,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },

  logoWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 24,
  },

  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#EA1D2C",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#EA1D2C",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },

  logoText: {
    fontSize: 34,
    fontWeight: "900",
    color: "#EA1D2C",
    letterSpacing: -1,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
    color: "#1a1a2e",
    marginBottom: 6,
  },

  subtitle: {
    textAlign: "center",
    fontSize: 15,
    color: "#6b7280",
    marginBottom: 28,
  },

  inputGroup: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a2e",
    marginBottom: 8,
  },

  inputBox: {
    backgroundColor: "#f9fafb",
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    paddingHorizontal: 14,
    justifyContent: "center",
    height: 54,
  },

  input: {
    fontSize: 16,
    color: "#1a1a2e",
  },

  forgot: {
    textAlign: "right",
    marginTop: 8,
    fontWeight: "700",
    fontSize: 14,
    color: "#EA1D2C",
  },

  button: {
    backgroundColor: "#EA1D2C",
    height: 56,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    shadowColor: "#EA1D2C",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },

  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "700",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },

  footerText: {
    color: "#6b7280",
    fontSize: 15,
  },

  footerLink: {
    marginLeft: 6,
    color: "#EA1D2C",
    fontSize: 15,
    fontWeight: "700",
  },
});
