import React, { ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";

type Props = {
  title?: string;
  children: ReactNode;
};

export default function SettingsSection({ title, children }: Props) {
  return (
    <View style={styles.section}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: "100%",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 10,
  },
});
