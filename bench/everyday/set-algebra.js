// Sets of numbers and strings: build, union, intersect, subtract, deduplicate and iterate.
const union = (a, b) => { const out = new Set(a); for (const x of b) out.add(x); return out; };
const intersect = (a, b) => { const out = new Set(); for (const x of a) if (b.has(x)) out.add(x); return out; };
const subtract = (a, b) => new Set([...a].filter(x => !b.has(x)));
const out = [];
for (let round = 0; round < 72; round++) {
    const threes = new Set(), fives = new Set(), names = new Set();
    for (let i = 0; i < 2400; i += 3) threes.add(i + round);
    for (let i = 0; i < 2400; i += 5) fives.add(i);
    for (let i = 0; i < 2400; i++) names.add("n" + i % (100 + round * 3));
    const both = intersect(threes, fives), either = union(threes, fives), only = subtract(threes, fives);
    let sum = 0;
    either.forEach(x => { sum += x; });
    for (const x of both) { sum -= x; fives.delete(x); }
    const letters = [...new Set([...names].map(name => name.slice(-2)))].sort();
    out.push([both.size, either.size, only.size, fives.size, names.size, letters.length, letters[3], sum].join(" "));
}
print(out.join("\n"));
