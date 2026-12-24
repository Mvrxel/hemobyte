// Sort records with a comparator, integers in a typed array and strings by default order.
var seed = 42;
function random() {
    seed = seed * 16807 % 2147483647;
    return seed;
}
var records = [];
for (var i = 0; i < 25000; i++)
    records.push({ group: random() % 100, value: random() % 1000, order: i });
records.sort((a, b) => a.group - b.group || b.value - a.value);
var hash = 0;
for (i = 0; i < records.length; i++) {
    // Equal records must keep their order, because sort is stable.
    hash = Math.imul(hash, 31) + records[i].order | 0;
}
print(hash);
var integers = Int32Array.from({ length: 50000 }, () => random() - 1073741824).sort();
var names = Array.from({ length: 25000 }, () => "n" + random() % 100000).sort();
hash = 0;
for (i = 0; i < names.length; i++)
    hash = Math.imul(hash, 31) + Number(names[i].slice(1)) + integers[i * 2] | 0;
print(hash);
