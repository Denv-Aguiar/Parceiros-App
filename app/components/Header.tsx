import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";

interface HeaderProps {
  storeName?: string;
  isOnline?: boolean;
  onMenuPress?: () => void;
}

export default function Header({
  storeName = "Restaurante Gourmet",
  isOnline = true,
  onMenuPress,
}: HeaderProps) {
  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={["#120105", "#4b0712"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.row}>
          <TouchableOpacity style={styles.commandBtn} onPress={onMenuPress}>
            <Feather name="menu" size={20} color="#A50614" />
          </TouchableOpacity>

          <View style={styles.textBlock}>
            <Text numberOfLines={1} style={styles.storeName}>
              {storeName}
            </Text>
            <Text numberOfLines={1} style={styles.sub}>
              Parceiro desde 2024 • Painel premium
            </Text>
            <View style={styles.divider} />
          </View>

          {/* Ajuste aqui a posição do sino: notificationBtn (top, right, translateY) */}
          <TouchableOpacity style={styles.notificationBtn} activeOpacity={0.85}>
            <Feather name="bell" size={16} color="#C98900" />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { width: "100%" },
  header: {
    width: "100%",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: "column",
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  commandBtn: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textBlock: {
    flex: 1,
  },
  storeName: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFF",
  },
  sub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    marginTop: 2,
  },
  divider: {
    marginTop: 8,
    height: 1,
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  notificationBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: "#FFF",           // fundo branco conforme pedido
    justifyContent: "center",
    alignItems: "center",
    // Ajuste de posicionamento: edite translateY/top/right conforme preferir
    transform: [{ translateY: -2 }],    // suba/abaixe alterando esse valor
    marginLeft: 8,
  },
});
