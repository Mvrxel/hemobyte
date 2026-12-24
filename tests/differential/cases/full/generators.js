function* g() { try { const x = yield 1; print("got", String(x)); yield* inner(); } catch (e) { print("caught", String(e)); yield "recovered"; } finally { print("cleanup"); yield "from finally"; } return "done"; }
function* inner() { try { yield "i1"; yield "i2"; } finally { print("inner cleanup"); } }
const show = r => print(JSON.stringify(r));
let it = g(); show(it.next("ignored")); show(it.next("x")); show(it.throw("boom")); show(it.next()); show(it.next()); show(it.next());
it = g(); show(it.next()); show(it.return("early")); show(it.next()); show(it.return("again"));
it = g(); try { it.throw(new Error("unstarted")); } catch (e) { print(e.message); } show(it.next());
const fib = { *[Symbol.iterator]() { let [a, b] = [0, 1]; for (;;) { yield a; [a, b] = [b, a + b]; } } };
const out = []; for (const n of fib) { if (n > 1000) break; out.push(n); } print(out.join());
print(Math.max(...(function* () { yield* [3, 9, 2]; })()), new Map([[NaN, 1]]).get(NaN), [...new Set([0, -0, "0"])].length);
const m = new Map([[1, "a"], [2, "b"], [3, "c"]]); for (const [k] of m) { if (k === 1) { m.delete(2); m.set(4, "d"); } print(k); }
