// Loops can step built-in iterators without a result object, but only when no script could tell.
function show(name, f) {
    try { print(name, JSON.stringify(f())); } catch (e) { print(name, e instanceof Error ? e.name + ": " + e.message : e); }
}
const nextOf = x => x[Symbol.iterator]().next;
const step = (iterator, next) => { iterator.next = next; return [...iterator]; };

show("replaced on the prototype", () => {
    const proto = Object.getPrototypeOf([].values()), next = proto.next;
    let calls = 0;
    proto.next = function () { calls++; return next.call(this); };
    try { return [[...[1, 2]], calls]; } finally { proto.next = next; }
});
show("own", () => { let n = 0; return step([1, 2, 3].values(), () => ({ done: n > 1, value: n++ })); });
show("bound", () => step([1].values(), nextOf([]).bind([4, 5].values())));
show("proxy", () => {
    let calls = 0;
    return [step([1, 2].values(), new Proxy(nextOf([]), { apply(f, self) { calls++; return f.call(self); } })), calls];
});
for (const [name, other] of Object.entries({ array: [], string: "", map: new Map(), set: new Set() })) {
    show("receiver for " + name, () => step({ [Symbol.iterator]() { return this; } }, nextOf(other)));
    show("array iterator for " + name, () => step([1].values(), nextOf(other)));
    show("set iterator for " + name, () => step(new Set([1]).values(), nextOf(other)));
}
show("results", () => [[1].values(), "\u{1f49c}"[Symbol.iterator](), new Map([[1, 2]]).entries(), new Set([3]).values()]
    .map(it => [it.next(), it.next(), it.next()]));

show("hole", () => { Array.prototype[1] = "inherited"; try { return [...[1, , 3]]; } finally { delete Array.prototype[1]; } });
show("getter", () => { const a = [1, 2, 3]; Object.defineProperty(a, 1, { get() { a.push(9); return "got"; } }); return [...a]; });
show("grow", () => { const a = [1, 2], out = []; for (const x of a) { out.push(x); if (a.length < 5) a.push(x * 10); } return out; });
show("shrink", () => { const a = [1, 2, 3, 4], out = []; for (const x of a) { out.push(x); a.length = 2; } return out; });
show("stays exhausted", () => { const a = [1], it = a.values(), first = [...it]; a.push(2); return [first, [...it]]; });
show("map changes", () => {
    const m = new Map([[1, 1], [2, 2]]), out = [];
    for (const [k] of m) { out.push(k); if (k < 5) { m.delete(k); m.set(k + 2, 0); } }
    return out;
});
show("traps", () => { const seen = []; return [[...new Proxy([1, 2], { get(t, k) { if (typeof k === "string") seen.push(k); return t[k]; } })], seen]; });
show("throwing length", () => {
    const it = [].values.call({ get length() { throw "length"; } });
    let closed = 0;
    it.return = () => { closed++; return {}; };
    try { for (const x of it); } catch (e) { return [e, closed]; }
});
