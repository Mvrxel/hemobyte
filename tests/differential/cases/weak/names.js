// Names and symbols that only one thing still uses keep their identity while thousands of others come and go.
function churn() { for (let i = 0; i < 4000; i++) { const o = {["tmp" + i]: Symbol("tmp" + i)}; Symbol.for("tmp" + i); } }
const word = (...parts) => parts.join("");       // spells a name that no code mentions

const registered = {[Symbol.for(word("re", "gistered"))]: 1};
const wm = new WeakMap(), key = Symbol(word("weak ", "key")), held = [Symbol("held")];
wm.set(key, {key});
const rare = {[word("ra", "re")]: 2}, read = (o) => o.rare;
churn();
print(registered[Symbol.for("registered")], Symbol.keyFor(Object.getOwnPropertySymbols(registered)[0]));
print(wm.get(key).key === key, key.description, String(held[0]), read(rare), Object.keys(rare).join());

// Built-ins that hold a name while a callback runs.
const o = {};
for (const n of ["one", "two", "three", "four"]) o[word("p-", n)] = n;
const seen = [];
for (const k in o) { seen.push(k); churn(); delete o[word("p-", "three")]; }
print(seen.join());
const slow = {get [word("g", "1")]() { churn(); return 1; }, [word("g", "2")]: 2, get [word("g", "3")]() { churn(); return 3; }};
print(JSON.stringify({...slow}), JSON.stringify(Object.assign({}, slow)), JSON.stringify(Object.entries(slow)));
const {g1, ...rest} = slow;
print(g1, JSON.stringify(rest));
print(JSON.stringify(JSON.parse('{"j1":{"j2":[1,{"j3":2}]},"j4":3}', function (k, v) { churn(); return typeof v === "number" ? k + v : v; })));
print(JSON.stringify({s1: 1, s2: {s3: 2, toJSON(k) { churn(); return k + "!"; }}, s4: 3}, [word("s", "2"), word("s", "4")]));
// Symbol.replace reads five names from each result. The first replacer has run before it reads the second.
const reads = []; let results = 0;
const matcher = {flags: "g", exec() {
    const second = results++ === 1;
    return results > 2 ? null : new Proxy({}, {get(o, k) { if (second) reads.push(k); return k === "0" ? "b" : k === "length" ? 1 : undefined; }});
}};
print(RegExp.prototype[Symbol.replace].call(matcher, "abcb", () => { churn(); return "x"; }), reads.join());
print("a-b".replace(/-/, () => { churn(); return "+"; }), [2, 1].sort((a, b) => { churn(); return a - b; }).join());

// Jobs and suspended functions.
async function wait(name) {
    const s = Symbol(name), box = {[name]: 1, [s]: 2};
    await null;
    churn();
    await null;
    return [box[word(name)], box[s], s.description, Object.keys(box)].join();
}
Promise.all([wait(word("a", "1")), wait(word("a", "2"))]).then((r) => { churn(); print(r.join(" ")); print(Symbol.for("registered") === Object.getOwnPropertySymbols(registered)[0]); });
