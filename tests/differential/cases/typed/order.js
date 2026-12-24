let log = "";
function n(x) { return {valueOf() { log += "v" + x; return x; }}; }
const iter = {
  get length() { throw "read length"; },
  [Symbol.iterator]() {
    let i = 0;
    return {next() { log += "n"; return i < 2 ? {value: n(++i)} : {done: true}; }};
  }
};
function map(v, i) { log += "m" + i; return n(this.x + (+v) + i); }
function C(len) { log += "c" + len; return new Int16Array(len); }
print(Uint8Array.from.call(C, iter, map, {x: 5}).join(), log);
log = ""; print(new Uint8Array(iter).join(), log);
const source = {get length() {log += "l"; return n(2);}, get 0() {log += "a"; return n(3);},
  get 1() {log += "b"; return n(7);}};
log = ""; print(Int16Array.from.call(C, source, map, {x: 6}).join(), log);
const a = new Uint8Array(3);
log = ""; a.set(source, n(1)); print(a.join(), log);
log = ""; a.fill(n(9), n(1), n(2)); print(a.join(), log);
a.constructor = {get [Symbol.species]() {log += "s"; return C;}};
log = ""; print(a.slice(n(1), n(3)).join(), log);
log = ""; print(a.map((x, i) => {log += i; return x + 256;}).join(), log);
log = ""; print(a.filter((x, i) => {log += i; return x;}).join(), log);
log = ""; print(a.with(-1, 44).join(), a.toReversed().join(), a.toSorted().join(), log);
function short(n) { return new Uint16Array(n - 1); }
try { Int32Array.of.call(short, 1); } catch (e) { print(e.name); }
try { Uint8Array.from.call(Array, [1]); } catch (e) { print(e.name); }
log = ""; try { a.with(7, n(4)); } catch (e) { print(e.name, log); }
