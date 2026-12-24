const u = new Uint8Array(Uint8Array.of(3, 1, 2).buffer.transferToImmutable());
let log = "";
const spy = {valueOf() {log += "v"; return 0;}};
function check(f) { try { f(); print("no throw"); } catch (e) { print(e.name, log); } }
check(() => u.set([], spy)); check(() => u.fill(spy)); check(() => u.copyWithin(spy, 1));
check(() => u.reverse()); check(() => u.sort());
print(u.join(), u.with(0, 9).join(), u.toReversed().join(), u.toSorted().join());
print(u.subarray(1).join(), u.slice(1).join(), u.map(x => x + 4).join());
function Immutable() { return u; }
const a = Uint8Array.of(6, 7, 8);
a.constructor = {[Symbol.species]: Immutable};
check(() => a.slice()); check(() => a.map(x => {log += "m"; return x;}));
check(() => Uint8Array.of.call(Immutable, 4)); check(() => Int16Array.from.call(Immutable, [7]));
print(a.subarray(1) === u, u.join(), log);
