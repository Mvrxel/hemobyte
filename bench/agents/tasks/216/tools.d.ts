interface TodoList {
  id: string;
  name: string;
  createdAt: string;
  archived: boolean;
}

interface TodoItem {
  id: string;
  text: string;
  /** Ids of the family members who do it. Empty if nobody has it yet. */
  assignedTo: string[];
  dueOn: string | null;
  /** When it was ticked off. null if it is still to do. */
  doneAt: string | null;
}

interface FamilyMember {
  id: string;
  name: string;
  role: "parent" | "child" | "other";
}

declare const tools: {
  /** Lists the shared to-do lists of the family. */
  getLists(input: {}): Promise<TodoList[]>;

  /** Returns all items of one list, ticked-off ones included. */
  getItems(input: { listId: string }): Promise<TodoItem[]>;

  /** Lists everybody in the family group. */
  getFamily(input: {}): Promise<FamilyMember[]>;
};
