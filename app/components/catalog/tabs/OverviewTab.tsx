import React, { useState, useContext } from "react";
import { View, StyleSheet, ScrollView, Alert, Text, Platform } from "react-native";

import CategorySection from "../categories/CategorySection";
import ProductItemSmall from "../products/ProductItemSmall";

import EditProductModal from "../products/EditProductModal";
import EditCategoryModal from "../categories/EditCategoryModal";

import { useRouter } from "expo-router";

// CONTEXTO GLOBAL
import { CatalogContext } from "../../../context/CatalogContext";

export default function OverviewTab() {
  const router = useRouter();

  const {
    categories,
    products,
    loadCategories,
    loadProducts,
    deleteCategory,
    editCategory,
    deleteProduct: deleteProductApi,
  } = useContext(CatalogContext);

  // ========================================================
  //  MODAL EDITAR PRODUTO
  // ========================================================
  const [showEditProductModal, setShowEditProductModal] = useState(false);
  const [productBeingEdited, setProductBeingEdited] = useState(null);

  function openEditProduct(productId) {
    setProductBeingEdited(productId);
    setShowEditProductModal(true);
  }

  async function saveEditedProduct(updatedProduct) {
    await loadProducts();
  }

  // ========================================================
  //  DELETAR PRODUTO
  // ========================================================
  function deleteProduct(productId) {
    const performDelete = async () => {
      try {
        await deleteProductApi(productId);
        await loadProducts();
      } catch (err) {
        console.log("Erro ao deletar produto:", err);
      }
    };

    if (Platform.OS === "web") {
      const confirmed = typeof window !== "undefined" ? window.confirm("Tem certeza que deseja excluir?") : false;
      if (confirmed) performDelete();
      return;
    }

    Alert.alert("Excluir produto", "Tem certeza que deseja excluir?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: performDelete },
    ]);
  }

  // ========================================================
  // ATIVAR / DESATIVAR PRODUTO
  // ========================================================
  function toggleProductStatus(product) {
    Alert.alert(
      "Função indisponível",
      "Ainda vamos criar a rota de ativar/desativar produtos no backend."
    );
  }

  // ========================================================
  //  EDITAR CATEGORIA
  // ========================================================
  const [showEditCategoryModal, setShowEditCategoryModal] = useState(false);
  const [categoryBeingEdited, setCategoryBeingEdited] = useState(null);

  function openEditModal(category) {
    setCategoryBeingEdited(category);
    setShowEditCategoryModal(true);
  }

  async function handleSaveEditedCategory(updatedCategory) {
    await editCategory(updatedCategory.id, {
      name: updatedCategory.name,
      order: updatedCategory.order,
      active: updatedCategory.active,
    });

    loadCategories();
  }

  // ========================================================
  //  EXCLUIR CATEGORIA
  // ========================================================
  function handleDeleteCategory(id) {
    Alert.alert("Excluir categoria", "Tem certeza?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          await deleteCategory(id);
          loadCategories();
        },
      },
    ]);
  }

  // ========================================================
  // RENDER
  // ========================================================
  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {categories.map((category) => {
          const productsOfCategory = products.filter(
            (p) => p.category_id === category.id
          );

          return (
            <CategorySection
              key={category.id}
              category={category}
              onCreateProduct={(categoryId) =>
                router.push({
                  pathname: "/catalog/create-product",
                  params: { categoryId },
                })
              }
              onEditStatus={(updated) =>
                editCategory(category.id, updated).then(loadCategories)
              }
              onRequestEdit={openEditModal}
              onDelete={handleDeleteCategory}
            >
              {productsOfCategory.length > 0 ? (
                productsOfCategory.map((product) => (
                  <ProductItemSmall
                    key={product.id}
                    product={product}
                    onEdit={() => openEditProduct(product.id)}
                    onDelete={() => deleteProduct(product.id)}
                    onToggle={() => toggleProductStatus(product)}
                  />
                ))
              ) : (
                <View style={{ paddingLeft: 10 }}>
                  <Text style={{ color: "#999", marginVertical: 6 }}>
                    Nenhum produto nesta categoria
                  </Text>
                </View>
              )}
            </CategorySection>
          );
        })}
      </ScrollView>

      {/* ===== MODAIS ===== */}

      <EditProductModal
        visible={showEditProductModal}
        onClose={() => setShowEditProductModal(false)}
        productId={productBeingEdited}
        onSave={saveEditedProduct}
      />


      <EditCategoryModal
        visible={showEditCategoryModal}
        onClose={() => setShowEditCategoryModal(false)}
        category={categoryBeingEdited}
        onSave={handleSaveEditedCategory}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 6,
  },
});
