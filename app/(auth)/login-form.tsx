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
import { useAuth } from "../context/AuthContext";

const { width } = Dimensions.get("window");

export default function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSenha, setShowSenha] = useState(false);
  const [remember, setRemember] = useState(true);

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

  useEffect(() => {
    // Autofill se lembrar
    (async () => {
      const savedEmail = await AsyncStorage.getItem("login_email");
      const savedPass = await AsyncStorage.getItem("login_pass");
      if (savedEmail) setEmail(savedEmail);
      if (savedPass) setSenha(savedPass);
    })();
  }, []);

  async function handleLogin() {
    const cleanEmail = email.replace(/[^a-zA-Z0-9@._-]/g, "").trim();
    const cleanSenha = senha.replace(/[^a-zA-Z0-9@._-]/g, "").trim();

    if (!cleanEmail || !cleanSenha) {
      Alert.alert("Erro", "Preencha o e-mail e a senha corretamente.");
      return;
    }

    try {
      setLoading(true);
      const ok = await login(cleanEmail, cleanSenha);
      setLoading(false);

      if (!ok) {
        Alert.alert("Erro", "Credenciais inválidas.");
        return;
      }

      if (remember) {
        await AsyncStorage.setItem("login_email", cleanEmail);
        await AsyncStorage.setItem("login_pass", cleanSenha);
      } else {
        await AsyncStorage.removeItem("login_email");
        await AsyncStorage.removeItem("login_pass");
      }

      router.push("/(home)");
    } catch (e) {
      console.log(e);
      Alert.alert("Erro", "Falha ao conectar ao servidor.");
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.wrapper}>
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
            <Image source={require("../../assets/logo.png")} style={{ width: 34, height: 34, tintColor: "white" }} />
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
              secureTextEntry={!showSenha}
              value={senha}
              onChangeText={setSenha}
            />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowSenha((v) => !v)}>
              <Text style={styles.eyeText}>{showSenha ? "🙈" : "👁️"}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity>
            <Text style={styles.forgot}>Esqueceu a senha?</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.rememberRow}>
          <TouchableOpacity
            style={[styles.checkBox, remember && styles.checkBoxOn]}
            onPress={() => setRemember((v) => !v)}
            activeOpacity={0.7}
          >
            {remember && <Text style={styles.checkMark}>✓</Text>}
          </TouchableOpacity>
          <Text style={styles.rememberText}>Salvar dados para login rápido</Text>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? "Entrando..." : "Continuar"}</Text>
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
    borderRadius: 28,
    backgroundColor: "#e60012",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#e60012",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  logoText: { fontSize: 22, fontWeight: "900", color: "#e60012" },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111",
  },
  subtitle: {
    fontSize: 15,
    color: "#6b7280",
    marginBottom: 22,
    marginTop: 4,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: "#374151",
    marginBottom: 8,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 15,
    color: "#111",
  },
  eyeBtn: {
    padding: 6,
  },
  eyeText: {
    fontSize: 16,
  },
  forgot: {
    marginTop: 8,
    color: "#e60012",
    fontWeight: "800",
    alignSelf: "flex-end",
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9fafb",
  },
  checkBoxOn: {
    borderColor: "#e60012",
    backgroundColor: "#ffe3e6",
  },
  checkMark: { fontSize: 12, color: "#b10710", fontWeight: "900" },
  rememberText: { color: "#4b5563", fontWeight: "700" },
  button: {
    marginTop: 8,
    height: 52,
    backgroundColor: "#e60012",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#e60012",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "900" },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
  },
  footerText: { color: "#6b7280", fontWeight: "700" },
  footerLink: { color: "#e60012", fontWeight: "900" },
});
