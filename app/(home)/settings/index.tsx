import React from "react";
import { View, ScrollView, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";
import SettingsCard from "../../components/settings/SettingsCard";
import SettingsSection from "../../components/settings/SettingsSection";

export default function SettingsScreen() {
  const router = useRouter();

  const cards = [
    { title: "Perfil da Loja", subtitle: "Editar foto, capa, nome e categoria", icon: <Feather name="user" size={22} color="#111" />, route: "/settings/profile" },
    { title: "Endereço", subtitle: "Gerenciar localização e ponto de referência", icon: <Feather name="map-pin" size={22} color="#111" />, route: "/settings/address" },
    { title: "Horários", subtitle: "Configurar abertura, fechamento e pausas", icon: <Feather name="clock" size={22} color="#111" />, route: "/settings/hours" },
    { title: "Entregas", subtitle: "Taxa do entregador, preparo e regras", icon: <Feather name="truck" size={22} color="#111" />, route: "/settings/delivery" },
    { title: "Configurações do App", subtitle: "Tema, idioma e preferências do app", icon: <Feather name="smartphone" size={22} color="#111" />, route: "/settings/app" },
    { title: "Pagamentos", subtitle: "Pix, dinheiro e dados bancários", icon: <Feather name="credit-card" size={22} color="#111" />, route: "/settings/payments" },
    { title: "Pedidos", subtitle: "Alertas, mensagens automáticas e SLA", icon: <Feather name="shopping-bag" size={22} color="#111" />, route: "/settings/orders" },
    { title: "Visibilidade", subtitle: "Abrir, fechar ou agendar", icon: <Feather name="eye" size={22} color="#111" />, route: "/settings/visibility" },
    { title: "Notificações", subtitle: "Sons e alertas da loja", icon: <Feather name="bell" size={22} color="#111" />, route: "/settings/notifications" },
    { title: "Segurança", subtitle: "Senha, e-mail e verificações", icon: <Feather name="shield" size={22} color="#111" />, route: "/settings/security" },
    { title: "Suporte", subtitle: "Ajuda e contato", icon: <Feather name="headphones" size={22} color="#111" />, route: "/settings/support" },
  ];

  return (
    <View style={styles.container}>
      <HeaderSettings />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Configurações da loja</Text>
        <Text style={styles.subtitle}>Organize todos os detalhes do seu painel em um só lugar.</Text>

        <SettingsSection>
          {cards.map((card) => (
            <SettingsCard
              key={card.route}
              icon={card.icon}
              title={card.title}
              subtitle={card.subtitle}
              onPress={() => router.push(card.route)}
            />
          ))}
        </SettingsSection>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  scroll: { paddingHorizontal: 16, paddingBottom: 32, paddingTop: 16 },
  title: { fontSize: 22, fontWeight: "900", color: "#0F172A", marginBottom: 6 },
  subtitle: { fontSize: 14, fontWeight: "600", color: "#6B7280", marginBottom: 18 },
});
