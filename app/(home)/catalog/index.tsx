import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import TabBar from "../../components/catalog/TabBar";
import OverviewTab from "../../components/catalog/tabs/OverviewTab";
import ProductsTab from "../../components/catalog/tabs/ProductsTab";
import AddonsTab from "../../components/catalog/tabs/AddonsTab";

import CreateCategoryModal from "../../components/catalog/categories/CreateCategoryModal";

// 🔥 CONTEXTO DO CATÁLOGO
import { CatalogContext } from "../../context/CatalogContext";

export default function CatalogScreen() {
  const router = useRouter();

  const {
    storeId,
    createCategory,
    editCategory,
    deleteCategory,
    loadCategories,
  } = useContext(CatalogContext);

  const [activeTab, setActiveTab] = useState(0);
  const [search, setSearch] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  // ======================================================
  // CRIAR CATEGORIA (CHAMA BACKEND)
  // ======================================================
  async function handleCreateCategory(data) {
    await createCategory(data);
    setShowCategoryModal(false);
  }

  return (
    <View style={styles.container}>

      {/* ===== HEADER ===== */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Feather name="chevron-left" size={26} color="#111" />
        </TouchableOpacity>

        <Text style={styles.title}>Catálogo</Text>

        <View style={{ width: 32 }} />
      </View>

      {/* ===== TABS ===== */}
      <TabBar activeTab={activeTab} onChange={setActiveTab} />

      {/* ===== SEARCH + FILTER ===== */}
      <View style={styles.searchRow}>

        <View style={styles.searchBox}>
          <Feather name="search" size={18} color="#666" style={{ marginRight: 6 }} />
          <TextInput
            style={styles.searchInput}
            placeholder={
              activeTab === 0
                ? "Buscar categoria..."
                : activeTab === 1
                ? "Buscar produto..."
                : "Buscar complemento..."
            }
            placeholderTextColor="#999"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <TouchableOpacity style={styles.filterButton}>
          <Feather name="sliders" size={22} color="#333" />
        </TouchableOpacity>

      </View>

      {/* ===== BOTÃO CRIAR CATEGORIA (TAB 0) ===== */}
      {activeTab === 0 && (
        <TouchableOpacity
          style={styles.addCategoryButton}
          onPress={() => setShowCategoryModal(true)}
        >
          <Text style={styles.addCategoryText}>Criar nova categoria</Text>
        </TouchableOpacity>
      )}

      {/* ===== CONTEÚDO DAS TABS ===== */}
      <View style={{ flex: 1, marginTop: 10 }}>
        {activeTab === 0 && (
          <OverviewTab
            onEditCategory={editCategory}
            onDeleteCategory={deleteCategory}
            onReloadCategories={loadCategories}
          />
        )}

        {activeTab === 1 && (
          <ProductsTab
            onEditCategory={editCategory}
            onDeleteCategory={deleteCategory}
            onReloadCategories={loadCategories}
          />
        )}

        {activeTab === 2 && <AddonsTab />}
      </View>

      {/* ===== MODAL DE CRIAR CATEGORIA ===== */}
      <CreateCategoryModal
        visible={showCategoryModal}
        onClose={() => setShowCategoryModal(false)}
        storeId={storeId}
        loadCategories={loadCategories}
        onCreate={handleCreateCategory}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 12,
    paddingHorizontal: 16,
  },

  /* ========== HEADER ========== */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  backButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111",
    textAlign: "center",
  },

  /* ========== SEARCH + FILTER ========== */
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,

    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#333",
  },

  filterButton: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,

    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  /* ========== ADD CATEGORY BUTTON (SÓ TAB 0) ========== */
  addCategoryButton: {
    backgroundColor: "#E30613",
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  addCategoryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
