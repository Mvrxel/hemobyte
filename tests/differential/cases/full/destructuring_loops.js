// Patterns and spread inside for-of and for-in.
let log = [];
const say = (x) => { log.push(x); return x; };
const show = (label, ...xs) => print(label, JSON.stringify(xs));
const iter = (n, make, name) => ({ [Symbol.iterator]() { let i = 0; return { next() { return i < n ? { value: make(i++), done: false } : { done: true }; }, return() { say("return " + name); return {}; } }; } });
const pair = (name) => (i) => iter(3, (j) => i * 10 + j, name);
const flush = (label) => { show(label, ...log); log = []; };

{ let out = []; for (const [k, v] of new Map([["a", 1], ["b", 2]])) out.push(k + v); show("map entries", out); }
{ let out = []; for (let { a, b = 2, ...r } of [{ a: 1 }, { a: 3, b: 4, c: 5 }]) out.push([a, b, r]); show("objects", out); }
{ let a, o = {}; for ([a, o.x = 9] of [[1, 2], [3]]) say([a, o.x]); flush("assignment head"); }
{ let fs = []; for (const [i, { j }] of [[1, { j: 2 }], [3, { j: 4 }]]) fs.push(() => i * j); show("fresh per iteration", fs[0](), fs[1]()); }
{ let out = []; for (const [first, ...rest] in { abc: 1, de: 2 }) out.push(first, rest); show("for-in keys", out); }
for (const [a] of iter(2, pair("inner"), "outer")) say(a); flush("inner closes each time");
for (const [a] of iter(2, pair("inner"), "outer")) { if (a === 0) continue; break; } flush("break closes outer");
outer: for (const x of [1, 2]) { for (const [a] of iter(2, pair("inner"), "outer")) { say(a); continue outer; } } flush("continue outer");
const take = (n) => { for (const [a, b] of iter(5, pair("inner"), "outer")) if (b === n) return [...[a, b]]; };
show("return", take(11)); flush("return closes outer");
try { for (const [a = (() => { throw "bad"; })()] of iter(2, () => iter(1, () => undefined, "inner"), "outer")); } catch (e) { say(e); } flush("throw closes both, inner first");
try { for (const { a } of iter(2, () => null, "outer")); } catch (e) { say(e.name); } flush("nullish item closes outer");
{ let all = []; for (const x of [[1, 2], "ab", new Set([3])]) all = [...all, ...x]; show("spread in a loop", all); }
{ let m = []; for (const xs of [[3, 9], [7], []]) m.push(Math.max(...xs, 5)); show("call spread in a loop", m); }
