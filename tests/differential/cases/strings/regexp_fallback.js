const hit = "😀aba".match("(a)b");
print(hit[0], hit[1], hit.index, hit.input, "abc".match("z"));
print("abc".match()[0].length, "abc".search(), "a.b".search("\\."), "abc".search("x"));
const all = "aba".matchAll("a");
print(all.next().value.index, all.next().value.index, all.next().done);
const empty = "x".matchAll();
print(empty.next().value.index, empty.next().value.index, empty.next().done);
try { "x".match("["); } catch (e) { print(e.name); }

const receiver = { toString() { print("receiver"); return "abc"; } };
const pattern = {
    get [Symbol.search]() { print("search"); return null; },
    get [Symbol.match]() { print("match"); return false; },
    toString() { print("pattern"); return "b"; }
};
print(String.prototype.search.call(receiver, pattern));

// Construction uses the intrinsic, but the new object's symbol method is looked up at call time.
const proto = RegExp.prototype;
globalThis.RegExp = function () { throw "unexpected global RegExp"; };
proto[Symbol.matchAll] = function (s) { return this.source + ":" + this.flags + ":" + typeof s; };
print(String.prototype.matchAll.call(123, "2"), "abc".search("b"));
