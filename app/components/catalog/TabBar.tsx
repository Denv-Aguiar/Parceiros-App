import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function TabBar({ activeTab, onChange }) {
  return (
    <View style={styles.container}>
      
      {["Visão geral", "Produtos", "Complementos"].map((tab, index) => (
        <TouchableOpacity
          key={index}
          style={styles.tabButton}
          onPress={() => onChange(index)}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === index && styles.tabTextActive,
            ]}
          >
            {tab}
          </Text>

          {activeTab === index && <View style={styles.activeLine} />}
        </TouchableOpacity>
      ))}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginBottom: 16,
  },

  tabButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    position: "relative",
  },

  tabText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#888",
  },

  tabTextActive: {
    color: "#111",
    fontWeight: "700",
  },

  activeLine: {
    width: "60%",
    height: 3,
    backgroundColor: "#111",
    position: "absolute",
    bottom: -1,
    borderRadius: 2,
  },
});
