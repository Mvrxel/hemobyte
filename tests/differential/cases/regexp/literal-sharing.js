// Evaluating a literal again makes a new object, whatever happened to the earlier ones.
function make() { return /(?<word>b+)|c/g; }
const first = make(), second = make();
first.note = "mine";
print(first === second, first.lastIndex, first.exec("abbc").groups.word, first.lastIndex, second.lastIndex, make().lastIndex, second.note);

// compile() changes one object: not the literal, not a copy and not an object from the same literal.
const copy = new RegExp(first), again = make();
print(first.compile("x", "i") === first, String(first), first.lastIndex, first.test("X"), first.test("bb"));
print(String(copy), copy.test("bb"), copy.test("X"), String(second), second.exec("abb")[0], String(make()), make().test("c"));
first.compile(again);
again.compile("only");
print(String(first), first.exec("bbb").groups.word, String(again), again.test("bbb"));

// A flags string and equal string constants of the same function stay apart.
function flags(text) {
    const parts = [];
    for (let i = 0; i < 3; i++) parts.push("g", text.replace(/a/g, "i"), text.replace(/a/i, "g"), text.replace(/B/gi, "gi"), "i", "gi", "", /a/.flags, /a/g.flags);
    return parts.join();
}
print(flags("aAbB"));

// The same literal runs again inside its own callback, recursively and from several closures.
const nest = (text, depth) => text.replace(/\w(\d)?/g, (match, digit) => depth ? `<${nest(match + depth, depth - 1)}${digit ?? "-"}>` : match);
print(nest("a1 b", 2));
const makers = [1, 2, 3].map(n => () => { const re = /./y; re.lastIndex = n; return re; });
print(makers.map(maker => maker().exec("abcd")[0] + maker().lastIndex).join());

// Coercing lastIndex can replace the pattern of the object that is about to match.
function late() {
    const re = /a/g;
    re.lastIndex = { valueOf() { re.compile("b", "g"); return 1; } };
    const match = re.exec("aab");
    return `${match && match.index} ${re} ${re.lastIndex}`;
}
print(late(), late());

// Literals in loop conditions, default values and class fields.
let source = "aaab", steps = 0;
while (/^a/.test(source)) { source = source.slice(1); steps++; }
class Field { pattern = /q/g; static shared = /s/g; }
const defaults = (re = /d/g) => re;
defaults().lastIndex = 5;
print(steps, source, new Field().pattern === new Field().pattern, Field.shared === Field.shared, defaults().lastIndex);
const results = [];
for (const part of ["x1", "y", "z22"]) for (let match, re = /\d/dg; (match = re.exec(part));) results.push(part + match.indices[0]);
print(results.join(" "));
