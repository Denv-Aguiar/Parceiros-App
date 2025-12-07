import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Modal,
  ActivityIndicator,
} from "react-native";
import { Feather } from "@expo/vector-icons";

export default function CategorySection({
  category,
  children,
  onEditStatus,     // editar apenas status (ativo/desativo)
  onRequestEdit,    // abrir modal para editar categoria
  onDelete,
  onCreateProduct,
}) {
  const [expanded, setExpanded] = useState(true);
  const [active, setActive] = useState(category?.active);
  const [showMenu, setShowMenu] = useState(false);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // ATIVAR / DESATIVAR — chama função correta do contexto
  // =====================================================
  async function handleToggleActive(value) {
    try {
      setActive(value);
      setLoading(true);

      await onEditStatus(category.id, { active: value });

    } catch (error) {
      console.log("Erro ao atualizar categoria:", error);
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // EXCLUIR CATEGORIA
  // =====================================================
  async function handleDelete() {
    try {
      setLoading(true);
      await onDelete(category.id);
    } catch (err) {
      console.log("Erro ao excluir categoria:", err);
    } finally {
      setLoading(false);
      setShowMenu(false);
    }
  }

  return (
    <View style={styles.container}>

      {/* ===== HEADER ===== */}
      <View style={styles.headerBackground}>
        <View style={styles.header}>

          {/* NOME */}
          <Text style={styles.name}>{category?.name}</Text>

          {/* EXPAND/COLLAPSE */}
          <TouchableOpacity onPress={() => setExpanded(!expanded)}>
            <Feather
              name={expanded ? "chevron-up" : "chevron-down"}
              size={22}
              color="#111"
              style={{ marginRight: 14 }}
            />
          </TouchableOpacity>

          {/* SWITCH */}
          <Switch
            value={active}
            onValueChange={handleToggleActive}
            trackColor={{ false: "#d1d1d1", true: "#8ec5ff" }}
            thumbColor={active ? "#007AFF" : "#f4f3f4"}
            style={{ marginRight: 12 }}
          />

          {/* MENU (…) */}
          <TouchableOpacity style={{ padding: 6 }} onPress={() => setShowMenu(true)}>
            <Feather name="more-vertical" size={22} color="#333" />
          </TouchableOpacity>

          {/* BOTÃO + */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => onCreateProduct(category.id)}
          >
            <Feather name="plus" size={22} color="#E30613" />
          </TouchableOpacity>

        </View>

        {loading && (
          <ActivityIndicator size="small" color="#E30613" style={{ marginTop: 8 }} />
        )}
      </View>

      {/* ===== DIVISOR ===== */}
      {expanded && <View style={styles.divider} />}

      {/* ===== PRODUTOS ===== */}
      {expanded && <View style={styles.childrenWrapper}>{children}</View>}

      {/* MENU POPUP */}
      <Modal transparent animationType="fade" visible={showMenu}>
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View style={styles.menuBox}>

            {/* EDITAR */}
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenu(false);
                onRequestEdit(category);
              }}
            >
              <Feather name="edit-3" size={18} color="#111" />
              <Text style={styles.menuText}>Editar categoria</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            {/* EXCLUIR */}
            <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
              <Feather name="trash-2" size={18} color="#d00" />
              <Text style={[styles.menuText, { color: "#d00" }]}>
                Excluir categoria
              </Text>
            </TouchableOpacity>

          </View>
        </TouchableOpacity>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingBottom: 10,
    marginBottom: 14,

    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  headerBackground: {
    backgroundColor: "#f5f5f5",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
  },

  name: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: "#111",
  },

  divider: {
    width: "93%",
    height: 1.2,
    backgroundColor: "#e5e5e5",
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 6,
    borderRadius: 30,
  },

  childrenWrapper: {
    marginTop: 6,
    paddingLeft: 4,
  },

  addButton: {
    padding: 6,
    marginLeft: 4,
  },

  /* MENU */
  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    justifyContent: "center",
    paddingHorizontal: 40,
  },

  menuBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 6,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 14,
  },

  menuText: {
    fontSize: 15,
    color: "#111",
    marginLeft: 8,
  },

  menuDivider: {
    height: 1,
    width: "96%",
    alignSelf: "center",
    backgroundColor: "#ececec",
  },
});
