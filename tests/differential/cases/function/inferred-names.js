function names(...values) { print(JSON.stringify(values.map(f => f.name))); }
const own = Object.getOwnPropertyDescriptor;
const pair = {
    get value() { return this.saved; }, set value(x) { this.saved = x; },
    get 0xan() {}, set 10(v) {}, get ""() {}, set ""(v) {},
    *items() {}, async load() {}, async *stream() {}
};
for (const key of ["value", 10, ""]) {
    const d = own(pair, key);
    names(d.get, d.set);
    print(JSON.stringify(own(d.get, "name")), d.enumerable, d.configurable);
}
pair.value = 42;
print(pair.value);
names(pair.items, pair.load, pair.stream);

for (const key of ["a", 7, Symbol(), Symbol(""), Symbol("💜"), Symbol.iterator]) {
    const o = { [key]: class { static seen = this.name; } };
    const d = own({ get [key]() {}, set [key](v) {} }, key);
    names(o[key], d.get, d.set, { [key]() {} }[key], { [key]: class Named {} }[key]);
    print(JSON.stringify(o[key].seen));
}
const overrides = { ["x"]: class { static name() { return 1; } }, ["y"]: class { static name = 2; } };
print(overrides.x.name(), overrides.y.name);

function defaults(f = function () {}, { a: g = () => {} } = {}, [h = class {}] = []) {
    names(f, g, h);
}
defaults();
defaults(function explicit() {}, { a: pair.load }, [pair.items]);
let a, b, c, d;
({ a = () => {}, x: (b) = function* () {} } = {});
[(c) = class {}, pair.d = () => {}] = [];
(d) = () => {};
names(a, b, c, pair.d, d);
a = null; a ??= async () => {};
b = 1; b &&= class {};
c = 0; c ||= function () {};
d = (0, function () {});
names(a, b, c, d);
