import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";

import CreateAddonGroupModal from "../addons/CreateAddonGroupModal";
import CreateAddonItemModal from "../addons/CreateAddonItemModal";
import { useAuth } from "../../../context/AuthContext";
import { CatalogContext } from "../../../context/CatalogContext";

// API
const API =
  process.env.EXPO_PUBLIC_API_URL || "http://192.168.0.102:3333/api";
const API_BASE = API.replace(/\/api$/, "");

interface AddonItem {
  id: number;
  name: string;
  price: number;
  active: boolean;
}

interface AddonGroup {
  id: number;
  name: string;
  min_select: number;
  max_select: number;
  active: boolean;
  expanded?: boolean;
  items: AddonItem[];
}

interface Product {
  id: number;
  store_id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  active: boolean;
  image_url?: string | null;
  image?: string | null;
  stockControl?: boolean;
  stockQty?: number;
  featured?: boolean;
}

interface EditProductModalProps {
  visible: boolean;
  productId: number;
  onClose: () => void;
}

export default function EditProductModal({
  visible,
  productId,
  onClose,
}: EditProductModalProps) {
  const { token } = useAuth();
  const {
    loadProducts,
    loadCategories,
    loadAddonGroups,
    createAddonGroup,
    createAddonItem,
    updateAddonGroup,
    deleteAddonGroup,
    updateAddonItem,
    deleteAddonItem,
  } = useContext(CatalogContext);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [groups, setGroups] = useState<AddonGroup[]>([]);

  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState<number | null>(null);

  const getImageUri = (img?: string | null) => {
    if (!img) {
      return "https://via.placeholder.com/300x240.png?text=Sem+Imagem";
    }
    if (img.startsWith("http")) return img;
    const cleaned = img.startsWith("/") ? img : `/${img}`;
    return `${API_BASE}${cleaned}`;
  };

  const loadData = async () => {
    try {
      setLoading(true);

      const resProd = await fetch(`${API}/products/${productId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!resProd.ok) {
        const errorText = await resProd.text();
        throw new Error(
          `Erro ao carregar produto (${resProd.status}): ${errorText}`
        );
      }
      const productData = await resProd.json();

      if (!productData?.id) {
        Alert.alert("Erro", "Produto não encontrado.");
        setLoading(false);
        return;
      }

      const normalizedProduct: Product = {
        id: productData.id,
        store_id: productData.store_id || productData.store?.id,
        category_id: productData.category_id,
        name: productData.name || "",
        description: productData.description || "",
        price: Number(productData.price) || 0,
        active: productData.active !== false,
        image: productData.image || productData.image_url || null,
        image_url: productData.image || productData.image_url || null,
        stockControl:
          productData.stockControl ?? productData.stock_control ?? false,
        stockQty: productData.stockQty ?? productData.stock_qty ?? 0,
        featured: productData.featured ?? false,
      };

      const resCat = await fetch(
        `${API}/categories/store/${normalizedProduct.store_id}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
      );
      const categoriesData = await resCat.json();

      const resGroups = await fetch(
        `${API}/addons/groups/${normalizedProduct.store_id}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
      );
      const groupsData = await resGroups.json();

      const preparedGroups = (groupsData || []).map((g: any) => ({
        ...g,
        expanded: false,
        min_select: g.min ?? g.min_select ?? 0,
        max_select: g.max ?? g.max_select ?? 0,
        items: g.items || [],
      }));

      setProduct(normalizedProduct);
      setCategories(categoriesData || []);
      setGroups(preparedGroups);
    } catch (err) {
      console.log("ERRO loadData:", err);
      Alert.alert("Erro", "Falha ao carregar informações do produto.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!visible) return;
    if (!productId) {
      setLoading(false);
      return;
    }
    if (visible && productId) {
      loadData();
    }
  }, [visible, productId]);

  const handleToggleGroupActive = async (groupId: any, value: boolean) => {
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, active: value } : g))
    );
    if (!String(groupId).startsWith("temp-")) {
      await updateAddonGroup(groupId, { active: value });
      await loadAddonGroups();
    }
  };

  const handleToggleItemActive = async (
    groupId: any,
    itemId: any,
    value: boolean
  ) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              items: g.items.map((it) =>
                it.id === itemId ? { ...it, active: value } : it
              ),
            }
          : g
      )
    );
    if (!String(itemId).startsWith("temp-")) {
      await updateAddonItem(itemId, { active: value });
      await loadAddonGroups();
    }
  };

  const handleDeleteGroup = async (groupId: any) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    if (!String(groupId).startsWith("temp-")) {
      await deleteAddonGroup(groupId);
      await loadAddonGroups();
    }
  };

  const handleDeleteItem = async (groupId: any, itemId: any) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, items: g.items.filter((it) => it.id !== itemId) }
          : g
      )
    );
    if (!String(itemId).startsWith("temp-")) {
      await deleteAddonItem(itemId);
      await loadAddonGroups();
    }
  };

  if (!visible) return null;

  if (loading) {
    return (
      <Modal visible={visible} animationType="slide">
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color="#E30613" />
          <Text style={styles.loadingText}>Carregando produto...</Text>
        </View>
      </Modal>
    );
  }

  const saveChanges = async () => {
    if (!product) return;
    try {
      setSaving(true);

      const payload = {
        name: product.name,
        description: product.description,
        price: product.price,
        category_id: product.category_id,
        stockControl: product.stockControl ?? false,
        stockQty: product.stockQty ?? 0,
        featured: product.featured ?? false,
        drinks: [],
        addonGroups: groups
          .filter(
            (g) => g.active && !String(g.id || "").startsWith("temp-")
          )
          .map((g) => g.id),
      };

      const res = await fetch(`${API}/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        Alert.alert("Erro", data.error || "Falha ao salvar alterações.");
        return;
      }

      // atualiza listas imediatamente
      await Promise.all([loadProducts(), loadCategories()]);

      Alert.alert("Sucesso", "Produto atualizado com sucesso!");
      onClose();
    } catch (err) {
      console.log(err);
      Alert.alert("Erro", "Erro ao atualizar produto.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.backBtn}>
            <Feather name="chevron-left" size={26} color="#111" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Editar produto</Text>

          <View style={{ width: 26 }} />
        </View>

        <View style={styles.tabsRow}>
          {["Sobre o produto", "Complementos"].map((tab, index) => (
            <TouchableOpacity
              key={index}
              style={styles.tabBtn}
              onPress={() => setActiveTab(index)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === index && styles.tabTextActive,
                ]}
              >
                {tab}
              </Text>

              {activeTab === index && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView style={styles.content}>
          {activeTab === 0 && product && (
            <View>
              <View style={stylesProd.imageContainer}>
                <Image
                  source={{ uri: getImageUri(product.image || product.image_url) }}
                  style={stylesProd.productImage}
                />

                <View style={stylesProd.imageButtons}>
                  <TouchableOpacity style={stylesProd.roundBtn}>
                    <Feather name="trash-2" size={20} color="#fff" />
                  </TouchableOpacity>

                  <TouchableOpacity style={stylesProd.roundBtn}>
                    <Feather name="camera" size={20} color="#fff" />
                  </TouchableOpacity>
                </View>

                <Text style={stylesProd.imageInfo}>
                  Formato: JPG, PNG {"\n"}
                  Máx: 20MB • Mín: 300x275px
                </Text>
              </View>

              <View style={stylesProd.card}>
                <Text style={stylesProd.label}>Nome do produto*</Text>

                <TextInput
                  style={stylesProd.input}
                  value={product.name}
                  onChangeText={(t) =>
                    setProduct((prev) => prev && { ...prev, name: t })
                  }
                  maxLength={80}
                />

                <Text style={stylesProd.counter}>
                  {product.name?.length || 0}/80
                </Text>
              </View>

              <View style={stylesProd.card}>
                <Text style={stylesProd.label}>Descrição</Text>

                <TextInput
                  style={stylesProd.textarea}
                  multiline
                  value={product.description}
                  onChangeText={(t) =>
                    setProduct((prev) => prev && { ...prev, description: t })
                  }
                  maxLength={1000}
                />

                <Text style={stylesProd.counter}>
                  {product.description?.length || 0}/1000
                </Text>
              </View>

              <View style={stylesProd.card}>
                <Text style={stylesProd.label}>Preço (R$)*</Text>

                <TextInput
                  style={stylesProd.input}
                  keyboardType="numeric"
                  value={String(product.price || "")}
                  onChangeText={(t) =>
                    setProduct(
                      (prev) => prev && { ...prev, price: Number(t) || 0 }
                    )
                  }
                />
              </View>

              <View style={stylesProd.card}>
                <View style={stylesProd.rowBetween}>
                  <Text style={stylesProd.label}>Controle de estoque</Text>

                  <Switch
                    value={product.stockControl ?? false}
                    onValueChange={(v) =>
                      setProduct((prev) => prev && { ...prev, stockControl: v })
                    }
                  />
                </View>

                {product.stockControl && (
                  <TextInput
                    placeholder="Quantidade disponível"
                    style={[stylesProd.input, { marginTop: 12 }]}
                    keyboardType="numeric"
                    value={String(product.stockQty ?? "")}
                    onChangeText={(t) =>
                      setProduct(
                        (prev) =>
                          prev && { ...prev, stockQty: Number(t) || 0 }
                      )
                    }
                  />
                )}
              </View>

              <View style={stylesProd.card}>
                <Text style={stylesProd.bigTitle}>Destaque este produto</Text>

                <Switch
                  value={product.featured ?? false}
                  onValueChange={(v) =>
                    setProduct((prev) => prev && { ...prev, featured: v })
                  }
                  style={{ marginTop: 10 }}
                />
              </View>
            </View>
          )}

          {activeTab === 1 && (
            <View style={{ paddingBottom: 40 }}>
              <TouchableOpacity
                style={stylesComp.newGroupBtn}
                onPress={() => setShowGroupModal(true)}
              >
                <Feather name="plus" size={18} color="#E30613" />
                <Text style={stylesComp.newGroupText}>Criar novo grupo</Text>
              </TouchableOpacity>

              {groups.map((group) => (
                <View key={group.id} style={stylesComp.groupCard}>
                  <View style={stylesComp.groupHeader}>
                    <TouchableOpacity
                      style={{ flex: 1 }}
                      onPress={() =>
                        setGroups((prev) =>
                          prev.map((g) =>
                            g.id === group.id
                              ? { ...g, expanded: !g.expanded }
                              : g
                          )
                        )
                      }
                    >
                      <Text style={stylesComp.groupTitle}>{group.name}</Text>
                    </TouchableOpacity>

                    <Feather
                      name={group.expanded ? "chevron-up" : "chevron-down"}
                      size={22}
                      color="#444"
                      onPress={() =>
                        setGroups((prev) =>
                          prev.map((g) =>
                            g.id === group.id
                              ? { ...g, expanded: !g.expanded }
                              : g
                          )
                        )
                      }
                      style={{ marginRight: 8 }}
                    />

                    <Switch
                      value={group.active}
                      onValueChange={(v) => handleToggleGroupActive(group.id, v)}
                    />

                    <TouchableOpacity
                      style={stylesComp.menuButton}
                      onPress={() => handleDeleteGroup(group.id)}
                    >
                      <Feather name="trash-2" size={20} color="#d00" />
                    </TouchableOpacity>
                  </View>

                  {group.expanded && (
                    <View style={{ marginTop: 10 }}>
                      <Text style={stylesComp.groupRule}>
                        Min {group.min_select ?? 0} • Max{" "}
                        {group.max_select ?? 99}
                      </Text>

                      {group.items?.map((item) => (
                        <View key={item.id} style={stylesComp.itemRow}>
                          <View>
                            <Text style={stylesComp.itemName}>{item.name}</Text>
                            <Text style={stylesComp.itemPrice}>
                              R$ {Number(item.price).toFixed(2)}
                            </Text>
                          </View>

                          <Switch
                            value={item.active}
                            onValueChange={(v) =>
                              handleToggleItemActive(group.id, item.id, v)
                            }
                          />

                          <TouchableOpacity
                            style={stylesComp.menuButton}
                            onPress={() => handleDeleteItem(group.id, item.id)}
                          >
                            <Feather name="trash-2" size={20} color="#d00" />
                          </TouchableOpacity>
                        </View>
                      ))}

                      <TouchableOpacity
                        style={stylesComp.addItemBtn}
                        onPress={() => setShowItemModal(group.id)}
                      >
                        <Feather name="plus" size={18} color="#E30613" />
                        <Text style={stylesComp.addItemText}>
                          Adicionar item
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}

              <CreateAddonGroupModal
                visible={showGroupModal}
                storeId={product?.store_id || 0}
                onClose={() => setShowGroupModal(false)}
                onCreate={async (payload) => {
                  const created = await createAddonGroup(payload);
                  setGroups((prev) => [
                    ...prev,
                    {
                      ...created,
                      min_select: created.min ?? 0,
                      max_select: created.max ?? 0,
                      expanded: true,
                      items: created.items || [],
                    },
                  ]);
                  await loadAddonGroups();
                }}
              />

              {showItemModal && (
                <CreateAddonItemModal
                  visible={true}
                  groupId={showItemModal}
                  onClose={() => setShowItemModal(null)}
                  onSave={async (newItem) => {
                    const created = await createAddonItem(newItem);
                    setGroups((prev) =>
                      prev.map((g) =>
                        g.id === showItemModal
                          ? {
                              ...g,
                              items: [...g.items, { ...created }],
                            }
                          : g
                      )
                    );
                    await loadAddonGroups();
                    setShowItemModal(null);
                  }}
                />
              )}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity onPress={onClose} style={styles.footerBtnCancel}>
            <Text style={styles.footerBtnCancelText}>Voltar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={saveChanges}
            disabled={saving}
            style={[styles.footerBtnSave, saving && { opacity: 0.5 }]}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.footerBtnSaveText}>Salvar alterações</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loadingWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#555",
  },
  header: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backBtn: { width: 34 },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
  },
  tabsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tabBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
  },
  tabText: {
    fontSize: 14,
    color: "#888",
  },
  tabTextActive: {
    color: "#000",
    fontWeight: "700",
  },
  tabIndicator: {
    marginTop: 6,
    height: 2,
    width: "40%",
    backgroundColor: "#000",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  footer: {
    height: 70,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  footerBtnCancel: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingVertical: 12,
    borderRadius: 10,
    marginRight: 10,
  },
  footerBtnCancelText: {
    textAlign: "center",
    fontSize: 15,
    color: "#555",
  },
  footerBtnSave: {
    flex: 1,
    backgroundColor: "#E30613",
    paddingVertical: 12,
    borderRadius: 10,
  },
  footerBtnSaveText: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },
});

const stylesProd = StyleSheet.create({
  imageContainer: {
    marginBottom: 20,
  },
  productImage: {
    width: "100%",
    height: 220,
    borderRadius: 14,
    backgroundColor: "#f0f0f0",
  },
  imageButtons: {
    position: "absolute",
    right: 10,
    bottom: 10,
    flexDirection: "row",
    gap: 10,
  },
  roundBtn: {
    width: 42,
    height: 42,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  imageInfo: {
    marginTop: 10,
    fontSize: 12,
    color: "#777",
    lineHeight: 18,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 6,
    color: "#222",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#333",
  },
  textarea: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    height: 140,
    textAlignVertical: "top",
    fontSize: 15,
    color: "#333",
  },
  counter: {
    alignSelf: "flex-end",
    marginTop: 4,
    fontSize: 12,
    color: "#777",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bigTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    marginBottom: 10,
  },
});

const stylesComp = StyleSheet.create({
  newGroupBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  newGroupText: {
    marginLeft: 6,
    fontSize: 15,
    fontWeight: "600",
    color: "#E30613",
  },
  groupCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 16,
    marginBottom: 16,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
  },
  menuButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginLeft: 6,
  },
  groupRule: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
    marginTop: 4,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ececec",
  },
  itemName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
  },
  itemPrice: {
    fontSize: 14,
    color: "#777",
    marginTop: 2,
  },
  addItemBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
  },
  addItemText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
    color: "#E30613",
  },
});
