interface Category {
  id: string;
  name: string;
  productCount: number;
}

interface Product {
  id: string;
  name: string;
  categoryId: string;
  supplierName: string;
  /** The supplier's own number for this product. Data sheets are filed under it. */
  supplierArticleNumber: string;
  /** Pounds sterling. */
  price: number;
  /** The text on the product page as customers see it. Plain text, several lines. */
  pageText: string;
  pageUpdatedAt: string;
}

interface DataSheet {
  supplierArticleNumber: string;
  version: number;
  validFrom: string;
  /** The ingredients in order of weight, in one line, for example "Rice 62%, sugar, BARLEY malt extract, salt". */
  ingredients: string;
  /** What the product may contain traces of. Not part of the ingredients. */
  traces: string | null;
  /** Kilocalories per 100 g. */
  energyKcal: number;
}

declare const tools: {
  /** Lists the categories of the online shop. */
  listCategories(input: {}): Promise<Category[]>;

  /** Lists the products of one category in order of name, 10 per page. */
  listProducts(input: { categoryId: string; page?: number }): Promise<{ products: Product[]; nextPage: number | null }>;

  /** Gets the current data sheet from the supplier portal, or `null` if the supplier has not uploaded one. */
  getDataSheet(input: { supplierArticleNumber: string }): Promise<DataSheet | null>;
};
