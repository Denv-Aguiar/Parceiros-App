import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

interface SidebarProps {
  visible: boolean;
  onClose: () => void;
  storeName?: string;
  userName?: string;
  userEmail?: string;
}

export default function Sidebar({
  visible,
  onClose,
  storeName = "Restaurante Gourmet",
  userName = "Usuário",
  userEmail = "",
}: SidebarProps) {
  const router = useRouter();
  const [isOnline, setIsOnline] = useState(true);
  const [statusModal, setStatusModal] = useState(false);

  if (!visible) return null;

  const goTo = (route) => {
    onClose();
    router.push(route);
  };

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.backdrop} onPress={onClose} />

      <View style={styles.sidebar}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Topo premium */}
          <LinearGradient
            colors={["#120105", "#4b0712"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.topBlock}
          >
            <View style={styles.header}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>{storeName.charAt(0).toUpperCase()}</Text>
              </View>

              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.storeName}>{storeName}</Text>
                <Text style={styles.since}>Parceiro desde 2024</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.statusCard} onPress={() => setStatusModal(true)}>
              <View style={[styles.statusIcon, isOnline ? styles.iconOn : styles.iconOff]}>
                <Feather
                  name={isOnline ? "check-circle" : "alert-circle"}
                  size={16}
                  color={isOnline ? "#16a34a" : "#b91c1c"}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.statusTitle}>{isOnline ? "Loja aberta" : "Loja fechada"}</Text>
                <Text style={styles.statusSub}>
                  {isOnline ? "Recebendo pedidos" : "Fora do horário programado"}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#6B7280" />
            </TouchableOpacity>
          </LinearGradient>

          {/* Corpo claro */}
          <View style={styles.listArea}>
            <Text style={styles.sectionTitle}>GESTÃO DA LOJA</Text>

            <TouchableOpacity style={[styles.menuItem, styles.active]} onPress={() => goTo("/(home)")}>
              <View style={styles.activeBar} />
              <Feather name="home" size={20} color="#EA1D2C" />
              <Text style={styles.menuItemActiveText}>Minha Loja</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => goTo("/(home)/catalog/")}>
              <Feather name="list" size={20} color="#4B5563" />
              <Text style={styles.menuItemText}>Catálogo</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>OPERAÇÕES</Text>

            <TouchableOpacity style={styles.menuItem} onPress={() => goTo("/(home)/orders")}>
              <Feather name="shopping-bag" size={20} color="#4B5563" />
              <Text style={styles.menuItemText}>Pedidos</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => goTo("/(home)/finance")}>
              <Feather name="dollar-sign" size={20} color="#4B5563" />
              <Text style={styles.menuItemText}>Financeiro</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => goTo("/(home)/promotions")}>
              <Feather name="tag" size={20} color="#4B5563" />
              <Text style={styles.menuItemText}>Promoções</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} onPress={() => goTo("/(home)/delivery")}>
              <Feather name="users" size={20} color="#4B5563" />
              <Text style={styles.menuItemText}>Entregadores</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>ADMINISTRAÇÃO</Text>

            <TouchableOpacity style={styles.menuItem} onPress={() => goTo("/(home)/settings")}>
              <Feather name="settings" size={20} color="#4B5563" />
              <Text style={styles.menuItemText}>Configurações</Text>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>AJUDA E SUPORTE</Text>

            <TouchableOpacity style={styles.menuItem} onPress={() => goTo("/(home)/support")}>
              <Feather name="help-circle" size={20} color="#4B5563" />
              <Text style={styles.menuItemText}>Suporte</Text>
            </TouchableOpacity>

            <View style={{ paddingHorizontal: 18, marginTop: 25, marginBottom: 40 }}>
              <TouchableOpacity style={styles.logoutContainer}>
                <Feather name="log-out" size={20} color="#EA1D2C" />
                <Text style={styles.logoutText}>Sair do App</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>

      {/* Modal de status da loja */}
      {statusModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Status da loja</Text>
              <TouchableOpacity onPress={() => setStatusModal(false)}>
                <Feather name="x" size={20} color="#111" />
              </TouchableOpacity>
            </View>

            <View style={[styles.modalRow, { marginTop: 10 }]}>
              <Feather
                name={isOnline ? "check-circle" : "alert-circle"}
                size={18}
                color={isOnline ? "#16a34a" : "#b91c1c"}
              />
              <Text style={styles.modalRowText}>
                {isOnline ? "Loja conectada e recebendo pedidos" : "Loja desconectada / pausada"}
              </Text>
            </View>

            <View style={styles.modalCard}>
              <Feather name="clock" size={18} color="#6B7280" />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={styles.modalCardTitle}>Horário de funcionamento</Text>
                <Text style={styles.modalCardSub}>
                  {isOnline ? "Operando no turno atual" : "Fora do horário programado"}
                </Text>
              </View>
            </View>

            <Text style={styles.modalInfo}>
              Esta informação pode levar até 2 minutos para atualizar depois de ser alterada.
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.55)",
    zIndex: 999,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sidebar: {
    width: "88%",
    height: "100%",
    backgroundColor: "#f9fafb",
    paddingTop: 0,
  },
  topBlock: {
    paddingTop: 36,
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarCircle: {
    width: 52,
    height: 52,
    backgroundColor: "#EA1D2C",
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  storeName: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFF",
  },
  since: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    marginTop: 2,
  },
  statusCard: {
    marginTop: 14,
    backgroundColor: "#FFF",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  statusIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  iconOn: { backgroundColor: "rgba(34,197,94,0.12)" },
  iconOff: { backgroundColor: "rgba(239,68,68,0.12)" },
  statusTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  statusSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  listArea: {
    paddingTop: 14,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 10,
    fontSize: 12,
    fontWeight: "700",
    color: "#6B7280",
    paddingHorizontal: 18,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 18,
    gap: 16,
    backgroundColor: "#f9fafb",
  },
  menuItemText: {
    fontSize: 15,
    color: "#374151",
  },
  active: {
    backgroundColor: "#fff",
    position: "relative",
  },
  activeBar: {
    position: "absolute",
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    backgroundColor: "#EA1D2C",
    borderRadius: 8,
  },
  menuItemActiveText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#EA1D2C",
  },
  logoutContainer: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  logoutText: {
    fontSize: 16,
    color: "#EA1D2C",
    fontWeight: "700",
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalBox: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  modalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  modalRowText: {
    fontSize: 14,
    color: "#111827",
    marginLeft: 6,
  },
  modalCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    marginTop: 12,
  },
  modalCardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  modalCardSub: {
    fontSize: 13,
    color: "#4B5563",
    marginTop: 2,
  },
  modalInfo: {
    marginTop: 12,
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
  },
});
