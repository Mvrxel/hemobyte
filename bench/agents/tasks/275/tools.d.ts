interface Supplier {
  id: string;
  name: string;
  email: string;
  /** Usual delivery time in working days. */
  leadTimeDays: number;
}

interface Variant {
  id: string;
  /** Size, colour or grind, e.g. "1 litre". "Standard" when the product comes in one version only. */
  title: string;
  /** Price customers pay now, in euros, VAT included. */
  price: number;
  /** The crossed-out regular price while the variant is on sale; null when it is not on sale. */
  regularPrice: number | null;
  stock: number;
}

interface Product {
  id: string;
  title: string;
  supplierId: string;
  /** Only "active" products can be seen in the shop. */
  status: "active" | "draft" | "archived";
  variants: Variant[];
}

/** The shop system is busy at times. Any call can then fail with the message "Service busy, please try again"; nothing has been changed in that case. */
declare const tools: {
  /** Lists all suppliers. */
  listSuppliers(input: {}): Promise<Supplier[]>;

  /** Lists products with their variants, sorted by title, 10 per page. */
  listProducts(input: { supplierId?: string; status?: Product["status"]; page?: number }): Promise<{ products: Product[]; nextPage: number | null }>;

  /** Sets the price of one variant, in euros with at most two decimals. The new price is in the shop at once. */
  updateVariantPrice(input: { variantId: string; price: number }): Promise<{ variantId: string; oldPrice: number; newPrice: number }>;
};
