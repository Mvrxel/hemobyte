// A SyntaxError from text that a program compiles has its own properties for the place, which also starts its stack.
const thrown = f => { try { f(); } catch (e) { return e; } };
const place = e => e.lineNumber + ":" + e.columnNumber;
const say = (label, f) => { const e = thrown(f); if (!e) return print(label, "accepted"); print(label, place(e), e.stack.startsWith("    at " + e.fileName + ":" + place(e) + "\n"), e.message); };
const code = text => say(JSON.stringify(text), () => (0, eval)(text));
const dynamic = (...parts) => say("Function " + JSON.stringify(parts), () => Function(...parts));

for (const f of [() => eval("("), () => (0, eval)("\n ("), () => Function("("), () => (function* () {}).constructor("a b", ""), () => (async () => 1).constructor("(")]) {
  const e = thrown(f);
  print(Reflect.ownKeys(e).join(), e instanceof SyntaxError, e.fileName, place(e));
  for (const k of ["fileName", "lineNumber", "columnNumber"]) { const d = Object.getOwnPropertyDescriptor(e, k) ?? {}; print(k, typeof d.value, d.writable, d.enumerable, d.configurable); }
}
// Only an error that finds a fault in source text has them.
print([() => { throw SyntaxError("x"); }, () => new RegExp("("), () => BigInt("z"), () => null.x].map(f => Reflect.ownKeys(thrown(f)).join()).join(" | "));

// Columns count code points. Only a line feed starts a line.
["é é", "'é𝒳' 1", "/* 𝒳\n日本 */ é é", "a\r\nb c", "a\rb c", "a\u2028b c", "\n\n\t x = {\n  é: 1 }\n  𝒳 1", "`a\n${1}\n` 1", "x = /é(/", "'\n'", "'é", "/* \n", "#!é\n1 1"].forEach(code);
// The text of a dynamic function starts after the parameters, which it puts on the first line.
dynamic("a b", ""); dynamic("é", "𝒳 é", ""); dynamic("a,\n b c", ""); dynamic("a", "b\n", "c d", ""); dynamic("é é"); dynamic("a", "\n\n  é é"); dynamic("a", "return `\n${\n1 1}`");
dynamic("a, a", "'use strict'"); dynamic("a = 1", "\n 'use strict'"); dynamic("a", "'"); dynamic("a", "("); dynamic("a,", ")");
// An escape that is not allowed is where its backslash is, on whatever line of the literal.
["`é\\x1`", "`a\n\\u1`", "`a\n${1}\n é\\01`", "'use strict'; 'é\\n\\\n\\07'", "'é\\07'; 'use strict'", "'use strict'; 010"].forEach(code);
// An assignment is checked after its operator, a declaration after the name, and a function's names and parameters in its body.
["1 = 2", "f() &&= 1", "'use strict'; f() = 1", "'use strict'; eval = 1", "1++", "++1", "for (1 of 2);", "new import('a')",
  "let a; let a", "let é; { var é }", "{ function a() {} let a }", "{ async function a() {} async function a() {} }", "'use strict'; var eval", "try {} catch (e) { let e }",
  "(a, a) => 1", "(a, a) => {\n 1 }", "function f(a, a) {\n 'use strict' }", "function eval() { 'use strict' }", "'use strict'; (function eval() {\n})", "'use strict'; function arguments() {}",
  "({ get a(b) {} })", "({ set a(...b) {} })", "({ set a() {} })", "({ __proto__: 1,\n __proto__: 2 })", "({ __proto__: 1, __proto__: 2, a })",
  "class C { get constructor() {} }", "class C { static prototype() {} }", "class C { constructor\n = 1 }", "class C { constructor() {} constructor() {} }",
  "class C { #a; #a; }", "class C { #a() {} #a() {\n} }", "class C { get #a() {} get #a() {} }", "class C { #constructor }"].forEach(code);
print(typeof eval("(class eval { constructor() { 'use strict'; } })"));
