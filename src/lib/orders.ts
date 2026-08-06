export interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface ShippingDetails {
  name: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  shipping: ShippingDetails;
  placedAt: string;
}

const ORDERS_KEY = "rago_orders";

export function saveOrder(order: Order): void {
  if (typeof window === "undefined") return;
  const existing = getOrders();
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...existing]));
}

export function getOrders(): Order[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(ORDERS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Order[];
  } catch {
    return [];
  }
}

export function generateOrderId(): string {
  return `RAGO-${Date.now().toString(36).toUpperCase()}`;
}
