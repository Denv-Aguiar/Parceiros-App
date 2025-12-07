import React, { useState, useContext, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Switch,
  Modal,
  ScrollView,
  SafeAreaView,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";

// ⭐ ADIÇÃO NECESSÁRIA
import { CatalogContext } from "../../../context/CatalogContext";

interface Props {
  formData: any;
  setFormData: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Step2Info({
  formData,
  setFormData,
  onNext,
  onBack,
}: Props) {

  // ⭐ ADIÇÃO NECESSÁRIA
  const catalog = useContext(CatalogContext);

  const [showServeModal, setShowServeModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function update(field: string, value: any) {
    setFormData({ ...formData, [field]: value });
  }

  const imageUri =
    typeof formData.image === "string"
      ? formData.image
      : formData.image?.uri || null;

  function openPicker() {
    if (Platform.OS === "web") {
      fileInputRef.current?.click();
    } else {
      // TODO: integrar expo-image-picker para mobile
      console.log("Seleção de imagem disponível apenas no web por enquanto.");
    }
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const preview = URL.createObjectURL(file);
    setFormData({
      ...formData,
      image: {
        uri: preview,
        name: file.name,
        type: file.type || "image/jpeg",
        file,
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ====== HEADER ====== */}
        <Text style={styles.stepText}>2 de 4</Text>

        {/* ====== FOTO ====== */}
        <Text style={styles.sectionLabel}>Foto do produto</Text>

        <View style={styles.imageArea}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <Image
              source={require("../../../../assets/dummy/donut-bg.png")}
              style={styles.imagePlaceholderImg}
            />
          )}

          <View style={styles.imageButtons}>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => update("image", null)}
            >
              <Feather name="trash-2" size={20} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconBtn} onPress={openPicker}>
              <Feather name="camera" size={20} color="#fff" />
            </TouchableOpacity>

            {Platform.OS === "web" && (
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={onFileChange}
              />
            )}
          </View>
        </View>

        <View style={styles.imageRules}>
          <Text style={styles.ruleText}>Formato: JPEG, JPG, PNG e HEIC</Text>
          <Text style={styles.ruleText}>Peso máximo: 20 MB</Text>
          <Text style={styles.ruleText}>Resolução mínima: 300x275</Text>
        </View>

        {/* ====== NOME ====== */}
        <Text style={styles.sectionLabel}>Nome do produto*</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Picanha Artesanal"
          value={formData.name}
          onChangeText={(t) => update("name", t)}
        />
        <Text style={styles.counter}>{(formData.name || "").length}/80</Text>

        {/* ====== DESCRIÇÃO ====== */}
        <Text style={styles.sectionLabel}>Descrição</Text>
        <TextInput
          style={[styles.input, styles.inputArea]}
          placeholder="Descreva seu produto..."
          multiline
          value={formData.description}
          onChangeText={(t) => update("description", t)}
        />
        <Text style={styles.counter}>
          {(formData.description || "").length}/1000
        </Text>

        {/* ====== PREÇO ====== */}
        <Text style={styles.sectionLabel}>Preço*</Text>

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
          <Text style={styles.pricePrefix}>R$</Text>

          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="0,00"
            keyboardType="numeric"
            value={formData.price}
            onChangeText={(t) => update("price", t.replace(',', '.'))}
          />
        </View>

        <Text style={styles.smallInfo}>
          Informe o valor final que será exibido ao cliente.
        </Text>


        {/* ====== ESTOQUE ====== */}
        <View style={styles.rowBetween}>
          <Text style={styles.sectionLabel}>Estoque</Text>
          <Switch
            value={formData.stockControl}
            onValueChange={(v) => update("stockControl", v)}
          />
        </View>

        {formData.stockControl && (
          <View style={{ marginTop: 10 }}>
            <TextInput
              style={styles.input}
              placeholder="Quantidade"
              keyboardType="numeric"
              value={formData.stockQty}
              onChangeText={(t) => update("stockQty", t)}
            />
            <Text style={styles.smallInfo}>
              Caso o estoque acabe, o produto será pausado automaticamente.
            </Text>
          </View>
        )}

        {/* ====== DESTAQUE ====== */}
        <Text style={[styles.sectionLabel, { marginTop: 25 }]}>
          Destaque este produto
        </Text>
        <Text style={styles.smallInfo}>
          Adicione mais detalhes para atrair mais clientes.
        </Text>
        <Switch
          value={formData.featured}
          onValueChange={(v) => update("featured", v)}
          style={{ marginTop: 6 }}
        />
        {/* ====== RESTRIÇÕES ====== */}
        <Text style={[styles.sectionLabel, { marginTop: 30 }]}>
          Restrições alimentares
        </Text>
        <Text style={styles.smallInfo}>
          Informe se seu produto é adequado a restrições alimentares.
        </Text>

        <View style={styles.tagsGrid}>
          {[
            "Vegetariano",
            "Vegano",
            "Orgânico",
            "Sem lactose",
            "Sem glúten",
            "Sem açúcar",
          ].map((tag) => {
            const active = formData.tags?.includes(tag);

            return (
              <TouchableOpacity
                key={tag}
                style={[styles.tag, active && styles.tagActive]}
                onPress={() => {
                  let tags = formData.tags || [];
                  if (active) tags = tags.filter((t) => t !== tag);
                  else tags.push(tag);
                  update("tags", tags);
                }}
              >
                <Text style={[styles.tagText, active && styles.tagTextActive]}>
                  {tag}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ====== BEBIDAS ====== */}
        <Text style={[styles.sectionLabel, { marginTop: 30 }]}>
          Em caso de bebidas
        </Text>

        <View style={styles.tagsGrid}>
          {["Gelada", "Alcoólica", "Natural"].map((tag) => {
            const active = formData.drinks?.includes(tag);

            return (
              <TouchableOpacity
                key={tag}
                style={[styles.tag, active && styles.tagActive]}
                onPress={() => {
                  let drinks = formData.drinks || [];
                  if (active) drinks = drinks.filter((t) => t !== tag);
                  else drinks.push(tag);
                  update("drinks", drinks);
                }}
              >
                <Text style={[styles.tagText, active && styles.tagTextActive]}>
                  {tag}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ====== SERVE ATÉ ====== */}
        <Text style={styles.sectionLabel}>Serve até</Text>

        <TouchableOpacity
          style={styles.selectInput}
          onPress={() => setShowServeModal(true)}
        >
          <Text style={styles.selectValue}>
            {formData.serve || "Selecione"}
          </Text>
          <Feather name="chevron-down" size={18} color="#777" />
        </TouchableOpacity>

        {/* ====== PESO ====== */}
        <Text style={[styles.sectionLabel, { marginTop: 20 }]}>Peso</Text>

        <View style={styles.row}>
          <TextInput
            placeholder="0"
            style={[styles.input, styles.flex1]}
            keyboardType="numeric"
            value={formData.weight}
            onChangeText={(t) => update("weight", t)}
          />

          <TouchableOpacity
            style={[styles.input, styles.unitSelector]}
          >
            <Text style={{ fontSize: 15 }}>
              {formData.weightUnit || "g"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ====== AVISO ====== */}
        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>Fique atento</Text>
          <Text style={styles.warningText}>
            Lembre-se que você é responsável por todas as informações sobre os
            itens, conforme nossos Termos e Condições.
          </Text>
        </View>
      </ScrollView>

      {/* ====== MODAL SERVE ====== */}
      <Modal visible={showServeModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Serve até</Text>

            {[
              "Não se aplica",
              "1 pessoa",
              "2 pessoas",
              "3 pessoas",
              "4 ou mais pessoas",
            ].map((item) => {
              const active = formData.serve === item;

              return (
                <TouchableOpacity
                  key={item}
                  style={styles.modalItem}
                  onPress={() => {
                    update("serve", item);
                    setShowServeModal(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item}</Text>
                  <View
                    style={[styles.radio, active && styles.radioActive]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>
      {/* ====== FOOTER ====== */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.nextBtn} onPress={onNext}>
          <Text style={styles.nextText}>Continuar</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

/* ======================= STYLES ======================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 160,
  },

  stepText: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
    color: "#333",
  },

  sectionLabel: { fontSize: 16, fontWeight: "700", marginTop: 25 },

  imageArea: {
    width: "100%",
    height: 260,
    backgroundColor: "#f7f7f7",
    borderRadius: 12,
    marginTop: 10,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  image: { width: "100%", height: "100%" },

  imagePlaceholderImg: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
    opacity: 0.4,
  },

  imageButtons: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    gap: 10,
  },

  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#00000090",
    justifyContent: "center",
    alignItems: "center",
  },

  imageRules: { marginTop: 10, marginBottom: 10 },
  ruleText: { fontSize: 13, color: "#777" },

  input: {
    backgroundColor: "#f7f7f7",
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    fontSize: 15,
  },

  inputArea: { height: 100, textAlignVertical: "top" },

  counter: {
    fontSize: 12,
    color: "#888",
    alignSelf: "flex-end",
    marginTop: 4,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    alignItems: "center",
  },

  smallInfo: { fontSize: 13, color: "#777", marginTop: 4 },

  tagsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 12,
  },

  tag: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: "#eee",
    borderRadius: 18,
  },

  tagActive: { backgroundColor: "#111" },

  tagText: { color: "#444" },

  tagTextActive: { color: "#fff" },

  /* --- SERVE ATÉ --- */
  selectInput: {
    marginTop: 10,
    backgroundColor: "#f7f7f7",
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#e5e5e5",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  selectValue: {
    fontSize: 15,
    color: "#333",
  },

  row: { flexDirection: "row", gap: 12, marginTop: 10 },

  flex1: { flex: 1 },

  unitSelector: {
    width: 70,
    backgroundColor: "#f7f7f7",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  warningBox: {
    backgroundColor: "#fff7df",
    padding: 14,
    borderRadius: 10,
    marginTop: 25,
  },

  warningTitle: { fontSize: 16, fontWeight: "700" },

  warningText: { fontSize: 14, marginTop: 6 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },

  modalBox: {
    backgroundColor: "#fff",
    padding: 20,
    paddingBottom: 40,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },

  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 15 },

  modalItem: {
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  modalItemText: { fontSize: 16, color: "#333" },

  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#aaa",
  },

  radioActive: {
    backgroundColor: "#111",
    borderColor: "#111",
  },

  modalConfirm: {
    marginTop: 20,
    backgroundColor: "#111",
    paddingVertical: 14,
    borderRadius: 10,
  },

  modalConfirmText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
  },

  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    flexDirection: "row",
    padding: 18,
    borderTopWidth: 1,
    borderColor: "#eee",
  },

  backBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#eee",
    marginRight: 10,
    alignItems: "center",
  },

  nextBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#111",
    alignItems: "center",
  },

  backText: { fontSize: 16, fontWeight: "600" },

  nextText: { fontSize: 16, fontWeight: "600", color: "#fff" },
  pricePrefix: {
  fontSize: 18,
  fontWeight: "700",
  marginRight: 10,
  color: "#333",
},

});
