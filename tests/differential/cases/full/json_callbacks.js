const log = [];
const value = JSON.parse('{"a":1e2,"b":-0,"xs":[true,"\\u0041"],"drop":42}', function (k, v, context) {
    log.push(k + ":" + context.source);
    if (k === "a") { this.b = 0; this.extra = 9; }
    if (k !== "0" && k !== "drop") return v;
});
print(log.join("|"), 0 in value.xs, JSON.stringify(value), JSON.parse("0", () => undefined) === undefined);
const texts = ['{"x":1,"x":2}', '{"x":2.0,"x":2}', '{"x":1,"x":2,"a":1,"b":2,"c":3,"d":4,"e":5,"f":6,"g":7}'];
for (let i = 0; i < texts.length; i++) {
    JSON.parse(texts[i], (k, v, ctx) => { if (k === "x") print(v, ctx.source); return v; });
}
log.length = 0;
const obj = {
    get a() { log.push("get"); delete this.b; this.c = 3; return { toJSON(k) { log.push("to:" + k); return [4, 5]; } }; },
    b: 2, omit: null
};
print(JSON.stringify(obj, function (k, v) {
    log.push("replace:" + k + (this === obj ? "*" : ""));
    if (k === "0") this.length = 0;
    if (k !== "omit") return v;
}, 1.9), log.join("|"));
const proto = Object.create({ inherited: 8 });
Object.defineProperty(proto, "hidden", { value: 7 });
proto[2] = { hidden: 1, skipped: true };
print(JSON.stringify(proto, [new String("hidden"), 2, "hidden", "2", false, "inherited"], "1234567890X"));
print(JSON.stringify([new Boolean(false), new Number(2), new String("s"), Symbol(), function () {}], []));
const sparse = [];
sparse.length = 4294967295;
Object.setPrototypeOf(sparse, { get 2() { throw new RangeError("inherited"); } });
const throws = [() => JSON.stringify(1n), () => JSON.stringify({ get x() { throw new RangeError(); } }),
    () => JSON.stringify(sparse), () => JSON.stringify({}, sparse),
    () => JSON.stringify(1, () => { throw new TypeError(); }), () => JSON.parse("[]", () => { throw new Error(); })];
for (let i = 0; i < throws.length; i++) {
    try { print(throws[i]()); } catch (e) { print(e.name); }
}
