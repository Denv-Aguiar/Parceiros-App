import { Stack } from "expo-router";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, Platform } from "react-native";
import { useEffect } from "react";
import * as NavigationBar from "expo-navigation-bar";

// CONTEXTOS GLOBAIS
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { AddonProvider } from "./context/AddonContext";
import { CatalogProvider } from "./context/CatalogContext";
import { PromotionsProvider } from "./context/PromotionsContext";

export default function RootLayout() {
  useEffect(() => {
    // Mantém navigation bar visível e estilizada apenas no Android
    if (Platform.OS === "android") {
      NavigationBar.setVisibilityAsync("visible").catch(() => {});
      NavigationBar.setBackgroundColorAsync("#000000").catch(() => {});
      NavigationBar.setButtonStyleAsync("light").catch(() => {});
    }
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <SocketProvider>
          <CatalogProvider>
            <PromotionsProvider>
              <AddonProvider>
                <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
                  <Stack screenOptions={{ headerShown: false }} />
                </SafeAreaView>
              </AddonProvider>
            </PromotionsProvider>
          </CatalogProvider>
        </SocketProvider>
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
