import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { Feather } from "@expo/vector-icons";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { API_URL, API_ORIGIN, normalizeUrl } from "../../config/api";
import { Order, OrderStatus, getStatusMeta } from "../../components/orders/StatusMeta";
import { LinearGradient } from "expo-linear-gradient";

const formatCurrency = (value: number | string | null | undefined) => {
  const num = Number(value || 0);
  return `R$ ${num.toFixed(2).replace(".", ",")}`;
};

const formatHour = (value?: string | null) => {
  if (!value) return "--";
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

const formatDate = (value?: string | null) => {
  if (!value) return "--";
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const mapOrderDetail = (order: any): Order => {
  return {
    id: String(order.id ?? order.code ?? Math.random()),
    code: order.code || String(order.id || ""),
    customer: order.customer || order.customer_name || "Cliente",
    total: formatCurrency(order.total || order.total_amount),
    status: (order.status || "novo") as OrderStatus,
    bucket: (["hoje", "ontem", "7d"].includes(order.bucket) ? order.bucket : "hoje") as Order["bucket"],
    placedAt: formatHour(order.placedAt || order.placed_at),
    slaMinutes: Number(order.slaMinutes ?? order.sla_minutes ?? 0),
    eta: order.eta || order.eta_at ? formatHour(order.eta || order.eta_at) : undefined,
    deliveryMethod: (order.deliveryMethod || order.delivery_method || "entrega") as Order["deliveryMethod"],
    payment: order.payment || order.payment_method || "N/I",
    address: order.address || order.address_line || "",
    items: Array.isArray(order.items)
      ? order.items.map((item: any) => ({
          name: item.name,
          qty: item.qty,
          note: item.note,
          price: formatCurrency(item.unit_price || item.price),
        }))
      : [],
    timeline: Array.isArray(order.timeline || order.events)
      ? (order.timeline || order.events).map((e: any) => ({
          label: e.label || e.status || "Status",
          time: e.time || formatHour(e.occurred_at),
          done: e.done ?? true,
        }))
      : [],
  };
};

export default function OrderDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderRaw, setOrderRaw] = useState<any>(null); // Dados brutos do pedido para acessar taxas
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [imageError, setImageError] = useState(false);
  const hasLoadedRef = useRef(false);

  const api = useMemo(() => {
    return axios.create({
      baseURL: API_URL,
      timeout: 15000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }, [token]);

  const loadOrder = useCallback(async () => {
    if (!id || !token) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/${id}`);
      console.log("📦 Dados do pedido recebidos:", JSON.stringify(data, null, 2));
      setOrderRaw(data); // Salva dados brutos para acessar taxas
      setOrder(mapOrderDetail(data));
      setImageError(false); // Reset erro de imagem ao carregar novo pedido
    } catch (err) {
      console.log("Erro ao carregar pedido:", err);
      Alert.alert("Erro", "Não foi possível carregar os detalhes do pedido.");
      router.back();
    } finally {
      setLoading(false);
    }
  }, [id, token, api, router]);

  useFocusEffect(
    useCallback(() => {
      if (!hasLoadedRef.current && id && token) {
        hasLoadedRef.current = true;
        loadOrder();
      }
      return () => {
        hasLoadedRef.current = false;
      };
    }, [id, token, loadOrder])
  );

  // Calcula a foto do cliente usando useMemo para evitar recálculos desnecessários
  // IMPORTANTE: Este hook deve ser chamado ANTES de qualquer early return
  const customerPhoto = useMemo(() => {
    if (!orderRaw) {
      return null;
    }
    
    // Tenta buscar a foto do cliente através do objeto client retornado pelo backend
    if (orderRaw.client) {
      let imageUrl: string | null = null;
      
      // Prioriza profile_image_url (já vem formatado do backend)
      if (orderRaw.client.profile_image_url) {
        imageUrl = orderRaw.client.profile_image_url;
      }
      // Se tiver profile_image mas não profile_image_url, constrói a URL
      else if (orderRaw.client.profile_image) {
        const profileImage = orderRaw.client.profile_image;
        
        // Se já é uma URL completa, usa ela
        if (profileImage.startsWith("http://") || profileImage.startsWith("https://")) {
          imageUrl = profileImage;
        }
        // Se começa com /, adiciona API_ORIGIN
        else if (profileImage.startsWith("/")) {
          imageUrl = `${API_ORIGIN}${profileImage}`;
        }
        // Se não começa com /, adiciona / antes
        else {
          imageUrl = `${API_ORIGIN}/${profileImage}`;
        }
      }
      
      // Se encontrou uma URL, normaliza ela para garantir que use a origem correta
      if (imageUrl) {
        // Se a URL retornada pelo backend tem um host diferente do API_ORIGIN,
        // substitui pelo API_ORIGIN para evitar problemas de conexão
        try {
          const urlObj = new URL(imageUrl);
          const apiOriginObj = new URL(API_ORIGIN);
          
          // Se o host é diferente, substitui pelo API_ORIGIN
          if (urlObj.host !== apiOriginObj.host) {
            // Extrai o caminho da URL original
            const path = urlObj.pathname;
            // Reconstrói usando API_ORIGIN
            imageUrl = `${API_ORIGIN}${path}`;
            console.log("🔄 URL normalizada (host diferente):", imageUrl);
          }
        } catch (e) {
          // Se não conseguir fazer parse, tenta normalizar de outra forma
          if (imageUrl.startsWith("http")) {
            // Extrai o caminho se possível
            const match = imageUrl.match(/\/uploads\/.*$/);
            if (match) {
              imageUrl = `${API_ORIGIN}${match[0]}`;
              console.log("🔄 URL reconstruída usando API_ORIGIN:", imageUrl);
            }
          }
        }
        
        console.log("✅ Foto do cliente encontrada:", imageUrl);
        return imageUrl;
      }
    }
    
    // Log de debug apenas quando não encontrar
    console.log("⚠️ Foto do cliente não encontrada. orderRaw.client:", orderRaw.client);
    
    return null;
  }, [orderRaw, API_ORIGIN]);

  // Debug: log da foto do cliente quando orderRaw mudar
  useEffect(() => {
    if (orderRaw) {
      console.log("📸 DEBUG - Dados do cliente no pedido:", {
        hasClient: !!orderRaw?.client,
        clientId: orderRaw?.client?.id,
        clientName: orderRaw?.client?.name,
        profileImageUrl: orderRaw?.client?.profile_image_url,
        customerPhoto: customerPhoto,
      });
    }
  }, [orderRaw, customerPhoto]);

  const updateOrderStatus = async (newStatus: OrderStatus) => {
    console.log("🔄 updateOrderStatus chamado com:", newStatus);
    console.log("🔄 order:", order?.id, order?.status);
    console.log("🔄 token:", token ? "existe" : "não existe");
    
    if (!order || !token) {
      console.log("❌ Não pode atualizar: order ou token ausente");
      if (Platform.OS === "web") {
        if (typeof window !== "undefined") {
          window.alert("Erro: Não foi possível atualizar o status. Tente novamente.");
        }
      } else {
        Alert.alert("Erro", "Não foi possível atualizar o status. Tente novamente.");
      }
      return;
    }

    const statusLabels: Record<OrderStatus, string> = {
      novo: "Novo pedido",
      preparando: "Preparando",
      "a-caminho": "A caminho",
      entregue: "Entregue",
      cancelado: "Cancelado",
    };

    // Função que executa a atualização
    const performUpdate = async () => {
      console.log("✅ Usuário confirmou. Iniciando atualização...");
      setUpdating(true);
      try {
        console.log("🔍 Atualizando status do pedido:", id);
        console.log("🔍 Tipo do ID:", typeof id);
        console.log("🔍 Novo status:", newStatus);
        console.log("🔍 URL completa:", `${API_URL}/orders/${id}/status`);
        console.log("🔍 Payload:", JSON.stringify({ status: newStatus }));
        
        // Usa PATCH (rota aceita apenas PATCH)
        const response = await api.patch(`/orders/${id}/status`, { status: newStatus });
        console.log("✅ PATCH bem-sucedido");
        console.log("✅ Resposta da API:", response.data);
        
        // Atualiza o estado imediatamente com o novo status para feedback visual rápido
        if (order) {
          const updatedOrder = { ...order, status: newStatus };
          setOrder(updatedOrder);
          console.log("✅ Estado do pedido atualizado localmente para:", newStatus);
          
          // Atualiza também orderRaw se existir
          if (orderRaw) {
            const updatedOrderRaw = { ...orderRaw, status: newStatus };
            setOrderRaw(updatedOrderRaw);
          }
        }
        
        // Sucesso - mostra mensagem
        if (Platform.OS === "web") {
          if (typeof window !== "undefined") {
            window.alert("Status do pedido atualizado com sucesso!");
          }
        } else {
          Alert.alert("Sucesso", "Status do pedido atualizado com sucesso!");
        }
        
        // Recarrega os dados completos do pedido do servidor para garantir sincronização
        console.log("🔄 Recarregando pedido do servidor...");
        hasLoadedRef.current = false;
        await loadOrder();
        console.log("✅ Pedido recarregado após atualização");
      } catch (err) {
        console.log("❌ Erro completo ao atualizar status:", err);
        console.log("❌ Erro response:", err.response?.data);
        console.log("❌ Erro status:", err.response?.status);
        console.log("❌ Erro message:", err.message);
        
        const errorMessage = 
          err.response?.data?.message || 
          err.response?.data?.error ||
          err.message ||
          "Não foi possível atualizar o status do pedido.";
        
        if (Platform.OS === "web") {
          if (typeof window !== "undefined") {
            window.alert(`Erro: ${errorMessage}`);
          }
        } else {
          Alert.alert("Erro", errorMessage);
        }
      } finally {
        setUpdating(false);
      }
    };

    // Confirmação - diferente para web e mobile
    if (Platform.OS === "web") {
      console.log("📱 Mostrando confirmação (web)...");
      if (typeof window !== "undefined") {
        const confirmed = window.confirm(
          `Deseja alterar o status do pedido para "${statusLabels[newStatus]}"?`
        );
        if (confirmed) {
          await performUpdate();
        } else {
          console.log("❌ Usuário cancelou a atualização");
        }
      }
    } else {
      console.log("📱 Mostrando Alert de confirmação (mobile)...");
      Alert.alert(
        "Atualizar Status",
        `Deseja alterar o status do pedido para "${statusLabels[newStatus]}"?`,
        [
          { 
            text: "Cancelar", 
            style: "cancel",
            onPress: () => console.log("❌ Usuário cancelou a atualização")
          },
          {
            text: "Confirmar",
            onPress: performUpdate,
          },
        ]
      );
    }
  };

  const getNextStatus = (): OrderStatus | null => {
    if (!order) return null;
    const statusFlow: Record<OrderStatus, OrderStatus | null> = {
      novo: "preparando",
      preparando: "a-caminho",
      "a-caminho": "entregue",
      entregue: null,
      cancelado: null,
    };
    return statusFlow[order.status] || null;
  };

  // Função para calcular subtotal dos itens
  const calculateSubtotal = () => {
    if (!order?.items || order.items.length === 0) {
      // Se não tiver itens, tenta usar o total do pedido
      const totalStr = order?.total?.replace("R$", "").replace(/\./g, "").replace(",", ".") || "0";
      return parseFloat(totalStr);
    }
    return order.items.reduce((sum, item) => {
      const priceStr = item.price?.replace("R$", "").replace(/\./g, "").replace(",", ".") || "0";
      const price = parseFloat(priceStr);
      return sum + price * item.qty;
    }, 0);
  };

  // Função para obter inicial do cliente
  const getCustomerInitial = () => {
    if (!order?.customer) return "?";
    return order.customer.charAt(0).toUpperCase();
  };


  // Função para calcular tempo restante do SLA
  const getRemainingSlaMinutes = () => {
    if (!order?.slaMinutes) return 0;
    // Aqui você pode implementar lógica mais complexa se tiver a data de criação do pedido
    return order.slaMinutes;
  };

  // Função para obter texto do botão principal
  const getMainButtonText = () => {
    if (!order) return "Atualizar";
    if (order.status === "novo") return "Iniciar Preparo";
    if (order.status === "preparando") return "Pronto para Entrega";
    if (order.status === "a-caminho") return "Marcar como Entregue";
    return "Atualizar Status";
  };

  // Função para ligar para o cliente (se tiver telefone)
  const handleCall = () => {
    // Implementar lógica de ligação se tiver telefone do cliente
    Alert.alert("Ligar", "Funcionalidade de ligação em desenvolvimento");
  };

  // Função para imprimir
  const handlePrint = () => {
    Alert.alert("Imprimir", "Funcionalidade de impressão em desenvolvimento");
  };

  // Função para recusar pedido
  const handleReject = () => {
    Alert.alert(
      "Recusar Pedido",
      "Deseja realmente recusar este pedido?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Recusar",
          style: "destructive",
          onPress: () => updateOrderStatus("cancelado"),
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10b981" />
          <Text style={styles.loadingText}>Carregando pedido...</Text>
        </View>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Pedido não encontrado</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const meta = getStatusMeta(order.status);
  const nextStatus = getNextStatus();
  const subtotal = calculateSubtotal();
  // Tenta obter taxas dos dados brutos do pedido
  const deliveryFee = orderRaw?.delivery_fee 
    ? parseFloat(String(orderRaw.delivery_fee).replace(",", ".")) 
    : 0;
  const serviceFee = orderRaw?.service_fee || orderRaw?.serviceFee
    ? parseFloat(String(orderRaw.service_fee || orderRaw.serviceFee).replace(",", "."))
    : 0;
  const discount = orderRaw?.discount || orderRaw?.discount_amount
    ? parseFloat(String(orderRaw.discount || orderRaw.discount_amount).replace(",", "."))
    : 0;
  const total = subtotal + deliveryFee + serviceFee - discount;
  const remainingSla = getRemainingSlaMinutes();
  const customerInitial = getCustomerInitial();

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity style={styles.backButtonTop} onPress={() => router.back()} activeOpacity={0.7}>
            <Feather name="arrow-left" size={20} color="#475569" />
          </TouchableOpacity>
          <Text style={styles.orderNumber}>#{order.code}</Text>
        </View>
        <View style={styles.topBarRight}>
          <TouchableOpacity style={styles.iconButton} onPress={handlePrint} activeOpacity={0.7}>
            <Feather name="printer" size={16} color="#475569" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.iconButton, styles.callButton]} onPress={handleCall} activeOpacity={0.7}>
            <Feather name="message-circle" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Info Cards - Entrega e Timer */}
        <View style={styles.infoCardsRow}>
          {/* Card Entrega */}
          <View style={styles.infoCard}>
            <View style={styles.infoCardHeader}>
              <View style={styles.infoCardIconContainer}>
                <Feather name="truck" size={16} color="#2563eb" />
              </View>
              <Text style={styles.infoCardLabel}>Tipo</Text>
            </View>
            <Text style={styles.infoCardValue}>
              {order.deliveryMethod === "entrega" ? "Delivery" : "Retirada"}
            </Text>
            <Text style={styles.infoCardSubtext}>
              {order.address ? "Com endereço" : "Sem endereço"}
            </Text>
          </View>

          {/* Card Timer */}
          <View style={[styles.infoCard, styles.timerCard]}>
            <View style={styles.infoCardHeader}>
              <View style={[styles.infoCardIconContainer, styles.timerIconContainer]}>
                <Feather name="clock" size={16} color="#ea580c" />
              </View>
              <Text style={[styles.infoCardLabel, styles.timerLabel]}>SLA</Text>
            </View>
            <Text style={styles.timerValue}>{remainingSla} min</Text>
            <Text style={styles.timerSubtext}>restantes</Text>
          </View>
        </View>

        {/* Cliente Info */}
        <View style={styles.clientCard}>
          <View style={styles.clientCardContent}>
            {customerPhoto && !imageError ? (
              <Image
                source={{ uri: customerPhoto }}
                style={styles.avatarImage}
                onError={(error) => {
                  console.log("❌ Erro ao carregar imagem do cliente:", error.nativeEvent.error);
                  console.log("❌ URI tentada:", customerPhoto);
                  setImageError(true);
                }}
                onLoad={() => {
                  console.log("✅ Imagem do cliente carregada com sucesso:", customerPhoto);
                }}
              />
            ) : (
              <LinearGradient
                colors={["#a78bfa", "#8b5cf6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatarContainer}
              >
                <Text style={styles.avatarText}>{customerInitial}</Text>
              </LinearGradient>
            )}
            <View style={styles.clientInfo}>
              <Text style={styles.clientName} numberOfLines={1}>{order.customer}</Text>
              <Text style={styles.clientAddress} numberOfLines={1}>
                {order.address || "Sem endereço"}
              </Text>
            </View>
            <View style={styles.paymentBadge}>
              <Feather name="check" size={14} color="#10b981" />
              <Text style={styles.paymentBadgeText}>Pago</Text>
            </View>
          </View>
        </View>

        {/* Card de Endereço do Cliente */}
        {order.deliveryMethod === "entrega" && (orderRaw?.client?.address || order.address) && (
          <View style={styles.addressCard}>
            <View style={styles.addressCardContent}>
              <View style={styles.addressCardHeader}>
                <View style={styles.addressIconContainer}>
                  <Feather name="map-pin" size={18} color="#2563eb" />
                </View>
                <Text style={styles.addressCardTitle}>Endereço de Entrega</Text>
              </View>
              
              <View style={styles.addressDetails}>
                {orderRaw?.client?.address ? (
                  <>
                    <Text style={styles.addressLine}>
                      {orderRaw.client.address.street}, {orderRaw.client.address.number}
                      {orderRaw.client.address.complement && ` - ${orderRaw.client.address.complement}`}
                    </Text>
                    <Text style={styles.addressLine}>
                      {orderRaw.client.address.neighborhood} - {orderRaw.client.address.city}/{orderRaw.client.address.state}
                    </Text>
                    <Text style={styles.addressLine}>
                      CEP: {orderRaw.client.address.zipcode}
                    </Text>
                    {orderRaw.client.address.reference && (
                      <View style={styles.referenceContainer}>
                        <View style={styles.referenceIconContainer}>
                          <Feather name="navigation" size={14} color="#64748b" />
                        </View>
                        <Text style={styles.referenceText}>{orderRaw.client.address.reference}</Text>
                      </View>
                    )}
                  </>
                ) : (
                  <Text style={styles.addressLine}>{order.address}</Text>
                )}
              </View>
            </View>
          </View>
        )}

        {/* Itens do Pedido */}
        <View style={styles.itemsCard}>
          <View style={styles.itemsCardHeader}>
            <Text style={styles.itemsCardTitle}>Itens</Text>
            <Text style={styles.itemsCardCount}>{order.items.length} itens</Text>
          </View>
          <View style={styles.itemsList}>
            {order.items.map((item, index) => (
              <View key={index} style={styles.itemRow}>
                <Text style={styles.itemQuantity}>{item.qty}x</Text>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {item.note && <Text style={styles.itemNote}>{item.note}</Text>}
                </View>
                {item.price && <Text style={styles.itemPrice}>{item.price}</Text>}
              </View>
            ))}
          </View>
        </View>

        {/* Resumo Financeiro */}
        <View style={styles.financialCard}>
          <View style={styles.financialDetails}>
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Subtotal</Text>
              <Text style={styles.financialValue}>{formatCurrency(subtotal)}</Text>
            </View>
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Taxa de entrega</Text>
              <Text style={styles.financialValue}>{formatCurrency(deliveryFee)}</Text>
            </View>
            <View style={styles.financialRow}>
              <Text style={styles.financialLabel}>Taxa de serviço</Text>
              <Text style={styles.financialValue}>{formatCurrency(serviceFee)}</Text>
            </View>
            {discount > 0 && (
              <View style={styles.financialRow}>
                <Text style={[styles.financialLabel, styles.discountLabel]}>Cupom</Text>
                <Text style={[styles.financialValue, styles.discountValue]}>
                  -{formatCurrency(discount)}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{order.total}</Text>
          </View>
          {/* Footer - Forma de Pagamento */}
          <View style={styles.paymentMethodFooter}>
            <Feather name="credit-card" size={16} color="#94a3b8" />
            <Text style={styles.paymentMethodText}>{order.payment}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar - Só aparece se o pedido não estiver entregue ou cancelado */}
      {(order.status !== "entregue" && order.status !== "cancelado") && (
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.rejectButton}
            onPress={handleReject}
            activeOpacity={0.8}
          >
            <Text style={styles.rejectButtonText}>Recusar</Text>
          </TouchableOpacity>
          {nextStatus && (
            <TouchableOpacity
              style={[styles.mainButton, updating && styles.mainButtonDisabled]}
              onPress={() => {
                console.log("🔘 Botão clicado! Próximo status:", nextStatus);
                updateOrderStatus(nextStatus);
              }}
              disabled={updating}
              activeOpacity={0.8}
            >
              {updating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.mainButtonText}>{getMainButtonText()}</Text>
                  <Feather name="arrow-right" size={20} color="#fff" />
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    color: "#64748b",
    fontWeight: "600",
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  errorText: {
    fontSize: 16,
    color: "#EF4444",
    marginBottom: 20,
    fontWeight: "600",
  },
  // Top Bar
  topBar: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  topBarLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButtonTop: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },
  callButton: {
    backgroundColor: "#EA1D2C",
  },
  // Info Cards
  infoCardsRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  infoCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  infoCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  infoCardIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center",
  },
  infoCardLabel: {
    fontSize: 12,
    color: "#94a3b8",
  },
  infoCardValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 4,
  },
  infoCardSubtext: {
    fontSize: 12,
    color: "#94a3b8",
  },
  timerCard: {
    backgroundColor: "#fff7ed",
  },
  timerIconContainer: {
    backgroundColor: "#fed7aa",
  },
  timerLabel: {
    color: "#fb923c",
  },
  timerValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#ea580c",
    marginBottom: 4,
  },
  timerSubtext: {
    fontSize: 12,
    color: "#fb923c",
  },
  // Client Card
  clientCard: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  clientCardContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f1f5f9",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  clientInfo: {
    flex: 1,
    minWidth: 0,
  },
  clientName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  clientAddress: {
    fontSize: 14,
    color: "#94a3b8",
  },
  paymentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#d1fae5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paymentBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#059669",
  },
  // Address Card
  addressCard: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  addressCardContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  addressCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  addressIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center",
  },
  addressCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
  },
  addressDetails: {
    gap: 8,
  },
  addressLine: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
  },
  referenceContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 4,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  referenceIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  referenceText: {
    flex: 1,
    fontSize: 13,
    color: "#64748b",
    fontStyle: "italic",
    lineHeight: 18,
  },
  // Items Card
  itemsCard: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  itemsCardHeader: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  itemsCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
  },
  itemsCardCount: {
    fontSize: 12,
    color: "#94a3b8",
  },
  itemsList: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    overflow: "hidden",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  itemQuantity: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
    width: 24,
  },
  itemInfo: {
    flex: 1,
    minWidth: 0,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  itemNote: {
    fontSize: 12,
    color: "#94a3b8",
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },
  // Financial Card
  financialCard: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    overflow: "hidden",
  },
  financialDetails: {
    padding: 16,
    gap: 8,
  },
  financialRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  financialLabel: {
    fontSize: 14,
    color: "#94a3b8",
  },
  financialValue: {
    fontSize: 14,
    color: "#475569",
    fontWeight: "600",
  },
  discountLabel: {
    color: "#10b981",
  },
  discountValue: {
    color: "#10b981",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  totalValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
  },
  paymentMethodFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    backgroundColor: "#f8fafc",
  },
  paymentMethodText: {
    fontSize: 12,
    color: "#64748b",
  },
  // Bottom Bar
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    padding: 16,
    flexDirection: "row",
    gap: 12,
  },
  rejectButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },
  rejectButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },
  mainButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#EA1D2C",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  mainButtonDisabled: {
    opacity: 0.6,
  },
  mainButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
  backButton: {
    backgroundColor: "#10b981",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});
