// Makes about 1.4 million short-lived names and symbols in eight ways, and checks that long-lived ones keep their identity.
// Every step feeds a checksum, so a lost, swapped or reused name changes the output. Usage: churn.js, or churn.js in a
// host without arguments. The expected last line is the same in qjs, qjs-ng and hemobyte.
let sum = 0;
function add(x) { sum = (Math.imul(sum, 31) + x) | 0; }
function text(s) { for (let i = 0; i < s.length; i++) add(s.charCodeAt(i)); }
const word = (...parts) => parts.join("");       // spells a name that no code mentions
const N = 100000;

// Long-lived names, each reachable in one way only.
const live = [], weak = new WeakMap();
for (let i = 0; i < 500; i++) {
    const symbol = Symbol(word("live", i)), registered = Symbol.for(word("reg", i));
    const o = {[word("own", i)]: i, [symbol]: i + 1, [registered]: i + 2, get [word("get", i)]() { return i + 3; }};
    weak.set(symbol, {i});
    live.push(o);
}
function check() {
    let good = 0;
    for (let i = 0; i < live.length; i++) {
        const o = live[i], [own, reg] = Object.getOwnPropertySymbols(o);
        if (o[word("own", i)] === i && o[word("get", i)] === i + 3 && o[own] === i + 1 && own.description === word("live", i) &&
            reg === Symbol.for(word("reg", i)) && Symbol.keyFor(reg) === word("reg", i) && weak.get(own).i === i &&
            Object.keys(o).join() === word("own", i, ",get", i)) good++;
    }
    add(good);
    return good;
}
const steps = {
    created() { for (let i = 0; i < N; i++) { const o = {}; o["c" + i] = i; for (const k in o) { add(k.length); add(o[k]); } } },
    deleted() { const o = {}; for (let i = 0; i < N; i++) { o["d" + i] = i; add(o["d" + i]); delete o["d" + i]; } add(Object.keys(o).length); },
    symbols() { for (let i = 0; i < N; i++) { const s = Symbol("s" + i), o = {[s]: i}; add(o[s]); add(Object.getOwnPropertySymbols(o)[0] === s ? 1 : 0); add(s.description.length); } },
    registry() { for (let i = 0; i < N; i++) { const s = Symbol.for("r" + i); add(Symbol.for("r" + i) === s ? 1 : 0); add(Symbol.keyFor(s).length); } },
    missing() { const o = {here: 1}; for (let i = 0; i < N; i++) { add(("m" + i) in o ? 1 : 0); add(o["m" + i] === undefined ? 2 : 0); } },
    json() { for (let i = 0; i < N; i++) { const o = JSON.parse('{"j' + i + '":' + i + ',"k' + i + '":[1]}'); add(o["j" + i]); add(JSON.stringify(o).length); } },
    callback() { [0, 1].forEach((n) => { for (let i = 0; i < N; i++) { const k = "f" + n + "_" + i, o = {[k]: i}; add(o[k]); add(k in o ? 1 : 0); } }); },
    replacer() { let s = 0; for (let i = 0; i < N / 10; i++) "a-b".replace(/-/, (m, at) => { const o = {["p" + i]: at}; s += o["p" + i]; return m; }); add(s); },
};
for (const name in steps) { steps[name](); text(name); print(name, sum, check()); }
print("checksum", sum);
