import React, { useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

// ⬇ Importação do contexto (a única mudança funcional)
import { CatalogContext } from "../../../context/CatalogContext";

interface Props {
  formData: any;
  setFormData: (data: any) => void;
  onNext: () => void;
  onBack: () => void;
}

export default function Step1Type({ formData, setFormData, onNext, onBack }: Props) {

  // ⬇ Step 1 agora tem acesso ao contexto (para uso futuro)
  const catalog = useContext(CatalogContext);

  const selectedType = formData.type;

  function select(type: string) {
    setFormData({ ...formData, type });
  }

  return (
    <View style={styles.container}>

      {/* TÍTULO */}
      <Text style={styles.sectionTitle}>Criar produto</Text>
      <Text style={styles.subText}>Escolha o tipo do produto</Text>

      {/* ========= PREPARADO ========= */}
      <TouchableOpacity
        style={[styles.card, selectedType === "preparado" && styles.cardSelected]}
        onPress={() => select("preparado")}
      >
        <View style={styles.iconBox}>
          <Feather name="coffee" size={32} color="#222" />
        </View>

        <View style={styles.textBox}>
          <Text style={styles.cardTitle}>Preparado</Text>
          <Text style={styles.cardDesc}>
            Produtos feitos pela sua loja, como marmitas, bolos, lanches etc.
          </Text>
        </View>

        <View style={styles.radioBox}>
          <View
            style={[
              styles.radio,
              selectedType === "preparado" && styles.radioActive,
            ]}
          />
        </View>
      </TouchableOpacity>

      {/* ========= INDUSTRIALIZADO ========= */}
      <TouchableOpacity
        style={[
          styles.card,
          selectedType === "industrializado" && styles.cardSelected,
        ]}
        onPress={() => select("industrializado")}
      >
        <View style={styles.iconBox}>
          <Feather name="barcode" size={32} color="#222" />
        </View>

        <View style={styles.textBox}>
          <Text style={styles.cardTitle}>Industrializado</Text>
          <Text style={styles.cardDesc}>
            Produtos prontos que sua loja não produz, como chocolates,
            refrigerantes e etc.
          </Text>
        </View>

        <View style={styles.radioBox}>
          <View
            style={[
              styles.radio,
              selectedType === "industrializado" && styles.radioActive,
            ]}
          />
        </View>
      </TouchableOpacity>

      {/* ========= COMBOS ========= */}
      <View style={[styles.card, styles.disabledCard]}>
        <View style={styles.disabledTag}>
          <Text style={styles.disabledTagText}>Apenas pelo Portal do Parceiro</Text>
        </View>

        <View style={styles.iconBox}>
          <Feather name="package" size={32} color="#aaa" />
        </View>

        <View style={styles.textBox}>
          <Text style={[styles.cardTitle, styles.disabledText]}>Combos</Text>
          <Text style={[styles.cardDesc, styles.disabledText]}>
            Grupo de produtos, como lanche + acompanhamento + bebida
          </Text>
        </View>

        <View style={styles.radioBox}>
          <View style={[styles.radio, styles.radioDisabled]} />
        </View>
      </View>

      {/* BOTÕES */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>Voltar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.nextBtn,
            !selectedType && { opacity: 0.5 },
          ]}
          disabled={!selectedType}
          onPress={onNext}
        >
          <Text style={styles.nextText}>Continuar</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },

  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 6,
  },

  subText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 18,
  },

  card: {
    flexDirection: "row",
    borderWidth: 1.5,
    borderColor: "#ddd",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    alignItems: "center",
  },

  cardSelected: {
    borderColor: "#111",
    backgroundColor: "#f9f9f9",
  },

  disabledCard: {
    opacity: 0.5,
  },

  disabledText: {
    color: "#999",
  },

  iconBox: {
    width: 50,
    alignItems: "center",
  },

  textBox: {
    flex: 1,
    paddingHorizontal: 10,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
    color: "#222",
  },

  cardDesc: {
    fontSize: 14,
    color: "#555",
  },

  radioBox: {
    width: 30,
    alignItems: "center",
  },

  radio: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderRadius: 10,
    borderColor: "#bbb",
  },

  radioActive: {
    backgroundColor: "#111",
    borderColor: "#111",
  },

  radioDisabled: {
    backgroundColor: "#ddd",
    borderColor: "#ccc",
  },

  disabledTag: {
    position: "absolute",
    top: -10,
    left: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: "#ddd",
    borderRadius: 6,
  },

  disabledTagText: {
    fontSize: 10,
    color: "#555",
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

  backText: {
    fontSize: 16,
    fontWeight: "600",
  },

  nextText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
});
