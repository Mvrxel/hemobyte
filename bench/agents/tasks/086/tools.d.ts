interface StockItem {
  sku: string;
  description: string;
  category: "cable" | "lighting" | "switchgear" | "tools" | "heating" | "containment";
  /** Aisle, bay and level, for example "C-07-2". */
  bin: string;
  /** Units physically on the shelf. */
  onHand: number;
  /** Units of `onHand` that are reserved for customer orders. */
  allocated: number;
  /** Purchase cost per unit in pounds, without VAT. */
  unitCost: number;
  /** Day the item was first put into stock at this warehouse, YYYY-MM-DD. */
  firstReceivedOn: string;
  /** Day of the most recent pick at this warehouse, YYYY-MM-DD. Null if it has never been picked here. */
  lastPickedOn: string | null;
  /** Day of the last stock count, YYYY-MM-DD. */
  lastCountedOn: string | null;
}

declare const tools: {
  /** Lists our warehouses. */
  listWarehouses(input: {}): Promise<{ code: string; name: string; city: string; active: boolean }[]>;

  /** Lists the stock items of one warehouse in order of bin, 20 per page. `page` starts at 1. Fails if the warehouse code is unknown. */
  listStock(input: { warehouseCode: string; category?: StockItem["category"]; page?: number }): Promise<{ items: StockItem[]; totalItems: number; nextPage: number | null }>;
};
