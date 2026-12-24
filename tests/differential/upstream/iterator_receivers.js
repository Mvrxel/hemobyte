const arrayNext = [].values().next;
const strNext = ""[Symbol.iterator]().next;
const a = [1].values();
const s = "x"[Symbol.iterator]();
const ap = Object.getPrototypeOf(a);
const sp = Object.getPrototypeOf(s);
const common = Object.getPrototypeOf(ap);
print(ap !== sp, common === Object.getPrototypeOf(sp), common[Symbol.iterator].call(3));
print(ap[Symbol.toStringTag], sp[Symbol.toStringTag], Array.prototype[Symbol.iterator].name);
print(Object.keys(a.next()).join(), Object.keys(s.next()).join());
function wrong(method, receiver) {
    try { method.call(receiver); print("unexpected success"); }
    catch (e) { print(e.name); }
}
wrong(arrayNext, s);
wrong(strNext, a);
wrong(arrayNext, ap);
wrong(strNext, Object.create(sp));
wrong(String.prototype[Symbol.iterator], null);
wrong(Array.prototype.keys, undefined);

let reads = 0;
const o = Object.create({1: "inherited"});
o.length = 2;
Object.defineProperty(o, "0", { get() { reads++; throw "read"; } });
print(Array.prototype.keys.call(o).next().value, reads);
const v = Array.prototype.values.call(o);
try { v.next(); } catch (e) { print(e, reads); }
print(v.next().value, v.next().done);

let depth = 0;
const reenter = Array.prototype.values.call({
    get length() {
        if (depth++) return 0;
        print("nested", reenter.next().done);
        return 1;
    },
    0: "outer"
});
print(reenter.next().value, reenter.next().done, depth);
