// An engine can remember where Symbol.iterator, next and return were found, or that they were absent. Each case runs
// loops first, so that it would, and then changes the answer.
function show(name, f) {
    try { print(name, JSON.stringify(f())); } catch (e) { print(name, e instanceof Error ? e.name + ": " + e.message : e); }
}
const I = Symbol.iterator;
const arrays = Object.getPrototypeOf([].values()), iterators = Object.getPrototypeOf(arrays);
class Plain { constructor() { this.i = 0; } next() { return { done: false, value: ++this.i }; } [I]() { return this; } }
const first = x => { const [a] = x; return a; };
const warm = () => { for (let i = 0; i < 3; i++) for (const x of [[1, 2], new Map([[1, 2]]), new Set([1]), new Plain()]) first(x); };
function changed(o, k, d, f) {
    const old = Object.getOwnPropertyDescriptor(o, k);
    warm();
    Object.defineProperty(o, k, { configurable: true, ...d });
    try { return f(); } finally {
        if (old) Object.defineProperty(o, k, old); else delete o[k];
        warm();
    }
}

for (const [name, proto] of Object.entries({ arrays, iterators, objects: Object.prototype })) {
    show("return on " + name, () => {
        let n = 0;
        const r = changed(proto, "return", { value() { n++; return {}; } }, () => [first([1]), first([]), first(new Set([2])), first(new Plain())]);
        first([1]);
        return [r, n];
    });
    show("return getter on " + name, () => {
        const seen = [];
        changed(proto, "return", { get() { seen.push(typeof this.next); } }, () => [first([1]), first([2]), first(new Plain())]);
        return seen;
    });
    show("return value on " + name, () => changed(proto, "return", { value: 7 }, () => first([1])));
}
show("assigned return", () => {
    let n = 0;
    warm();
    arrays.return = () => { n++; return {}; };
    first([1]);
    arrays.return = () => { n += 10; return {}; };
    first([1]);
    delete arrays.return;
    first([1]);
    return n;
});
show("return on one iterator", () => {
    let n = 0;
    const it = [1, 2, 3].values();
    warm();
    it.return = () => { n++; return {}; };
    return [first(it), first([1]), first(it), n];
});
show("getter adds return", () => {
    let n = 0;
    const method = { configurable: true, value() { n++; return {}; } };
    changed(arrays, "return", { get() { Object.defineProperty(arrays, "return", method); } }, () => { first([1]); first([1]); first([1]); });
    return n;
});
show("getter leaves the prototype", () => {
    let n = 0;
    const bare = { [I]() { return this; }, next: () => ({ done: false, value: 1 }) };
    const proto = { __proto__: bare, get return() { n++; Object.setPrototypeOf(this, bare); } };
    const a = { __proto__: proto }, b = { __proto__: proto };
    return [first(a), first(a), first(b), n];
});
show("new prototypes", () => {
    let n = 0;
    const closing = proto => ({ __proto__: proto, return() { n++; return {}; } }), it = [1, 2].values();
    warm();
    Object.setPrototypeOf(it, closing(arrays));
    first(it);
    Object.setPrototypeOf(iterators, closing(Object.prototype));
    first([1]);
    Object.setPrototypeOf(iterators, Object.prototype);
    first([1]);
    return n;
});
show("proxy prototype", () => {
    const seen = [], get = (t, k, r) => { seen.push(String(k)); return Reflect.get(t, k, r); };
    class Child extends Plain {}
    Object.setPrototypeOf(Child.prototype, new Proxy(Plain.prototype, { get }));
    warm();
    return [first(new Child()), first(new Child()), seen];
});
show("large object as iterator", () => {
    const it = { next: () => ({ done: false, value: 1 }) }, list = { [I]: () => it };
    for (let i = 0; i < 80; i++) it["p" + i] = i;
    let n = 0;
    first(list); first(list);
    it.return = () => { n++; return {}; };
    return [first(list), n];
});

show("next assigned", () => {
    const next = arrays.next;
    let n = 0;
    warm();
    arrays.next = function () { n++; return next.call(this); };
    const r = [...[1, 2]];
    arrays.next = next;
    return [r, [...[3]], n];
});
show("next getter", () => {
    const next = arrays.next;
    let n = 0;
    return [changed(arrays, "next", { get() { n++; return next; } }, () => [[...[1, 2]], first([3])]), n];
});
show("next moves up", () => {
    const own = Object.getOwnPropertyDescriptor(arrays, "next"), r = [];
    const attempt = () => { try { r.push(first([1])); } catch (e) { r.push(e.name); } };
    warm();
    delete arrays.next; attempt();
    iterators.next = () => ({ done: false, value: "up" }); attempt();
    delete iterators.next; attempt();
    Object.defineProperty(arrays, "next", own); attempt();
    return r;
});

show("Symbol.iterator replaced", () => [changed(Array.prototype, I, { value: function* () { yield "gen"; } }, () => [first([1]), [...[1, 2]]]), first([1])]);
show("Symbol.iterator getter", () => {
    const seen = [], values = [].values;
    return [changed(Array.prototype, I, { get() { seen.push(this.length); return values; } }, () => [first([1]), first([1, 2])]), seen];
});
show("Symbol.iterator deleted", () => changed(Array.prototype, I, { value: undefined }, () => first([1])));
show("Symbol.iterator is entries", () => changed(Array.prototype, I, { value: [].entries }, () => [...["a", "b"]]));
show("own Symbol.iterator", () => {
    const a = [1, 2];
    warm();
    a[I] = () => [9].values();
    return [first(a), first([1]), first(a)];
});
show("subclass gains Symbol.iterator", () => {
    class List extends Array {}
    const a = List.of(1, 2), r = [first(a)];
    List.prototype[I] = function* () { yield "late"; };
    return [...r, first(a), first([1])];
});
show("array values elsewhere", () => {
    const o = { length: 2, 0: "a", 1: "b", [I]: [].values };
    return [[...o], [...{ __proto__: o }], changed(String.prototype, I, { value: [].values }, () => [..."a\u{1f49c}"].length)];
});
