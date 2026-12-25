const { lists } = await tools.getLists({});

const groceryLists = lists.filter((l) => /grocer/i.test(l.name));
const list =
  groceryLists.find((l) => /^\W*groceries\W*$/i.test(l.name)) ??
  groceryLists.sort((a, b) => b.openItemCount - a.openItemCount)[0] ??
  (lists.length === 1 ? lists[0] : undefined);
if (!list) {
  return {
    problem: "No list is called groceries.",
    lists: lists.map(({ name, openItemCount }) => ({ name, openItemCount })),
  };
}

const { items } = await tools.getListItems({ listId: list.id });

const clean = (text) => {
  const plain = text
    .normalize("NFC")
    .replace(/[!¡！]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s.,;:*•–-]+|[\s.,;:?*–-]+$/g, "")
    .toLowerCase();
  return plain.charAt(0).toUpperCase() + plain.slice(1);
};
const unique = (entries) => new Set(entries.map((item) => clean(item.text)).filter(Boolean));

const needed = unique(items.filter((item) => !item.checked));
const tickedOff = unique(items.filter((item) => item.checked));
const stillNeeded = [...needed].sort((a, b) => a.localeCompare(b));

return {
  list: list.name,
  otherGroceryLists: groceryLists.filter((l) => l.id !== list.id).map((l) => l.name),
  count: stillNeeded.length,
  stillNeeded,
  // Open on the list, but the same item is also there a second time as already bought.
  alsoTickedOffOnce: stillNeeded.filter((name) => tickedOff.has(name)),
};
