import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Modal,
  ActivityIndicator
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

/* ===== Máscara de CPF ===== */
function maskCPF(value: string) {
  return value
    .replace(/\D+/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
}

/* ===== Validação REAL ===== */
function cpfValido(cpf: string) {
  cpf = cpf.replace(/\D/g, "");
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(cpf[i]) * (10 - i);
  let dig1 = (soma * 10) % 11;
  if (dig1 === 10) dig1 = 0;
  if (dig1 !== Number(cpf[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(cpf[i]) * (11 - i);
  let dig2 = (soma * 10) % 11;
  if (dig2 === 10) dig2 = 0;
  if (dig2 !== Number(cpf[10])) return false;

  return true;
}

import { API_URL } from "../../config/api";

export default function Step5Final() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const { email, nome, telefone, tipo_usuario, categoria } = params;

  const estados = [
    "Acre", "Alagoas", "Amapá", "Amazonas", "Bahia", "Ceará",
    "Distrito Federal", "Espírito Santo", "Goiás", "Maranhão", "Mato Grosso",
    "Mato Grosso do Sul", "Minas Gerais", "Pará", "Paraíba", "Paraná",
    "Pernambuco", "Piauí", "Rio de Janeiro", "Rio Grande do Norte",
    "Rio Grande do Sul", "Rondônia", "Roraima", "Santa Catarina",
    "São Paulo", "Sergipe", "Tocantins"
  ];

  /* ===== CAMPOS ===== */
  const [cpf, setCpf] = useState("");
  const [cpfErro, setCpfErro] = useState(false);

  const [cep, setCep] = useState("");
  const [estado, setEstado] = useState("");
  const [rua, setRua] = useState("");
  const [numero, setNumero] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [nomeFantasia, setNomeFantasia] = useState("");

  const [concorda, setConcorda] = useState(false);

  /* ===== SENHA ===== */
  const [senha, setSenha] = useState("");
  const [confirmSenha, setConfirmSenha] = useState("");
  const senhaMinima = senha.length >= 6;
  const senhasIguais = senha === confirmSenha;

  /* ===== MODAL ===== */
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [buscarEstado, setBuscarEstado] = useState("");

  /* ===== LOADING ===== */
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);

  /* ===== BUSCAR CEP ===== */
  const buscarCep = async (texto) => {
    const value = texto.replace(/\D/g, "");
    setCep(texto);

    if (value.length < 8) return;

    setLoadingCep(true);

    try {
      const res = await fetch(`https://viacep.com.br/ws/${value}/json/`);
      const json = await res.json();

      if (json.erro) {
        Alert.alert("CEP inválido", "Não encontramos esse CEP.");
        setLoadingCep(false);
        return;
      }

      setRua(json.logradouro || "");
      setBairro(json.bairro || "");
      setCidade(json.localidade || "");
      setEstado(json.uf ? estados.find(e => e.startsWith(json.uf)) : "");

    } catch (e) {
      Alert.alert("Erro", "Não foi possível consultar o CEP.");
    }

    setLoadingCep(false);
  };

  /* ===== VALIDAÇÃO ===== */
  const cadastroValido =
    !cpfErro &&
    nomeFantasia &&
    cpf.length >= 14 &&
    estado &&
    cep &&
    rua &&
    numero &&
    bairro &&
    cidade &&
    senhaMinima &&
    senhasIguais &&
    concorda;

  /* ===== ENVIO ===== */
  const handleFinalizar = async () => {
    if (!cadastroValido) return;

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },

        body: JSON.stringify({
          nome,
          email,
          telefone,
          cpf,
          senha,
          tipo_usuario,
          categoria,
          nome_fantasia: nomeFantasia,
          estado,
          cidade,
          bairro,
          rua,
          numero,
          cep
        }),
      });

      const json = await response.json();

      if (!json.ok) {
        Alert.alert("Erro", json.error || "Falha ao cadastrar.");
        setLoading(false);
        return;
      }

      router.push("/register/sucesso");

    } catch (error) {
      Alert.alert("Erro", "Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.close}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Informações Finais</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Complete seu cadastro</Text>

        {/* CPF */}
        <Text style={styles.label}>CPF*</Text>
        <TextInput
          style={[styles.input, cpfErro && { borderColor: "#E30000", color: "#E30000" }]}
          placeholder="000.000.000-00"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={cpf}
          onChangeText={(v) => {
            const masked = maskCPF(v);
            setCpf(masked);
            setCpfErro(!cpfValido(masked));
          }}
        />

        {cpfErro && <Text style={styles.error}>CPF inválido</Text>}

        {/* NOME FANTASIA */}
        <Text style={styles.label}>Nome do negócio*</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Pizzaria Brasil"
          placeholderTextColor="#888"
          value={nomeFantasia}
          onChangeText={setNomeFantasia}
        />

        {/* CEP */}
        <Text style={styles.label}>CEP*</Text>
        <TextInput
          style={styles.input}
          placeholder="00000-000"
          placeholderTextColor="#888"
          keyboardType="numeric"
          value={cep}
          onChangeText={buscarCep}
        />

        {loadingCep && <ActivityIndicator size="small" color="#E30000" />}

        {/* RESTO DOS CAMPOS AUTOMÁTICOS */}
        <Text style={styles.label}>Rua*</Text>
        <TextInput
          style={styles.input}
          value={rua}
          onChangeText={setRua}
          placeholder="Rua"
          placeholderTextColor="#888"
        />

        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.input50]}
            placeholder="Número"
            placeholderTextColor="#888"
            value={numero}
            onChangeText={setNumero}
          />
          <TextInput
            style={[styles.input, styles.input50]}
            placeholder="Bairro"
            placeholderTextColor="#888"
            value={bairro}
            onChangeText={setBairro}
          />
        </View>

        <Text style={styles.label}>Cidade*</Text>
        <TextInput
          style={styles.input}
          value={cidade}
          onChangeText={setCidade}
          placeholder="Cidade"
          placeholderTextColor="#888"
        />

        {/* ESTADO */}
        <Text style={styles.label}>Estado*</Text>
        <TouchableOpacity
          style={styles.selectBox}
          onPress={() => setShowEstadoModal(true)}
        >
          <Text style={estado ? styles.selectText : styles.placeholder}>
            {estado || "Selecionar Estado"}
          </Text>
        </TouchableOpacity>

        {/* MODAL DE ESTADO */}
        <Modal visible={showEstadoModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Selecione o Estado</Text>

              <TextInput
                style={styles.modalSearch}
                placeholder="Buscar estado..."
                placeholderTextColor="#aaa"
                value={buscarEstado}
                onChangeText={setBuscarEstado}
              />

              <ScrollView style={{ maxHeight: 300 }}>
                {estados
                  .filter((e) =>
                    e.toLowerCase().includes(buscarEstado.toLowerCase())
                  )
                  .map((e) => (
                    <TouchableOpacity
                      key={e}
                      style={styles.modalItem}
                      onPress={() => {
                        setEstado(e);
                        setShowEstadoModal(false);
                      }}
                    >
                      <Text style={styles.modalItemText}>{e}</Text>
                    </TouchableOpacity>
                  ))}
              </ScrollView>

              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => setShowEstadoModal(false)}
              >
                <Text style={styles.modalButtonText}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* SENHAS */}
        <Text style={styles.label}>Criar Senha*</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Digite sua senha"
          value={senha}
          onChangeText={setSenha}
          placeholderTextColor="#888"
        />

        <Text style={styles.label}>Confirmar Senha*</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          placeholder="Repita sua senha"
          value={confirmSenha}
          onChangeText={setConfirmSenha}
          placeholderTextColor="#888"
        />

        {/* TERMOS */}
        <View style={styles.checkboxRow}>
          <TouchableOpacity
            onPress={() => setConcorda(!concorda)}
            style={[styles.checkbox, concorda && styles.checkboxChecked]}
          >
            {concorda && <Text style={styles.checkMark}>✔</Text>}
          </TouchableOpacity>

          <Text style={styles.checkboxText}>
            Concordo com os{" "}
            <Text style={styles.link}>Termos de Serviço</Text>
          </Text>
        </View>
      </ScrollView>

      {/* BOTÃO FINAL */}
      <View style={styles.footer}>
        <TouchableOpacity
          disabled={!cadastroValido || loading}
          style={[styles.button, (!cadastroValido || loading) && { opacity: 0.4 }]}
          onPress={handleFinalizar}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Finalizar Cadastro</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ==== ESTILOS MANTIDOS DO SEU DESIGN ORIGINAL ==== */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    height: 60,
    paddingTop: 10,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  close: { fontSize: 32, fontWeight: "900", color: "#E30000" },
  headerTitle: { fontSize: 18, fontWeight: "800" },
  content: { padding: 20, paddingBottom: 200 },
  title: { fontSize: 24, fontWeight: "900", marginBottom: 10 },
  label: { fontSize: 16, fontWeight: "700", marginTop: 20 },
  input: {
    height: 55,
    backgroundColor: "#f4f4f4",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 15,
    marginTop: 6,
    fontSize: 16,
  },
  error: { color: "#E30000", marginTop: 5, fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between" },
  input50: { width: "48%" },
  selectBox: {
    height: 55,
    backgroundColor: "#f4f4f4",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 15,
    justifyContent: "center",
    marginTop: 6,
  },
  selectText: { fontSize: 16, fontWeight: "700" },
  placeholder: { fontSize: 16, color: "#777" },
  checkboxRow: {
    flexDirection: "row",
    marginTop: 25,
    alignItems: "center",
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#E30000",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxChecked: { backgroundColor: "#E30000" },
  checkMark: { color: "#fff", fontWeight: "900", fontSize: 15 },
  checkboxText: { fontSize: 15 },
  link: { color: "#E30000", textDecorationLine: "underline", fontWeight: "800" },
  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 20,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#E30000",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 22,
    elevation: 25,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 15,
  },
  modalSearch: {
    height: 50,
    borderRadius: 12,
    backgroundColor: "#f1f1f1",
    paddingHorizontal: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 15,
  },
  modalItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  modalItemText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#333",
  },
  modalButton: {
    backgroundColor: "#E30000",
    marginTop: 15,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
});
