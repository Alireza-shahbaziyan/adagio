export interface CartItem {
  id: number;
  sku: string;
  slug: string;
  image: string | null;
  quantity: number;
  product_title: string;
  available_stock: number;
  size: string | null;
  price: number;
  compare_price: string | null;
  /** USD equivalent returned by the backend for non-Persian locales. */
  price_usd?: string | null;
  compare_price_usd?: string | null;
}

export interface Cart {
  id: number;
  token: string;
  items: CartItem[];
  total_price: number;
}
