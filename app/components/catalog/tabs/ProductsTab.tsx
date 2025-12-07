// app/(home)/catalog/tabs/ProductsTab.tsx

import React, { useContext, useState } from "react";
import { View, ScrollView, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { CatalogContext } from "../../../context/CatalogContext";

import CategorySection from "../../../components/catalog/categories/CategorySection";
import ProductItemLarge from "../../../components/catalog/products/ProductItemLarge";

import EditProductModal from "../../../components/catalog/products/EditProductModal";

export default function ProductsTab() {
  const router = useRouter();

  const {
    categories,
    loadCategories,
    deleteCategory,
    editCategory,
  } = useContext(CatalogContext);

  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  function handleAddProduct(categoryId: number) {
    router.push({
      pathname: "/catalog/create-product",
      params: { categoryId },
    });
  }

  function handleEditProduct(productId: number) {
    setEditingProductId(productId);
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {categories.length === 0 && (
          <Text style={styles.emptyText}>
            Nenhuma categoria cadastrada ainda.
          </Text>
        )}

        {categories.map((cat) => (
          <CategorySection
            key={cat.id}
            category={cat}
            onCreateProduct={handleAddProduct}
            onEditStatus={(updated) => editCategory(cat.id, updated)}
            onRequestEdit={(updated) => editCategory(cat.id, updated)}
            onDelete={deleteCategory}
          >
            {cat.products?.map((product) => (
              <ProductItemLarge
                key={product.id}
                product={product}
                onPress={() => handleEditProduct(product.id)}
              />
            ))}
          </CategorySection>
        ))}
      </ScrollView>

      {/* Modal de edição */}
      <EditProductModal
        visible={editingProductId !== null}
        productId={editingProductId!}
        onClose={() => setEditingProductId(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafa",
    paddingTop: 10,
  },

  emptyText: {
    textAlign: "center",
    color: "#777",
    marginTop: 20,
    fontSize: 15,
  },
});
