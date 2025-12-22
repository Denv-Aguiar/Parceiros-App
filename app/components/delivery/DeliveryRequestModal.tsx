import React, { useEffect, useRef } from "react";
import { Animated, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { API_ORIGIN } from "../../config/api";

type ModalState = "pending" | "available" | "confirmed";

type Props = {
  visible: boolean;
  state: ModalState;
  deliveryName: string;
  deliveryAvatar?: string | null;
  storeAddress: string;
  deliveryFee: number;
  countdown?: number;
  onCancel: () => void;
  onAccept: () => void;
};

export default function DeliveryRequestModal({
  visible,
  state,
  deliveryName,
  deliveryAvatar,
  storeAddress,
  deliveryFee,
  countdown = 9,
  onCancel,
  onAccept,
}: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  const apiBase = API_ORIGIN;
  const avatar =
    deliveryAvatar && deliveryAvatar.startsWith("/uploads")
      ? { uri: `${apiBase}${deliveryAvatar}` }
      : deliveryAvatar
      ? { uri: deliveryAvatar }
      : require("../../../assets/dummy/donut-bg.png");

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 250, useNativeDriver: true }),
      ]).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.08, duration: 650, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 650, useNativeDriver: true }),
        ])
      ).start();
    } else {
      opacity.setValue(0);
      scale.setValue(0.92);
      pulse.setValue(1);
    }
  }, [visible, opacity, scale, pulse]);

  const isPending = state === "pending";
  const isAvailable = state === "available";
  const isConfirmed = state === "confirmed";

  const headerTitle = isPending ? "Solicitando serviço" : isConfirmed ? "Serviço confirmado" : "Entrega disponível";
  const helperText = isPending
    ? "Aguardando resposta do entregador..."
    : isConfirmed
    ? "O entregador aceitou o serviço. Em breve estará a caminho!"
    : "Aguardando resposta do entregador...";

  const buttonLabel = isPending ? "Cancelar" : isConfirmed ? "Fechar" : "Solicitando";
  const buttonAction = isPending ? onCancel : isConfirmed ? onAccept : onAccept;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View style={[styles.card, { opacity, transform: [{ scale }] }]}>
          <View style={styles.cardTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.topTitle}>{headerTitle}</Text>
            </View>
            <View style={styles.avatarWrapper}>
              <Image source={avatar} style={styles.avatar} />
            </View>
          </View>

          <View style={styles.content}>
            <Text style={styles.name}>{deliveryName}</Text>
            <View style={styles.tagRow}>
              {isPending ? (
                <Animated.View style={[styles.loadingDot, { transform: [{ scale: pulse }] }]} />
              ) : (
                <Feather name="check-circle" size={18} color="#22c55e" />
              )}
              <Text style={[styles.tagText, { color: isPending ? "#9ca3af" : "#22c55e" }]}>
                {isPending ? "Solicitando..." : "Entrega disponível"}
              </Text>
            </View>
            <Text style={styles.helper}>{helperText}</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.iconBadge}>
                <Feather name="map-pin" size={16} color="#22c55e" />
              </View>
              <Text style={styles.infoText}>Loja: {storeAddress}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <View style={styles.iconBadge}>
                <Feather name="dollar-sign" size={16} color="#eab308" />
              </View>
              <Text style={styles.infoText}>Taxa do entregador: R$ {Number(deliveryFee || 0).toFixed(2)}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.mainButton, isPending ? styles.btnGray : styles.btnRed]}
            onPress={buttonAction}
            activeOpacity={0.9}
          >
            <Text style={styles.mainButtonText}>{buttonLabel}</Text>
            {isAvailable && (
              <View style={styles.counterBubble}>
                <Text style={styles.counterText}>{countdown}s</Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 520,
    borderRadius: 24,
    backgroundColor: "#111",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 10 },
    elevation: 24,
    overflow: "hidden",
  },
  cardTop: {
    backgroundColor: "#e63946",
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  topTitle: { color: "#fff", fontWeight: "900", fontSize: 18 },
  avatarWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: "#111",
    overflow: "hidden",
    backgroundColor: "#111",
  },
  avatar: { width: "100%", height: "100%", resizeMode: "cover" },
  content: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: "#111",
  },
  name: { color: "#fff", fontSize: 22, fontWeight: "900", marginBottom: 6 },
  tagRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  tagText: { fontSize: 15, fontWeight: "800" },
  helper: { color: "#9ca3af", fontWeight: "700", marginBottom: 12 },
  infoCard: {
    marginHorizontal: 14,
    marginBottom: 14,
    backgroundColor: "#0f1115",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1f2937",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#1f2937",
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: { color: "#e5e7eb", fontWeight: "800", flexShrink: 1 },
  divider: {
    height: 1,
    backgroundColor: "#1f2937",
    marginVertical: 4,
  },
  mainButton: {
    marginHorizontal: 14,
    marginBottom: 16,
    marginTop: 2,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  btnRed: { backgroundColor: "#e63946" },
  btnGray: { backgroundColor: "#e5e7eb" },
  mainButtonText: { color: "#fff", fontWeight: "900", fontSize: 16 },
  counterBubble: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  counterText: { color: "#fff", fontWeight: "800" },
  loadingDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#e63946",
  },
});
