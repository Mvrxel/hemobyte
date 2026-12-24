// A small tokenizer, parser and evaluator: realistic closures, maps, regexps and recursion.
const tokenize = source => [...source.matchAll(/\s*(?:(\d+(?:\.\d+)?)|([a-z]\w*)|(.))/g)].map(([, number, name, op]) => number ? { type: "number", value: +number } : name ? { type: "name", value: name } : { type: "op", value: op });
class Parser {
  static #power = { "=": 1, "<": 2, "+": 3, "-": 3, "*": 4, "/": 4, "^": 5 };
  #tokens; #at = 0;
  constructor(source) { this.#tokens = tokenize(source); }
  #next() { return this.#tokens[this.#at++]; }
  #peek() { return this.#tokens[this.#at]?.value; }
  #expect(value) { const t = this.#next(); if (t?.value !== value) throw new SyntaxError(`expected ${value}, got ${t?.value ?? "end"}`); }
  parse(level = 0) {
    let left = this.#atom();
    for (let op; (Parser.#power[op = this.#peek()] ?? -1) > level || (op === "^" && Parser.#power[op] >= level && level === 5);) { this.#next(); left = { op, left, right: this.parse(op === "^" || op === "=" ? Parser.#power[op] - 1 : Parser.#power[op]) }; }
    return left;
  }
  #atom() {
    const t = this.#next();
    if (t?.type === "number") return t.value;
    if (t?.type === "name") { if (this.#peek() !== "(") return t.value; this.#next(); const args = []; while (this.#peek() !== ")") { args.push(this.parse()); if (this.#peek() === ",") this.#next(); } this.#next(); return { call: t.value, args }; }
    if (t?.value === "(") { const inner = this.parse(); this.#expect(")"); return inner; }
    if (t?.value === "-") return { op: "-", left: 0, right: this.parse(4) };
    throw new SyntaxError("unexpected " + (t?.value ?? "end"));
  }
}
const operators = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b, "^": (a, b) => a ** b, "<": (a, b) => +(a < b) };
const scope = new Map([["pi", 3.14159], ["max", Math.max], ["if", (c, a, b) => c ? a : b]]);
const evaluate = node => {
  if (typeof node === "number") return node;
  if (typeof node === "string") { if (!scope.has(node)) throw new ReferenceError(node + " is undefined"); return scope.get(node); }
  if (node.call) return evaluate(node.call)(...node.args.map(evaluate));
  if (node.op === "=") { const v = evaluate(node.right); scope.set(node.left, v); return v; }
  return operators[node.op](evaluate(node.left), evaluate(node.right));
};
for (const line of ["1 + 2 * 3", "(1 + 2) * 3", "2 ^ 3 ^ 2", "x = y = 7", "x * -y", "max(1, x, 3) / 2", "if(1 < 2, pi, 0)", "10 - 4 - 3", "z + 1", "(1 + 2", "* 3", "0.1 + 0.2", "1 / 0"]) {
  let result; try { result = evaluate(new Parser(line).parse()); } catch (e) { result = `${e.name}: ${e.message}`; }
  print(line.padEnd(20) + " => " + result);
}
const words = "the quick brown fox jumps over the lazy dog the end".split(" ");
const counts = words.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map());
print([...counts].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)).slice(0, 4).map(([w, n]) => `${w}=${n}`).join(", "));
