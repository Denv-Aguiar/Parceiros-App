import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface Props {
  step: number;
  total: number;
}

export default function HeaderProgress({ step, total }: Props) {
  return (
    <View style={styles.container}>
      {/* Título */}
      <Text style={styles.title}>Criar produto</Text>

      {/* Indicador de passos */}
      <View style={styles.stepsRow}>
        {Array.from({ length: total }).map((_, index) => {
          const active = index + 1 <= step;
          return (
            <View
              key={index}
              style={[
                styles.stepBar,
                active ? styles.stepActive : styles.stepInactive,
              ]}
            />
          );
        })}
      </View>

      {/* Contador 1 de 4 */}
      <Text style={styles.counter}>{step} de {total}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 10,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
    marginBottom: 10,
  },

  title: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
    color: "#111",
  },

  stepsRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 8,
  },

  stepBar: {
    width: 40,
    height: 4,
    borderRadius: 4,
    marginHorizontal: 4,
  },

  stepActive: {
    backgroundColor: "#111",
  },

  stepInactive: {
    backgroundColor: "#ddd",
  },

  counter: {
    textAlign: "center",
    fontSize: 12,
    color: "#444",
    marginBottom: 5,
  },
});
