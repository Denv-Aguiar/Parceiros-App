import React, { useEffect, useRef } from "react";
import { Animated, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";

type ModalState = "pending" | "confirmed";

type Props = {
  visible: boolean;
  state: ModalState;
  deliveryName?: string | null;
  onCancel: () => void;
  onClose: () => void;
};

export default function ModalPremium({ visible, state, deliveryName, onCancel, onClose }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.95)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
      ]).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.1, duration: 600, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
        ]),
      ).start();
    } else {
      opacity.setValue(0);
      scale.setValue(0.95);
      pulse.setValue(1);
    }
  }, [visible, opacity, scale, pulse]);

  const isPending = state === "pending";
  const iconName = isPending ? "loader" : "check-circle";
  const iconColor = isPending ? "#e60012" : "#16a34a";
  const iconSize = 56;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View style={[styles.modal, { opacity, transform: [{ scale }] }]}>
          <View style={styles.accent} />
          <Text style={styles.title}>{isPending ? "Solicitando serviço" : "Serviço confirmado"}</Text>
          <Animated.View style={[styles.iconHolder, { transform: [{ scale: isPending ? pulse : 1 }] }]}>
            <Feather name={iconName as any} size={iconSize} color={iconColor} />
          </Animated.View>
          <Text style={styles.name}>{deliveryName || "Motoboy"}</Text>
          <Text style={styles.message}>
            {isPending
              ? "Aguardando resposta do entregador…"
              : "O entregador aceitou o serviço. Em breve estará a caminho!"}
          </Text>

          <TouchableOpacity
            style={[styles.actionBtn, isPending ? styles.btnCancel : styles.btnClose]}
            onPress={isPending ? onCancel : onClose}
          >
            <Text style={[styles.actionText, isPending ? styles.btnCancelText : styles.btnCloseText]}>
              {isPending ? "Cancelar" : "Fechar"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modal: {
    width: "100%",
    maxWidth: 520,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 20,
    alignItems: "center",
  },
  accent: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "#e60012",
  },
  title: { fontSize: 20, fontWeight: "900", color: "#111", marginTop: 8, marginBottom: 12 },
  iconHolder: { paddingVertical: 4, marginBottom: 10 },
  name: { fontSize: 18, fontWeight: "800", color: "#111", marginBottom: 8 },
  message: { color: "#4b5563", fontWeight: "700", textAlign: "center", lineHeight: 20, marginBottom: 18 },
  actionBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  btnCancel: { backgroundColor: "#f3f4f6" },
  btnClose: { backgroundColor: "#e60012" },
  actionText: { fontSize: 16, fontWeight: "900" },
  btnCancelText: { color: "#111" },
  btnCloseText: { color: "#fff" },
});
