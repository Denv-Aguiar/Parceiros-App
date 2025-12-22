
export type OrderStatus = "novo" | "preparando" | "a-caminho" | "entregue" | "cancelado";
export type DeliveryMethod = "entrega" | "retirada";

export type OrderTimelineItem = {
  label: string;
  time: string;
  done: boolean;
};

export type OrderItem = {
  name: string;
  qty: number;
  note?: string;
  price?: string;
};

export type Order = {
  id: string;
  code: string;
  customer: string;
  total: string;
  status: OrderStatus;
  bucket: "hoje" | "ontem" | "7d";
  placedAt: string;
  slaMinutes: number;
  eta?: string;
  deliveryMethod: DeliveryMethod;
  payment: string;
  address?: string;
  items: OrderItem[];
  timeline: OrderTimelineItem[];
};

export type StatusMeta = { label: string; border: string; bg: string; text: string };

const map: Record<OrderStatus, StatusMeta> = {
  novo: { label: "Novo pedido", border: "#F59E0B", bg: "#FFF7E6", text: "#B45309" },
  preparando: { label: "Preparando", border: "#3B82F6", bg: "#EFF6FF", text: "#1D4ED8" },
  "a-caminho": { label: "A caminho", border: "#10B981", bg: "#ECFDF5", text: "#047857" },
  entregue: { label: "Entregue", border: "#9CA3AF", bg: "#F3F4F6", text: "#4B5563" },
  cancelado: { label: "Cancelado", border: "#EF4444", bg: "#FEF2F2", text: "#B91C1C" },
};

export const getStatusMeta = (status: OrderStatus) => map[status];

export default getStatusMeta;
