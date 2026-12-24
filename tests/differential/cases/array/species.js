let log = "";
const a = [2, , 5];
Object.defineProperty(a, "constructor", {
  get() {
    log += "C";
    return { get [Symbol.species]() {
      log += "S";
      return function (n) { log += "N" + n; this.size = n; };
    } };
  }
});
function show(r) {
  print(log + " " + Array.isArray(r) + " " + r.size + ":" + r.length + " " + r[0] + ":" + (1 in r) + ":" + r[2]);
  log = "";
}
show(a.map((x, i) => { log += "M" + i; return x * 2; }));
show(a.filter(x => x > 2));
show(a.slice(1));
show(a.flat());
show(a.flatMap(x => [x, x]));
show(a.concat([7]));
show(a.toReversed());
show(a.splice(0, 2));
const b = [1];
b.constructor = { [Symbol.species]: null };
print(Array.isArray(b.slice()) + " " + (Array[Symbol.species] === Array));
b.constructor = null;
try { b.slice(); } catch (e) { print(e.name); }
b.constructor = { [Symbol.species]: () => 0 };
try { b.map(x => log += x); } catch (e) { print(e.name + log); }
b.constructor = { get [Symbol.species]() { throw "species"; } };
try { b.splice(0, 1); } catch (e) { print(e + " " + b.join()); }
const generic = { get constructor() { throw 1; }, length: 1, 0: 4 };
print(Array.prototype.slice.call(generic).join() + " " + Array.of.call(() => 0, 6).join() + " " + Array.from.call(() => 0, generic).join());
