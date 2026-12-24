// Loops, spread, destructuring, helpers and yield* step generators without calling next where nothing can tell
const G = Object.getPrototypeOf(function* () {}).prototype, { next } = G, log = [];
const show = (name, f) => { log.length = 0; let r; try { r = f(); } catch (e) { r = e instanceof Error ? e.name + ": " + e.message : "threw " + String(e); } print(name, JSON.stringify(r) + (log.length ? " " + log.join() : "")); };
function* count(n) { try { for (let i = 0; i < n; i++) log.push("sent " + (yield i)); return "end"; } finally { log.push("closed"); } }
function* outer(inner) { log.push("result " + (yield* inner)); yield "after"; }
const two = f => [f(count(2)), f(outer(count(2))), f(outer(outer(count(2)))), f(outer([1, 2])), f(outer("ab")), f(outer(new Set([1, 2]))), f(outer(new Map([[1, 2]])))];

show("spread", () => two(g => [...g]));
show("for-of", () => two(g => { const r = []; for (const v of g) r.push(v); return r; }));
show("break", () => two(g => { for (const v of g) { if (v !== 0) break; } return [...g]; }));
show("destructuring", () => two(g => { const [a, , ...rest] = g; return [a, rest]; }));
show("short", () => two(g => { const [a] = g; return [a, ...g]; }));
show("from", () => two(g => Array.from(g, x => x)));
show("helpers", () => two(g => g.map(x => x).filter(x => x !== null).take(2).toArray()));
show("drop", () => two(g => [...g.drop(1)]));
show("by hand", () => two(g => [g.next("a"), g.next("b"), g.next("c"), g.next("d"), g.next("e"), g.return("r"), g.next()]));
show("return", () => two(g => [g.next(), g.return("early"), g.next()]));
show("throw", () => two(g => { try { g.next(); g.throw("hand"); } catch (e) { return ["caught " + e, g.next()]; } return ["swallowed", g.next()]; }));
show("order of keys", () => Object.keys(count(1).next()).concat(Object.keys(outer([1]).next()), Object.keys(outer(count(1)).next())));
show("new result each time", () => { const g = outer([1, 1]); const a = g.next(), b = g.next(); a.value = "changed"; return [a, b, a === b, Object.isExtensible(a), Object.getPrototypeOf(a) === Object.prototype]; });

// yield* hands on what another iterator returned, whatever it is
const own = (...results) => ({ [Symbol.iterator]() { return this; }, next(v) { log.push("next " + v + " " + arguments.length); return results.shift(); }, return(v) { log.push("return " + v); return { done: true, value: v }; } });
const same = { value: "same", done: false, extra: 1 };
show("identity", () => { const g = outer(own(same, same, { done: true, value: "v" })); return [g.next() === same, g.next(5) === same, g.next(6)]; });
show("getters", () => { const g = outer(own({ get done() { log.push("done"); return false; }, get value() { log.push("value"); return 1; } }, { get done() { log.push("done"); return 1; }, get value() { log.push("value"); return 2; } })); return [...g]; });
show("values that look like results", () => [...outer([{ value: 1, done: true }, undefined, null])].concat([...outer((function* () { yield { done: true }; yield undefined; yield null; })())]));
show("not an object", () => [...outer(own(1))]); show("undefined result", () => [...outer(own())]); show("null result", () => { for (const x of own(null)); });
show("arguments", () => { for (const x of own({ value: 1, done: false }, { done: true })); return [...outer(own({ value: 1, done: false }, { done: true }))]; });

// next replaced, borrowed or reached recursively
show("own next", () => { const g = count(3); g.next = function () { log.push("own"); return { value: "own", done: log.length > 3 }; }; return [...g]; });
show("borrowed next", () => { const g = count(2); return [...{ [Symbol.iterator]: () => ({ next: () => g.next() }) }].concat([...{ [Symbol.iterator]: () => ({ __proto__: g }) }]); });
show("wrong receiver", () => { for (const x of { [Symbol.iterator]: () => ({ next }) }); });
show("running", () => { let g; function* self() { yield 1; yield* g; } g = self(); return [...g]; }); show("running loop", () => { let g; function* self() { for (const x of g) yield x; } g = self(); return [...g]; });
show("patched next", () => { G.next = function (v) { log.push("patched"); return next.call(this, v); }; try { return [...count(2)].concat([...outer(count(1))]); } finally { G.next = next; } });
show("prototype chain", () => { const g = count(2); Object.setPrototypeOf(g, { __proto__: G, next() { log.push("closer"); return super.next(); } }); return [...g]; });
show("throws inside", () => { function* bad() { yield 1; throw new TypeError("inside"); } const g = bad(), r = []; try { for (const x of g) r.push(x); } catch (e) { r.push(e.message); } return r.concat([...g], g.next()); });
show("throws in yield*", () => { function* bad() { yield 1; throw "deep"; } function* wrap() { try { yield* bad(); } catch (e) { yield "caught " + e; } } return [...wrap(), ...outer(wrap())]; });
show("body throws", () => { try { for (const x of outer(count(5))) throw "body " + x; } catch (e) { return e; } });
show("stack", () => { function* bad() { yield 1; throw new Error("where"); } try { for (const x of outer(bad())); } catch (e) { return e.stack.split("\n").filter(l => l && !l.includes("(native)")).map(l => l.trim().split(" ").slice(0, 2).join(" ")); } });
show("deep", () => { function* tree(n) { if (n > 0) { yield* tree(n - 1); yield n; yield* tree(n - 1); } } let s = 0; for (const x of tree(10)) s = s * 3 + x | 0; return s; });
show("many registers", () => { function* wide(a, b, c, d) { const e = a + b, f = [c, d]; let { x, y } = { x: e, y: f }; for (const k of [1, 2]) { let z = k * 2; yield [a, b, c, d, e, f, x, y, z]; z++; yield z; } return a; } return [...wide(1, 2, 3, 4), ...outer(wide("a", "b", "c", "d"))]; });
{ const keep = []; for (let i = 0; i < 300; i++) { const g = outer(outer(count(20))); g.next(); keep.push(g); } let s = 0; for (let n = 0; n < 15; n++) for (const g of keep) { const r = g.next({ junk: Array(10).fill(n) }); s += r.value; } print(s); }
