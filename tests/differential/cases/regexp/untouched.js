// A RegExp that scripts have not changed skips the observable steps of replace, match and split. Change one step at a
// time and run them all. Deletions come last, because a restored property gets a new place on the prototype.
const P = RegExp.prototype, saved = Object.getOwnPropertyDescriptors(P), species = Object.getOwnPropertyDescriptor(RegExp, Symbol.species);
const calls = [r => "xabay".replace(r, "[$1]"), r => "xabay".replace(r, (m, g) => m + g), r => "xabay".match(r), r => "xabay".split(r), r => "xabay".split(r, 2)];
let log = "";
function run(name, change, make = () => /(a)|b/g) {
    const out = [];
    log = "";
    for (const call of calls) {
        try { const r = make(); change(r); out.push(JSON.stringify(call(r)), r.lastIndex); }
        catch (e) { out.push(e.name); }
        Object.defineProperties(P, saved);
        Object.defineProperty(RegExp, Symbol.species, species);
    }
    print(name, out.join(" "), log);
}
const getter = (o, key, f) => Object.defineProperty(o, key, { get: f, configurable: true });
const { exec } = P, { get: flags } = saved.flags;
run("untouched", () => {});
run("own exec", r => { r.exec = () => { log += "e"; return null; }; });
run("own flags", r => { Object.defineProperty(r, "flags", { value: "" }); });
run("frozen", r => { Object.freeze(r); });
run("other prototype", r => { Object.setPrototypeOf(r, { __proto__: P, exec() { log += "e"; return null; } }); });
run("subclass", () => {}, () => new (class extends RegExp { exec(s) { log += "e"; return super.exec(s); } })("(a)|b", "g"));
run("assigned exec", () => { P.exec = function (s) { log += this.lastIndex; return exec.call(this, s); }; });
run("exec getter", () => { getter(P, "exec", () => { log += "g"; return exec; }); });
run("bound exec", () => { P.exec = exec.bind(/a/g); });
run("flags getter", () => { getter(P, "flags", function () { log += "f"; return flags.call(this); }); });
for (const name of ["hasIndices", "global", "ignoreCase", "multiline", "dotAll", "unicode", "sticky"])
    run(name, () => { getter(P, name, () => { log = "read"; return name === "unicode" || name === "sticky"; }); }, () => /(a)|b|\B/gi);
const other = function (r, f) { log += f; return /b/y; };
other[Symbol.species] = other;
run("constructor", () => { P.constructor = other; });
run("other species", () => { getter(RegExp, Symbol.species, () => other); });
run("constructor getter", () => { getter(P, "constructor", () => { log += "c"; }); });
run("species", () => { getter(RegExp, Symbol.species, () => { log += "s"; return RegExp; }); });
run("match getter", () => { getter(P, Symbol.match, () => { log += "m"; return saved[Symbol.match].value; }); });
for (const last of [2, -0, "1", { valueOf() { log += "v"; return 1; } }])
    for (const f of ["", "g", "y", "gy", "gu"]) run(f, r => { r.lastIndex = last; }, () => new RegExp("(a)|b", f));
run("named", () => {}, () => /(?<n>a)|(?<m>b)/g);
run("empty", () => {}, () => /(?:)|(b)/g);
// The replacer and the arguments can change everything after the matches are known.
const during = (r, f) => { try { print("abab".replace(r, f), r.lastIndex, String(r)); } catch (e) { print(e.name, r.lastIndex); } P.exec = exec; };
const r = /(a)(x)?|b/g;
during(r, (...a) => { r.compile("(y)(z)(w)", "g"); return JSON.stringify(a); });
during(/(a)|b/g, function (m) { P.exec = () => null; return "aba".replace(/b/g, m); });
during(/a/g, () => { throw new RangeError(); });
during(/b/g, { toString() { P.exec = function () { log += "late"; return null; }; return "$&$&"; } });
print("a-b".split(/-/, { valueOf() { P.exec = () => null; return 9; } }).length, log);
P.exec = exec;
// Pieces, surrogate pairs and limits.
print(["a,b,,c".split(/,/), "".split(/x/), "".split(/(?:)/), "abc".split(/(?:)/), "abc".split(/$/), "a\nb".split(/^/m), "abc".split(/(?<=b)/),
    "abc".split(/(b)(z)?/), "abc".split(/b/, 4294967297), "abc".split(/b/, -1), "a1b2".split(/(\d)/, 3), "aba".split(/a/y)].map(x => JSON.stringify(x)).join(" "));
for (const f of ["g", "gu", "gv"]) print(JSON.stringify(["😀b".split(new RegExp("(?:)", f)), "😀b".match(new RegExp("", f)).length, "😀b".replace(new RegExp("(?:)", f), "-")]));
print("abc".replace(/(?<n>a)|(?<m>b)/g, "[$<n>$<m>]"), "ab".replace(/(?<n>a)/, (...a) => JSON.stringify(a)));
print("xyz".replace(/y/g, "[$`|$'|$&|$$|$0|$1]"), "ab".replace(/(a)(b)/, "$2$1$3$01$10"), "a".repeat(101).replace(new RegExp("(a)".repeat(101)), "$99$100"));
run("moved exec", () => { delete P.exec; P.exec = function () { log += "m"; return null; }; });
run("deleted exec", () => { delete P.exec; });
run("deleted flags", () => { delete P.flags; });
