export type MenuCategory = "prato" | "bebida";

export type OrderStatus =
  | "novo"
  | "em_preparo"
  | "saiu_para_entrega"
  | "entregue"
  | "cancelado";

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: MenuCategory;
  image_url: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  cep: string;
  house_number: string;
  street: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  complement: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  cep: string;
  house_number: string;
  street: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  complement: string | null;
  subtotal: number | null;
  total: number;
  cashback_earned: number;
  cashback_available_at: string | null;
  cashback_applied: number;
  notes: string | null;
  status: OrderStatus;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  item_name: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[];
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  novo: "Novo",
  em_preparo: "Em preparo",
  saiu_para_entrega: "Saiu para entrega",
  entregue: "Entregue",
  cancelado: "Cancelado",
};