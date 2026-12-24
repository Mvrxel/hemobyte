print(String(Symbol()), String(Symbol("")), String(Symbol.for("key")), String(Symbol.match));
print(String(Symbol("😀\ud800")).charCodeAt(9));
try { new String(Symbol("x")); } catch (e) { print(e.name, e.message); }
try { String(Object(Symbol("x"))); } catch (e) { print(e.name, e.message); }

const receiver = { toString() { throw new Error("unexpected conversion"); } };
const extra = {};
const hook = {};
function check(value, arg) {
    print(this === hook, value === receiver, arguments.length, arg === extra);
    return extra;
}
hook[Symbol.match] = check;
hook[Symbol.matchAll] = check;
hook[Symbol.search] = check;
hook[Symbol.split] = check;
hook[Symbol.replace] = check;
hook.flags = "ig";
for (const name of ["match", "matchAll", "search", "split", "replace", "replaceAll"]) {
    print(name, String.prototype[name].call(receiver, hook, extra) === extra);
}
String.prototype[Symbol.replace] = function () { return "boxed"; };
print("abc".replace("b", "!"), "abc".replace(new String("b"), "!"));
delete String.prototype[Symbol.replace];
