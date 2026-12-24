const s = { toString() { print("string"); return "a:b"; } };
const x = {
    get [Symbol.matchAll]() { print("matchAll"); return 1; },
    get [Symbol.match]() { print("match"); return true; },
    get flags() { print("flags"); return "i"; },
    get [Symbol.replace]() { print("replace"); return 1; }
};
for (const name of ["matchAll", "replaceAll", "includes", "startsWith", "endsWith", "replace"]) {
    try { String.prototype[name].call(s, x); } catch (e) { print(name, e.name, e.message); }
}
const plain = { [Symbol.match]: false, [Symbol.split]: null, [Symbol.replace]: null, toString() { return ":"; } };
print("a:b".split(plain).join("/"), "a:b".replaceAll(plain, "!"), "a:b".includes(plain));
try { "x".matchAll({ [Symbol.match]: true }); } catch (e) { print(e.name, e.message); }
try { "x".split({ get [Symbol.split]() { throw "split trap"; } }); } catch (e) { print(e); }
