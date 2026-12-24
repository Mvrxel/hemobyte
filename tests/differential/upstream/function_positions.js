// The columns of these functions depend on where a parser says a member, a class without a constructor or a parenthesis starts.
const at = f => [f.fileName.replace(/^.*function_positions/, ""), f.lineNumber, f.columnNumber].join(":");
const where = (f, frames) => { try { f(); } catch (e) { return e.stack.split("\n").slice(0, frames).map(l => l.trim().replace(/\(.*function_positions/, "(")).join(" "); } };
class Empty {}
class Fields { x = 1;
  static y = 2; }
class Derived extends Empty {
}
print(at(Empty), at(Fields), at(Derived), at(class {}));
class Members { get g() { return 1; } static set s(v) {} static async a() {} static *gen() {} }
const get = (o, k) => Object.getOwnPropertyDescriptor(o, k);
print(at(get(Members.prototype, "g").get), at(get(Members, "s").set), at(Members.a), at(Members.gen));
// Columns count code points: one for é and for 𝒳, whatever they take in memory.
const é = "héé𝒳", wide = function () {}, /* 日本 */ after = () => {};
print(at(wide), at(after));
print(at(eval("(function () {})")), at(eval("\n  (() => 1)")), at(eval("(class { constructor() {} })")));
// A dynamic function is compiled in parentheses, so its first line starts one column later than its own text.
const G = (function* () {}).constructor, A = (async () => 1).constructor;
print(at(Function("return 1")), at(Function("a", "b", "")), at(G("")), at(A("")), at(Function("f = () => 1", "return f")()));
print(where(Function("a = missing", ""), 1), "|", where(Function("missing"), 1), "|", where(() => Function("a b", ""), 1));
// The position of a class also shows when its constructor has not reached its first statement.
class Fails { x = missing; }
class Inherits extends Fails {
  }
print(where(() => new Fails(), 2), "|", where(() => new Inherits(), 3));
