import React, { useMemo, useState } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Modal,
  Linking,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Feather } from "@expo/vector-icons";

import HeaderSettings from "../../components/settings/HeaderSettings";

type TicketForm = {
  subject: string;
  category: string;
  description: string;
  image: string | null;
};

const faqQuestions = [
  "Como editar meu cardápio?",
  "Como alterar foto e nome da loja?",
  "Por que meu pedido não aparece?",
  "Como calcular entrega?",
  "Problemas com pagamento",
  "Como falar com o suporte?",
];

const faqAnswers = [
  "Acesse Catalogo > escolha o item > editar. Salve e atualize para refletir no app.",
  "Vá em Configurações > Perfil da Loja, altere foto e nome e salve.",
  "Verifique se a loja está aberta e se há conexão. Se persistir, abra um chamado.",
  "Defina taxa fixa ou por raio na seção de Entregas nas Configurações.",
  "Confirme cadastro de pagamento e consulte pendências em Financeiro.",
  "Use o WhatsApp de suporte ou abra um chamado detalhando o problema.",
];

const mockTickets = [
  { id: 124, status: "Em andamento", description: "Problema ao receber pedidos." },
  { id: 125, status: "Resolvido", description: "Dúvida sobre taxas." },
  { id: 126, status: "Aguardando resposta", description: "App travou ao abrir cardápio." },
];

const categories = ["Pedidos", "Pagamentos", "Entrega", "Cadastro", "Cardápio", "App travando", "Outro"];
const statusColor: Record<string, string> = {
  "Em andamento": "#F59E0B",
  Resolvido: "#10B981",
  "Aguardando resposta": "#6B7280",
};

export default function SupportSettingsScreen() {
  const [ticket, setTicket] = useState<TicketForm>({
    subject: "",
    category: "",
    description: "",
    image: null,
  });
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [ticketOpen, setTicketOpen] = useState<number | null>(null);

  const categoryChips = useMemo(() => categories, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Precisamos de acesso às fotos para anexar uma imagem.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets?.length) {
      setTicket((prev) => ({ ...prev, image: result.assets[0].uri }));
    }
  };

  const validateTicket = () => {
    if (!ticket.subject.trim() || !ticket.category.trim() || ticket.description.trim().length < 10) {
      Alert.alert("Preencha todos os campos obrigatórios.");
      return false;
    }
    return true;
  };

  const handleSendTicket = () => {
    if (!validateTicket()) return;
    console.log("Chamado enviado (mock):", ticket);
    Alert.alert("Chamado enviado com sucesso!");
    setTicket({ subject: "", category: "", description: "", image: null });
  };

  const openWhatsApp = () => {
    Linking.openURL("https://wa.me/5581999999999");
  };

  return (
    <View style={styles.container}>
      <HeaderSettings title="Suporte" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Suporte</Text>
        <Text style={styles.description}>Encontre respostas, abra chamados e fale direto com nosso time.</Text>

        {/* FAQ */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="help-circle" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Ajuda Rápida</Text>
            </View>
          </View>
          {faqQuestions.map((q, i) => (
            <TouchableOpacity key={q} style={styles.faqRow} onPress={() => setFaqOpen(i)}>
              <Text style={styles.rowLabel}>{q}</Text>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Contato Direto */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="message-circle" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Contato Direto</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.linkBtn} onPress={openWhatsApp}>
            <Feather name="smartphone" size={16} color="#EA1D2C" />
            <Text style={styles.linkText}>Falar no WhatsApp</Text>
          </TouchableOpacity>
          <Text style={styles.helperText}>E-mail: suporte@tuppanapp.com</Text>
          <Text style={styles.helperText}>Horário: 08h às 22h – Todos os dias</Text>
        </View>

        {/* Abrir Chamado */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="alert-circle" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Abrir Chamado</Text>
            </View>
          </View>
          <LabeledInput
            label="Assunto"
            value={ticket.subject}
            onChangeText={(t) => setTicket((prev) => ({ ...prev, subject: t }))}
          />
          <Text style={styles.fieldLabel}>Categoria</Text>
          <View style={styles.chipRow}>
            {categoryChips.map((cat) => {
              const active = ticket.category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setTicket((prev) => ({ ...prev, category: cat }))}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={styles.fieldLabel}>Descrição</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Descreva o problema com detalhes."
            placeholderTextColor="#9CA3AF"
            value={ticket.description}
            onChangeText={(t) => setTicket((prev) => ({ ...prev, description: t }))}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          <TouchableOpacity style={styles.attachBtn} onPress={pickImage} activeOpacity={0.9}>
            <Feather name="paperclip" size={16} color="#EA1D2C" />
            <Text style={styles.linkText}>Anexar imagem</Text>
          </TouchableOpacity>
          {ticket.image && (
            <View style={styles.previewBox}>
              <Image source={{ uri: ticket.image }} style={styles.previewImg} />
              <Text style={styles.previewText}>Pré-visualização</Text>
            </View>
          )}
          <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.9} onPress={handleSendTicket}>
            <Text style={styles.primaryText}>Enviar Chamado</Text>
          </TouchableOpacity>
        </View>

        {/* Meus Chamados */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="inbox" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Meus Chamados</Text>
            </View>
          </View>
          {mockTickets.map((item) => (
            <TouchableOpacity key={item.id} style={styles.ticketRow} onPress={() => setTicketOpen(item.id)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ticketId}>#{item.id}</Text>
                <Text style={styles.ticketDesc}>{item.description}</Text>
              </View>
              <View style={[styles.statusTag, { backgroundColor: `${statusColor[item.status] ?? "#E5E7EB"}22`, borderColor: statusColor[item.status] ?? "#E5E7EB" }]}>
                <Text style={[styles.statusText, { color: statusColor[item.status] ?? "#111" }]}>{item.status}</Text>
              </View>
              <Feather name="chevron-right" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Sobre o App */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.rowAlign}>
              <Feather name="info" size={16} color="#6B7280" />
              <Text style={styles.cardTitle}>Sobre o Tuppan-App</Text>
            </View>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Tuppan-App Parceiros</Text>
            <Text style={styles.infoText}>Versão: 1.0.0</Text>
            <Text style={styles.infoText}>Plataforma oficial para lojistas gerenciarem sua operação.</Text>
            <View style={styles.linkList}>
              <Text style={styles.linkItem}>Termos de uso</Text>
              <Text style={styles.linkItem}>Política de privacidade</Text>
              <Text style={styles.linkItem}>Instagram oficial</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.saveBtn} activeOpacity={0.9} onPress={() => console.log("Suporte (mock):", ticket)}>
          <Text style={styles.saveText}>Salvar alterações</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal FAQ */}
      <Modal transparent visible={faqOpen !== null} animationType="fade" onRequestClose={() => setFaqOpen(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{faqOpen !== null ? faqQuestions[faqOpen] : ""}</Text>
              <TouchableOpacity onPress={() => setFaqOpen(null)}>
                <Feather name="x" size={18} color="#111" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalText}>{faqOpen !== null ? faqAnswers[faqOpen] : ""}</Text>
          </View>
        </View>
      </Modal>

      {/* Modal Ticket */}
      <Modal transparent visible={ticketOpen !== null} animationType="fade" onRequestClose={() => setTicketOpen(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chamado #{ticketOpen ?? ""}</Text>
              <TouchableOpacity onPress={() => setTicketOpen(null)}>
                <Feather name="x" size={18} color="#111" />
              </TouchableOpacity>
            </View>
            {ticketOpen !== null && (
              <>
                <Text style={styles.modalText}>{mockTickets.find((t) => t.id === ticketOpen)?.description}</Text>
                <Text style={[styles.statusText, { marginTop: 8 }]}>
                  Status: {mockTickets.find((t) => t.id === ticketOpen)?.status}
                </Text>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

type LabeledInputProps = { label: string; value: string; onChangeText: (t: string) => void };
function LabeledInput({ label, value, onChangeText }: LabeledInputProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={label}
        placeholderTextColor="#9CA3AF"
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { paddingHorizontal: 16, paddingBottom: 40, paddingTop: 16, gap: 14 },
  pageTitle: { fontSize: 22, fontWeight: "900", color: "#0F172A", marginBottom: 4 },
  description: { fontSize: 14, fontWeight: "600", color: "#6B7280", marginBottom: 6 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EDEDED",
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowAlign: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: "800", color: "#111827" },
  faqRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10 },
  rowLabel: { fontSize: 15, fontWeight: "700", color: "#111827" },
  helperText: { color: "#6B7280", fontSize: 13, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#EDEDED",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111827",
    backgroundColor: "#FFFFFF",
  },
  textArea: { minHeight: 100 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#FFFFFF",
  },
  chipActive: { borderColor: "#EA1D2C", backgroundColor: "#FFF5F5" },
  chipText: { color: "#374151", fontWeight: "700" },
  chipTextActive: { color: "#EA1D2C" },
  attachBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  linkBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  linkText: { color: "#EA1D2C", fontWeight: "800" },
  previewBox: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 8,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    gap: 6,
  },
  previewImg: { width: "100%", height: 140, borderRadius: 10, backgroundColor: "#E5E7EB" },
  previewText: { color: "#6B7280", fontWeight: "700" },
  ticketRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
  },
  ticketId: { fontWeight: "900", color: "#111827", fontSize: 14 },
  ticketDesc: { color: "#374151", fontWeight: "600" },
  statusTag: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 6,
  },
  statusText: { fontWeight: "800", fontSize: 12 },
  infoBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    gap: 6,
  },
  infoTitle: { fontWeight: "800", fontSize: 15, color: "#111827" },
  infoText: { color: "#374151", fontWeight: "600" },
  linkList: { gap: 4 },
  linkItem: { color: "#EA1D2C", fontWeight: "800" },
  primaryBtn: {
    marginTop: 8,
    backgroundColor: "#EA1D2C",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryText: { color: "#FFFFFF", fontWeight: "800", fontSize: 15 },
  saveBtn: {
    marginTop: 6,
    backgroundColor: "#EA1D2C",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  saveText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  modalTitle: { fontWeight: "900", fontSize: 16, color: "#111827" },
  modalText: { color: "#374151", fontWeight: "600" },
});
