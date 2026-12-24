// Objects used as dictionaries: computed keys, in, delete, for-in, keys, entries, assign and fromEntries.
let seed = 3;
function random(limit) {
    seed = seed * 16807 % 2147483647;
    return seed % limit;
}
const index = {}, log = [];
let hits = 0, removed = 0;
for (let i = 0; i < 50000; i++) {
    const key = "user:" + random(3000);
    if (key in index) {
        hits++;
        index[key].visits += 1;
        if (index[key].visits > 20) {
            delete index[key];
            removed++;
        }
    } else {
        index[key] = { visits: 1, first: i };
    }
}
let visits = 0;
for (const key in index) visits += index[key].visits;
log.push(`${hits} ${removed} ${visits} ${Object.keys(index).length}`);
const defaults = { theme: "dark", size: 12, wrap: true, tabs: 4 };
let settings = 0;
for (let i = 0; i < 7000; i++) {
    const merged = Object.assign({}, defaults, { size: 10 + i % 5, ["extra" + i % 40]: i });
    const flipped = Object.fromEntries(Object.entries(merged).map(([key, value]) => [String(value), key]));
    settings += Object.keys(flipped).length + merged.size + (Object.hasOwn(merged, "extra7") ? 1 : 0);
}
log.push(String(settings));
const inverted = {};
for (const [key, { visits: count }] of Object.entries(index)) (inverted[count] ||= []).push(key);
for (const count in inverted) log.push(`${count}: ${inverted[count].length} ${inverted[count].sort()[0]}`);
print(log.join("\n"));
