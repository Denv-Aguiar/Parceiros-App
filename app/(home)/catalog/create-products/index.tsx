import React, { useContext, useEffect, useMemo, useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import HeaderProgress from "./HeaderProgress";
import Step1Type from "./Step1Type";
import Step2Info from "./Step2Info";
import Step3Addons from "./Step3Addons";
import Step4Review from "./Step4Review";
import { CatalogContext } from "../../../context/CatalogContext";

type Props = {
  categoryId?: number | string | null;
};

export default function CreateProductScreen({ categoryId }: Props) {
  const router = useRouter();
  const { createProduct, addonGroups, loadAddonGroups, loadProducts } = useContext(CatalogContext);

  const normalizedCategory = useMemo(() => {
    if (!categoryId) return null;
    const num = Number(categoryId);
    return Number.isNaN(num) ? null : num;
  }, [categoryId]);

  const [formData, setFormData] = useState({
    category_id: normalizedCategory,
    type: "",
    name: "",
    description: "",
    price: "",
    image: "",
    tags: [],
    featured: false,
    stockControl: false,
    stockQty: "",
    serve: "",
    peopleServe: "",
    weight: "",
    weightUnit: "g",
    addonGroups: [],
  });

  const [step, setStep] = useState(1);

  useEffect(() => {
    loadAddonGroups();
  }, []);

  useEffect(() => {
    if (normalizedCategory) {
      setFormData((prev) => ({ ...prev, category_id: normalizedCategory }));
    }
  }, [normalizedCategory]);

  function nextStep() {
    if (step < 4) setStep(step + 1);
  }

  function prevStep() {
    if (step > 1) return setStep(step - 1);
    router.back();
  }

  async function onSubmit() {
    try {
      console.log("Enviando produto:", formData);
      if (!formData.category_id) {
        Alert.alert("Selecione uma categoria", "Volte e escolha uma categoria para o produto.");
        return;
      }

      const payload = {
        ...formData,
        price: formData.price || "0",
        stockQty: formData.stockControl ? formData.stockQty || 0 : null,
      };

      await createProduct(payload);

      // ⬇ Recarrega os produtos se existir a função
      if (typeof loadProducts === "function") {
        await loadProducts();
      }

      // ⬇ Navega diretamente para o catálogo
      router.push("/catalog");

    } catch (err) {
      console.log("Erro ao cadastrar produto:", err);
      Alert.alert("Erro", "Não foi possível salvar o produto. Tente novamente.");
    }
  }

  function renderStep() {
    switch (step) {
      case 1:
        return (
          <Step1Type
            formData={formData}
            setFormData={setFormData}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 2:
        return (
          <Step2Info
            formData={formData}
            setFormData={setFormData}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 3:
        return (
          <Step3Addons
            formData={formData}
            setFormData={setFormData}
            onNext={nextStep}
            onBack={prevStep}
          />
        );
      case 4:
        return (
          <Step4Review
            formData={formData}
            addonGroupsList={addonGroups}
            onBack={prevStep}
            onSubmit={onSubmit}
          />
        );
      default:
        return null;
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderProgress step={step} total={4} />
      <View style={{ flex: 1 }}>{renderStep()}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});
