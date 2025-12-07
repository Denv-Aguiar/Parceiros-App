import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import { Feather } from "@expo/vector-icons";

interface Props {
  formData: any;
  addonGroupsList: any[];
  onBack: () => void;
  onSubmit: () => void;
}

export default function Step4Review({
  formData,
  addonGroupsList,
  onBack,
  onSubmit,
}: Props) {
  const imageUri =
    typeof formData.image === "string"
      ? formData.image
      : formData.image?.uri || null;

  const selectedGroups =
    addonGroupsList?.filter((g) => formData.addonGroups?.includes(g.id)) || [];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Feather name="image" size={40} color="#aaa" />
          </View>
        )}

        <Text style={styles.title}>Revisar dados</Text>
        <Text style={styles.subtitle}>
          Confira as informações do seu produto antes de finalizar.
        </Text>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Sobre o produto</Text>

          <Item label="Nome" value={formData.name || "—"} />
          <Item label="Descrição" value={formData.description || "—"} />
          <Item label="Preço" value={formData.price ? `R$ ${formData.price}` : "—"} />
          <Item label="Tipo" value={formData.type || "—"} />
          <Item label="Serve até" value={formData.serve || "—"} />

          <Item
            label="Peso"
            value={
              formData.weight
                ? `${formData.weight}${formData.weightUnit || "g"}`
                : "—"
            }
          />

          <Item label="Em destaque" value={formData.featured ? "Sim" : "Não"} />

          <Item
            label="Controla estoque"
            value={formData.stockControl ? "Sim" : "Não"}
          />
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Restrições alimentares</Text>

          {formData.tags?.length ? (
            formData.tags.map((tag) => (
              <Text key={tag} style={styles.tagItem}>
                • {tag}
              </Text>
            ))
          ) : (
            <Text style={styles.empty}>Nenhuma restrição</Text>
          )}
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Informações de bebidas</Text>

          {formData.drinks?.length ? (
            formData.drinks.map((d) => (
              <Text key={d} style={styles.tagItem}>
                • {d}
              </Text>
            ))
          ) : (
            <Text style={styles.empty}>Nenhum detalhe informado</Text>
          )}
        </View>

        <View style={styles.block}>
          <Text style={styles.blockTitle}>Grupos de complementos</Text>

          {selectedGroups.length ? (
            selectedGroups.map((g) => (
              <Text key={g.id} style={styles.tagItem}>
                • {g.name}
              </Text>
            ))
          ) : (
            <Text style={styles.empty}>Nenhum grupo selecionado</Text>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.finishBtn} onPress={onSubmit}>
          <Text style={styles.finishText}>Cadastrar produto</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Item({ label, value }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.itemLabel}>{label}</Text>
      <Text style={styles.itemValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 80,
    backgroundColor: "#fff",
  },
  photo: {
    width: "100%",
    height: 220,
    resizeMode: "cover",
    marginBottom: 20,
  },
  photoPlaceholder: {
    width: "100%",
    height: 220,
    backgroundColor: "#f1f1f1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    paddingHorizontal: 20,
  },
  subtitle: {
    color: "#666",
    fontSize: 14,
    marginTop: 6,
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  block: {
    backgroundColor: "#f7f7f7",
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    marginHorizontal: 20,
  },
  blockTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 14,
    color: "#111",
  },
  itemLabel: {
    opacity: 0.6,
    fontSize: 13,
  },
  itemValue: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 2,
  },
  empty: {
    fontSize: 14,
    color: "#777",
  },
  tagItem: {
    fontSize: 15,
    marginBottom: 4,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    padding: 18,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#e5e5e5",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: -2 },
    elevation: 8,
  },
  backBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#f7f7f7",
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  finishBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  backText: { fontSize: 16, fontWeight: "600" },
  finishText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
});
