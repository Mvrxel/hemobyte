print(Object.getOwnPropertyNames(JSON).join(","), Object.prototype.toString.call(JSON));
let calls = 0;
const raw = JSON.rawJSON({ toString() { calls++; return "-1.00e+999"; } });
const fake = { rawJSON: raw.rawJSON };
print(calls, Object.getPrototypeOf(raw) === null, Object.isFrozen(raw), Object.keys(raw).join(","));
print(JSON.isRawJSON(raw), JSON.isRawJSON(fake), JSON.isRawJSON(Object.create(raw)), JSON.isRawJSON(raw.rawJSON));
print(JSON.stringify([fake, raw, JSON.rawJSON('"\\u0041\\ud800雪"'), JSON.rawJSON(null), JSON.rawJSON(true)]));
const lone = '"\udfff"';
print(JSON.stringify(JSON.rawJSON(lone)) === lone);
const exact = JSON.parse('[9007199254740993,-0,1e+003]', (k, v, c) => typeof v === "number" ? JSON.rawJSON(c.source) : v);
print(JSON.stringify(exact), JSON.stringify({ id: 9007199254740993n }, (k, v) => typeof v === "bigint" ? JSON.rawJSON(v) : v));
print(JSON.stringify({ x: { toJSON() { return raw; } } }, (k, v) => JSON.isRawJSON(v) ? "replaced" : v));
const bad = ["", " 0", "0\n", "null true", "[]", "{}", "-", "01", "1.e2", "NaN", '"\\x41"', '"\\uD80"', '"x"0', Symbol(),
    { toString() { throw new RangeError(); } }];
for (let i = 0; i < bad.length; i++) {
    try { print("unexpected", i, JSON.rawJSON(bad[i])); } catch (e) { if (e.name !== "SyntaxError") print(i, e.name); }
}
