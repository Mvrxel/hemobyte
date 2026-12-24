// Loops and patterns step a plain array directly. Whatever changes the array, its iterator or next must still show
const show = (name, f) => { let r; try { r = f(); } catch (e) { r = e instanceof Error ? e.name + ": " + e.message : "threw " + String(e); } print(name, JSON.stringify(r)); };
const again = f => { let r; for (let i = 0; i < 4; i++) r = f(); return r; }, A = Array.prototype, P = Object.getPrototypeOf([][Symbol.iterator]()), { next } = P;
const walk = (a, f = () => {}) => { const r = []; for (const v of a) { r.push(v === undefined ? "undefined" : v); f(a, v, r.length); if (r.length > 12) break; } return r; };
const via = it => ({ [Symbol.iterator]: () => it });

show("plain", () => again(() => [walk([]), walk([1]), walk([1, "a", null, undefined, { x: 1 }, [2]])]));
show("grows", () => again(() => walk([1, 2], (a, v) => { if (v < 4) a.push(v + 2); })));
show("shrinks", () => again(() => walk([1, 2, 3, 4], (a, v) => { if (v === 2) a.length = 1; })));
show("empties then grows", () => { const a = [1, 2], it = a[Symbol.iterator](); a.length = 0; const r = [walk(via(it))]; a.push(5, 6, 7); return r.concat([walk(via(it)), walk(a)]); });
show("replaced elements", () => again(() => walk([1, 2, 3], (a, v, n) => { a[n] = -n; if (n > 4) a.length = 0; })));
show("shift", () => walk([1, 2, 3, 4, 5], a => a.shift())); show("unshift", () => walk([1, 2], a => { if (a.length < 6) a.unshift(0); })); show("splice", () => walk([1, 2, 3, 4], (a, v) => { if (v === 1) a.splice(1, 1); }));
show("holes", () => again(() => [walk([, 1, , 2, ,]), walk([1, 2, 3], (a, v) => { delete a[2]; })])); show("sparse", () => { const a = [1]; a[5] = 2; return walk(a); });
show("inherited at holes", () => { A[1] = "inherited"; try { return again(() => walk([0, , 2])); } finally { delete A[1]; } });
show("getter elements", () => { const a = [1, 2, 3]; let n = 0; Object.defineProperty(a, 1, { get: () => ++n, configurable: true }); return again(() => walk(a)); });
show("becomes slow", () => again(() => walk([1, 2, 3], (a, v) => { if (v === 1) Object.defineProperty(a, 2, { get: () => "got", configurable: true }); })));
show("frozen", () => again(() => [walk(Object.freeze([1, 2])), walk([1, 2, 3], a => Object.freeze(a))])); show("named", () => again(() => walk(Object.assign([1, 2], { x: 1 })))); show("subclass", () => again(() => walk(new (class extends Array { })(1, 2, 3))));
show("others", () => again(() => [walk("ab"), walk(new Uint8Array([1, 2])), walk((function () { return arguments; })(1, 2)), walk(new Set([1, 2])), walk(new Map([[1, 2]])), walk({ length: 2, 0: "a", 1: "b", [Symbol.iterator]: A.values }), walk(new Proxy([1, 2], {}))]));
show("other kinds", () => again(() => [walk([5, 6].entries()), walk([5, 6].keys()), walk([5, 6].values())]));

show("shared iterator", () => again(() => { const it = [1, 2, 3, 4, 5, 6].values(), r = []; for (const v of it) { r.push(v); if (v === 2) break; } const [a, b] = it; for (const v of it) { r.push([v]); for (const w of it) { r.push([[w]]); break; } } return [r, a, b, it.next()]; }));
show("moved by hand", () => again(() => { const it = [1, 2, 3, 4, 5].values(), r = []; for (const v of it) r.push(v, it.next().value ?? null); return r; }));
show("finished stays finished", () => { const a = [1], it = a.values(); const r = [walk(via(it))]; a.push(2); return r.concat([walk(via(it)), it.next()]); });
show("next replaced in the loop", () => { const r = []; try { for (const v of [1, 2, 3]) { r.push(v); P.next = () => ({ done: r.length > 4, value: "patched" }); } for (const v of walk([7, 8])) r.push(v); } finally { P.next = next; } return r.concat(walk([9])); });
show("own next", () => again(() => { const it = [1, 2].values(); let n = 0; it.next = () => ({ value: "own", done: n++ > 1 }); return walk(via(it)); }));
show("borrowed next", () => { const it = [1, 2].values(); return [walk(via({ next: () => it.next() })), walk(via({ __proto__: [3].values(), next: next.bind([4, 5].values()) }))]; });
show("wrong receiver", () => walk(via({ next }))); show("a string iterator", () => walk(via(Object.assign("ab"[Symbol.iterator](), { next })))); show("a set iterator", () => walk(via(Object.assign(new Set([1]).values(), { next }))));

show("patterns", () => again(() => { const [a, , b = "default", ...rest] = [1, 2, undefined, 4, 5], [[c, d] = [6, 7], { length }] = [, [8, 9]], [e, f] = [10], [g = e, ...h] = []; return [a, b, rest, c, d, length, e, f === undefined, g, h]; }));
show("swap", () => again(() => { let x = 1, y = 2; [x, y] = [y, x]; [x, [y]] = [y, [x]]; return [x, y]; })); show("pattern getter", () => { const a = [1, 2]; const seen = []; const [p = seen.push("p"), q = seen.push("q"), s = seen.push("s")] = a; return [p, q, s, seen]; });
show("parameters", () => again(() => [[1, 2], [3, 4]].map(([k, v]) => k + v).concat(Object.entries({ a: 1, b: 2 }).map(([k, v]) => k + v))));
show("generator", () => { function* g(a) { for (const v of a) { const sent = yield v; if (sent) a.push(sent); } } const it = g([1, 2]); return [it.next(), it.next("more"), it.next(), it.next(), it.next()]; });
show("throws in the body", () => { const it = [1, 2, 3].values(); try { for (const v of it) if (v === 2) throw "body"; } catch (e) { return [e, ...it]; } });
show("return closes", () => { const log = []; P.return = function () { log.push("return"); return {}; }; try { for (const v of [1, 2]) break; const [a] = [1, 2], [b, c] = [1]; for (const v of [1]); } finally { delete P.return; } return log; });
show("return sees the iterator", () => { const log = []; P.return = function () { log.push(this.next(), [...this], this.next()); return {}; }; try { for (const v of [1, 2, 3]) break; const [a] = [4, 5]; } finally { delete P.return; } return log; });
show("return throws", () => { P.return = () => { throw "return"; }; const r = []; try { for (const f of [() => { for (const v of [1, 2]) break; }, () => { for (const v of [1, 2]) throw "body"; }, () => { const [a] = [1]; }, () => { const [a, b] = [1]; return b; }]) try { r.push(f() ?? "fine"); } catch (e) { r.push(e); } } catch (e) { r.push("outside " + e); } finally { delete P.return; } return r; });
show("next getter", () => { const seen = [], log = []; Object.defineProperty(P, "next", { get() { seen.push(this); return next; }, configurable: true }); P.return = () => { log.push("return"); return {}; }; try { for (const v of [1, 2, 3]) { log.push(v); next.call(seen[seen.length - 1]); } for (const v of [1, 2]) { while (!next.call(seen[seen.length - 1]).done); break; } const it = seen[0]; for (const v of [7]) for (const w of { [Symbol.iterator]: () => it }) log.push(w); } finally { Object.defineProperty(P, "next", { value: next, writable: true, configurable: true }); delete P.return; } return log; });
show("getter throws in a step", () => { const a = [1, 2, 3], log = []; Object.defineProperty(a, 1, { get() { throw "element"; } }); P.return = () => { log.push("return"); return {}; }; try { for (const v of a) log.push(v); } catch (e) { log.push(e); } finally { delete P.return; } return log; });
show("nesting", () => { let n = 0; const f = () => { for (const v of [1]) { n++;[1].forEach(f); } }; try { f(); } catch (e) { return [e.name, e.message, n > 20]; } });
{ let s = 0; for (let n = 0; n < 200; n++) { const all = []; for (let i = 0; i < 50; i++) all.push([i, { i }, "s" + i]); for (const [i, o, t] of all) for (const v of [i, o.i, t.length]) s += v; } print(s); }
