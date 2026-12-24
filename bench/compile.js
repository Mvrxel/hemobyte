// Compile a large script once: 400 generated modules of classes, async code, patterns and templates.
const unit = String.raw`
const settings@ = { retries: 3, delay: 250, names: ["alpha@", 'beta', "gam\u006da"], nested: { on: true, off: !1 }, ["key" + @]: null };
class Service@ extends Base {
    static #count = 0;
    #queue = [];
    options = { ...settings@, id: @ };
    constructor(name = "service@", ...rest) { super(name); this.rest = rest; Service@.#count++; }
    get size() { return this.#queue.length; }
    static get count() { return Service@.#count; }
    async push(item, { urgent = false, tags: [first, ...others] = [] } = {}) {
        if (!item || typeof item !== "object") throw new TypeError(${"`"}item ${"${"}String(item)} is not an object in @${"`"});
        for (let attempt = 0; attempt < this.options.retries; attempt++) {
            try { await this.send(item, attempt * this.options.delay); break; }
            catch (error) { if (attempt === 2 || /fatal|denied\s+@/i.test(error?.message ?? "")) throw error; }
            finally { this.last = attempt; }
        }
        urgent ? this.#queue.unshift(item) : this.#queue.push({ ...item, first, others });
        return this;
    }
    *[Symbol.iterator]() { yield* this.#queue; }
}
function parse@(text, limit = 0x40) {
    let depth = 0, out = [], start = 0;
    scan: for (let i = 0; i < text.length && out.length <= limit; ++i) {
        switch (text.charCodeAt(i)) {
        case 40: case 91: depth++; continue scan;
        case 41: case 93: if (--depth < 0) return { error: "unbalanced", at: i }; break;
        case 44: if (depth === 0) { out.push(text.slice(start, i).trim()); start = i + 1; } break;
        default: if (depth > 1e3) break scan;
        }
    }
    return (out.push(text.slice(start).trim()), { parts: out, sum: out.map(Number).filter(n => !isNaN(n)).reduce((a, b) => a + b, 0) });
}
var total@ = parse@("1, 2, (3, 4), @").sum + new Service@().options.id ** 2 % 7;
total += total@;
`;
let source = "class Base { constructor(name) { this.name = name; } send() {} }\nvar total = 0;\n";
for (let i = 0; i < 400; i++) source += unit.replaceAll("@", i);
(0, eval)(source);
print(source.length + " " + total);
