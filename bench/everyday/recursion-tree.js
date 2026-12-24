// Recursive data: build, search, map, fold and compare binary trees, and sort a list by merging.
const leaf = null;
function insert(tree, key) {
    if (tree === leaf) return { key, left: leaf, right: leaf };
    if (key < tree.key) tree.left = insert(tree.left, key);
    else if (key > tree.key) tree.right = insert(tree.right, key);
    return tree;
}
const height = tree => tree === leaf ? 0 : 1 + Math.max(height(tree.left), height(tree.right));
const sum = tree => tree === leaf ? 0 : tree.key + sum(tree.left) + sum(tree.right);
const map = (tree, f) => tree === leaf ? leaf : { key: f(tree.key), left: map(tree.left, f), right: map(tree.right, f) };
const equal = (a, b) => a === b || a !== leaf && b !== leaf && a.key === b.key && equal(a.left, b.left) && equal(a.right, b.right);
const contains = (tree, key) => tree !== leaf && (tree.key === key || contains(key < tree.key ? tree.left : tree.right, key));
function sort(list) {
    if (list.length < 2) return list;
    const middle = list.length >> 1, a = sort(list.slice(0, middle)), b = sort(list.slice(middle)), out = [];
    let i = 0, j = 0;
    while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
    while (i < a.length) out.push(a[i++]);
    while (j < b.length) out.push(b[j++]);
    return out;
}
const out = [];
for (let round = 0; round < 7; round++) {
    let tree = leaf, seed = 11 + round, found = 0;
    const keys = [];
    for (let i = 0; i < 2500; i++) keys.push((seed = seed * 16807 % 2147483647) % 100000);
    for (const key of keys) tree = insert(tree, key);
    for (let i = 0; i < 2500; i++) if (contains(tree, i * 40)) found++;
    const shifted = map(tree, key => key + 1), back = map(shifted, key => key - 1);
    const sorted = sort(keys);
    out.push([height(tree), sum(shifted) - sum(tree), found, equal(tree, back), equal(tree, shifted), sorted[0], sorted[1250], sorted[2499]].join(" "));
}
print(out.join("\n"));
