import React, { useEffect, useRef } from "react";
import { Dimensions, Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View, Animated, Easing } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

const { height } = Dimensions.get("window");

export default function Page() {
  const router = useRouter();

  // 🔥 ANIMAÇÕES
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(60)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 900,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 80,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require("../../assets/login-bg.png")}
        style={styles.bg}
        resizeMode="cover"
      >

        {/* LOGO ANIMADA */}
        <Animated.View
          style={[
            styles.logoWrapper,
            { transform: [{ scale: logoScale }] }
          ]}
        >
          <Image 
            source={require("../../assets/logo.png")}
            style={styles.logo}
          />
          
        </Animated.View>

        {/* TEXTO ANIMADO */}
        <Animated.View
          style={[
            styles.textWrapper,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideUp }],
            }
          ]}
        >
          <Text style={styles.title}>Conectando você</Text>
          <Text style={styles.title}>com os seus clientes.</Text>
        </Animated.View>

        {/* BOTÕES */}
        <Animated.View
          style={[
            styles.buttonsWrapper,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideUp }],
            }
          ]}
        >
          <TouchableOpacity 
            style={styles.btnEnter}
            onPress={() => router.push("/login-form")}
          >
            <Text style={styles.btnEnterText}>Entrar</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.btnCreate}
            onPress={() => router.push("/register/step1-email")}
          >
            <Text style={styles.btnCreateText}>Criar uma conta</Text>
          </TouchableOpacity>
        </Animated.View>

      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#111",
  },

  bg: {
    flex: 1,
    width: "100%",
    height: "100%",
  },

  /* LOGO */
  logoWrapper: {
    width: "100%",
    alignItems: "center",
    marginTop: -50,
  },

  logo: {
    width: 300,
    height:300,
    resizeMode: "contain",
    tintColor: "#ff0000ff",
    shadowColor: "#0084ff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 20,
  },

  signature: {
    marginTop: -8,
    fontSize: 12,
    color: "rgba(255,255,255,0.78)",
    fontWeight: "600",
    letterSpacing: 0.4,
  },

  textWrapper: {
    marginTop: height * 0.28,
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "900",
    color: "white",
    textAlign: "center",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },

  buttonsWrapper: {
    width: "100%",
    position: "absolute",
    bottom: 70,
    alignItems: "center",
  },

  btnEnter: {
    width: "80%",
    height: 55,
    backgroundColor: "#ff0000ff",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 8,
  },

  btnEnterText: {
    fontSize: 22,
    fontWeight: "700",
    color: "white",
  },

  btnCreate: {
    marginTop: 12,
  },

  btnCreateText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
