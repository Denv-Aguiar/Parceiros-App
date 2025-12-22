import React from "react";
import { View, ScrollView, StyleSheet, Text } from "react-native";

import HeaderSettings from "../../components/settings/HeaderSettings";

type Props = {
  title: string;
  description: string;
};

function ScreenBase({ title, description }: Props) {
  return (
    <View style={styles.container}>
      <HeaderSettings title="Configurações" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>{title}</Text>
        <Text style={styles.description}>{description}</Text>

        <View style={styles.placeholder}>
          <Text style={styles.placeholderTitle}>Área em construção</Text>
          <Text style={styles.placeholderText}>Inclua aqui os blocos e formulários desta seção.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { paddingHorizontal: 16, paddingBottom: 32, paddingTop: 16 },
  pageTitle: { fontSize: 22, fontWeight: "900", color: "#0F172A", marginBottom: 6 },
  description: { fontSize: 14, fontWeight: "600", color: "#6B7280", marginBottom: 16 },
  placeholder: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
  },
  placeholderTitle: { fontSize: 15, fontWeight: "800", color: "#111827", marginBottom: 6 },
  placeholderText: { fontSize: 13, fontWeight: "600", color: "#6B7280" },
});

export default ScreenBase;
