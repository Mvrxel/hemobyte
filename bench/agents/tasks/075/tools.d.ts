interface ShoppingList {
  id: string;
  name: string;
  memberNames: string[];
  openItemCount: number;
}

interface ListItem {
  id: string;
  /** Exactly what the person typed. */
  text: string;
  /** true once somebody has bought it and ticked it off. */
  checked: boolean;
  addedBy: string;
  addedAt: string;
}

declare const tools: {
  /** Lists the shopping lists that your household shares. */
  getLists(input: {}): Promise<{ lists: ShoppingList[] }>;

  /** Returns all items on a list, oldest first, including those that are ticked off. */
  getListItems(input: { listId: string }): Promise<{ items: ListItem[] }>;
};
