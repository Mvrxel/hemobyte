// Serialize one large value: records, sparse fields, dates, toJSON, escapes, a replacer and indentation.
class Money {
    constructor(cents) { this.cents = cents; }
    toJSON() { return (this.cents / 100).toFixed(2); }
}
const orders = [];
for (let i = 0; i < 2500; i++) {
    orders.push({
        id: "ord_" + i.toString(36), index: i, total: new Money(i * 1237 % 100000), ratio: i / 13,
        note: i % 5 ? "plain ascii text without anything to escape in it" : "tab\there \"quoted\" back\\slash \u2028 naïve",
        flags: [i % 2 === 0, i % 3 === 0, null], missing: i % 7 ? undefined : i, nan: i % 11 ? i : NaN,
        lines: Array.from({ length: i % 4 }, (_, n) => ({ n, qty: n * i, name: "line " + n }))
    });
}
let hash = 0, length = 0;
function add(text) {
    length += text.length;
    for (let i = 0; i < text.length; i += 211) hash = Math.imul(hash, 31) + text.charCodeAt(i) | 0;
}
for (let round = 0; round < 8; round++) {
    orders[round].index = -round;
    add(JSON.stringify(orders));
}
add(JSON.stringify(orders, ["id", "total", "lines", "qty"]));
add(JSON.stringify(orders, (key, value) => typeof value === "number" ? Math.round(value) : value, "\t"));
print(length + " " + hash);
