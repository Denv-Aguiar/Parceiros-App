import { Stack } from "expo-router";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native";
import { useEffect } from "react";
import * as NavigationBar from "expo-navigation-bar";

// CONTEXTOS GLOBAIS
import { AuthProvider } from "../app/context/AuthContext";        // 🔥 ADICIONADO
import { AddonProvider } from "../app/context/AddonContext";
import { CatalogProvider } from "../app/context/CatalogContext";

export default function RootLayout() {
  useEffect(() => {
    // Mantém navigation bar visível e estilizada
    NavigationBar.setVisibilityAsync("visible");
    NavigationBar.setBackgroundColorAsync("#000000");
    NavigationBar.setButtonStyleAsync("light");
  }, []);

  return (
    <SafeAreaProvider>
      {/* 🔥 ORDEM CORRETA DOS PROVIDERS */}
      <AuthProvider>
        <CatalogProvider>
          <AddonProvider>
            <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
              <Stack screenOptions={{ headerShown: false }} />
            </SafeAreaView>
          </AddonProvider>
        </CatalogProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#000", // evita transparência no Android
  },
});
