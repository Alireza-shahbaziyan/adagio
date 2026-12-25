import type { PaginatedResponse } from "./response";

export type OrderStatus =
  | "pending_payment"
  | "processing"
  | "paid"
  | "cancelled"
  | "expired"
  | "refunded";

export type ShippingStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "returned";

export interface PaymentGateway {
  id: number;
  title: string;
  badge: string | null;
  is_installment?: boolean;
  description: string | null;
  min_amount: number | null;
  max_amount: number | null;
}

export interface OrderAddress {
  id: number;
  title: string;
  recipient_name: string;
  phone: string;
  province: number | { id: number; name?: string };
  city: number | { id: number; name?: string };
  postal_code: string;
  address_line: string;
}

export interface OrderItem {
  id: number;
  title: string;
  sku: string;
  options: unknown;
  quantity: number;
  unit_price: number;
  total_price: number;
  image: string | null;
}

export interface Order {
  token: string;
  order_number: string;
  status: OrderStatus;
  shipping_status: ShippingStatus;
  subtotal_amount: number;
  shipping_amount: number;
  discount_amount: number;
  total_amount: number;
  tracking_code: string;
  shipping_company: string;
  customer_note: string;
  expires_at: string;
  paid_at: string | null;
  is_payable: boolean;
  is_expired: boolean;
  created_at: string;
  address: OrderAddress;
  items: OrderItem[];
}

export interface OrderListItem {
  token: string;
  order_number: string;
  status: OrderStatus;
  shipping_status: ShippingStatus;
  total_amount: number;
  items_count: number;
  is_payable: boolean;
  is_expired: boolean;
  expires_at: string;
  created_at: string;
}

export interface CreateOrderRequest {
  address_id: number;
  customer_note: string;
}

export interface PayOrderRequest {
  gateway_id: number;
}

export interface PayOrderResponse {
  redirect_url: string;
}

export interface ApiError {
  status: number;
  message: string;
  code?: string;
  fieldErrors?: Record<string, string[]>;
}

export type OrdersListResponse = PaginatedResponse<OrderListItem>;
