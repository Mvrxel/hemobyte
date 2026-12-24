const proto = RegExp.prototype;
const r = /(?<__proto__>a)(?<other>b)?/dg;
const m = r.exec("a");
print(Object.keys(m).join(), Object.keys(m.indices).join(), Object.keys(m.groups).join());
print(Object.getPrototypeOf(m.groups) === null, Object.getPrototypeOf(m.indices.groups) === null,
    m.groups.__proto__, m.indices.groups.__proto__ === m.indices[1], "other" in m.indices.groups);
const desc = Object.getOwnPropertyDescriptor(r, "lastIndex");
print(desc.writable, desc.configurable, desc.enumerable, Object.getOwnPropertyNames(r).join());
Object.defineProperty(r, "lastIndex", { writable: false });
for (const f of [() => r.exec("xa"), () => r.test(""), () => r.compile("z"),
    () => proto.exec.call({}, { toString() { throw "coerced"; } }), () => proto.test.call({ exec() { return 1; } })]) {
    try { print(f()); } catch (e) { print(e.name); }
}
print(r.source, r.lastIndex, r.test("z"));
const fake = { exec(x) { print(typeof x, this === fake); return {}; } };
print(proto.test.call(fake, 22));
let order = "";
const flags = Object.getOwnPropertyDescriptor(proto, "flags").get;
for (const key of ["global", "sticky", "hasIndices", "unicodeSets", "unicode", "ignoreCase", "dotAll", "multiline"]) {
    Object.defineProperty(fake, key, { get() { order += key + ","; return key !== "unicode"; } });
}
print(flags.call(fake), order);
print(proto.toString.call({ source: 42, flags: "gi" }));
