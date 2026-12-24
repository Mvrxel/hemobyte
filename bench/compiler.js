// Compile a JavaScript subset: scan, parse, fold constants, resolve names, minify, emit bytecode and
// run it on a stack machine. Compiling the minified source again must give the same bytecode.
const program = `
// A pseudorandom sequence that every later step draws from.
const seed = 1;
let state = seed * 2654435 + 1;
function random(limit) {
    state = state ^ state << 13;
    state = state ^ state >>> 17;
    state = state ^ state << 5;
    return (state >>> 0) % limit;
}

/* Sort by a key without changing
   the order of equal items. */
function sortBy(items, key) {
    if (items.length < 2) return items;
    const middle = items.length >> 1;
    const left = sortBy(items.slice(0, middle), key), right = sortBy(items.slice(middle), key);
    const sorted = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) {
        if (key(left[i]) <= key(right[j])) sorted.push(left[i++]);
        else sorted.push(right[j++]);
    }
    return sorted.concat(left.slice(i), right.slice(j));
}

function makeQueue() {
    const items = [];
    let head = 0;
    return {
        push: function (item) { items.push(item); },
        next: function () { return head < items.length ? items[head++] : null; }
    };
}

// Breadth-first search over a grid, where 0 is a wall.
function shortestPath(grid, width) {
    const queue = makeQueue(), distance = [0], steps = [1, -1, width, -width];
    queue.push(0);
    for (let at = queue.next(); at !== null; at = queue.next()) {
        if (at === grid.length - 1) return distance[at];
        for (let i = 0; i < steps.length; i++) {
            const to = at + steps[i], wraps = i < 2 && (to - to % width) !== (at - at % width);
            if (to < 0 || to >= grid.length || wraps || !grid[to] || distance[to] >= 0) continue;
            distance[to] = distance[at] + 1;
            queue.push(to);
        }
    }
    return -1;
}

function queens(size, row, columns, down, up) {
    if (row === size) return 1;
    let found = 0;
    for (let column = 0; column < size; column++) {
        const a = 1 << column, b = 1 << row + column, c = 1 << row - column + size;
        if (!(columns & a || down & b || up & c)) found += queens(size, row + 1, columns | a, down | b, up | c);
    }
    return found;
}

function primes(limit) {
    const composite = [];
    let count = 0;
    for (let i = 2; i < limit; i++) {
        if (composite[i]) continue;
        count++;
        for (let j = i * i; j < limit; j += i) composite[j] = true;
    }
    return count;
}

function wordCounts(words) {
    const counts = {};
    for (let i = 0; i < words.length; i++) counts[words[i]] = (counts[words[i]] || 0) + 1;
    return sortBy(Object.keys(counts), function (word) { return -counts[word]; }).map(String).join(" ");
}

if (1 + 1 === 3) print("never printed, and never compiled");
const grid = [1], width = 3 * 4 - 1;
while (grid.length < width * width) grid.push(random(10) < 7 ? 1 : 0);
grid[grid.length - 1] = 1;
print("path " + shortestPath(grid, width));
print("queens " + queens(4, 0, 0, 0, 0) + ", primes " + primes(60 * 10 / 2));
const words = [];
for (let i = 0; i < 60; i++) words.push("w" + random(9) * random(4));
print(wordCounts(words));
const people = [];
for (let i = 0; i < 25; i++) people.push({ id: i, age: 20 + random(5), "last name": "N" + random(50) });
const byAge = sortBy(people, function (person) { return person.age; });
let order = 0;
for (let i = 0; i < byAge.length; i++) order = (order * 31 + byAge[i].id) % 65521;
print("sorted " + order + " " + byAge[0]["last name"]);
`;

const punctuators = new Set("{ } ( ) [ ] ; , . ? : = += -= *= ++ -- + - * / % ! < > <= >= === !== && || & | ^ << >> >>>".split(" "));
// The last few are reserved but not supported.
const keywords = new Set("function return let const if else while for break continue true false null do in new this typeof var".split(" "));
const operators = ["||", "&&", "|", "^", "&", "===", "!==", "<", ">", "<=", ">=", "<<", ">>", ">>>", "+", "-", "*", "/", "%"];
const levels = new Map(operators.map((operator, i) => [operator, [1, 2, 3, 4, 5, 6, 6, 7, 7, 7, 7, 8, 8, 8, 9, 9, 10, 10, 10][i]]));

const isDigit = c => c >= 48 && c <= 57;
const isLetter = c => c >= 97 && c <= 122 || c >= 65 && c <= 90 || c === 95 || c === 36;

function scan(source) {
    const tokens = [];
    let at = 0, line = 1, lineStart = 0;
    const fail = message => { throw new SyntaxError(`${line}:${at - lineStart + 1}: ${message}`); };
    while (at < source.length) {
        const c = source.charCodeAt(at), next = source.charCodeAt(at + 1), start = at, column = at - lineStart + 1;
        let type, value;
        if (c === 10) {
            line++;
            lineStart = ++at;
            continue;
        }
        if (c === 32) {
            at++;
            continue;
        }
        if (c === 47 && next === 47) {
            while (at < source.length && source.charCodeAt(at) !== 10) at++;
            continue;
        }
        if (c === 47 && next === 42) {
            const end = source.indexOf("*/", at + 2);
            if (end < 0) fail("unterminated comment");
            for (; at < end + 2; at++) {
                if (source.charCodeAt(at) === 10) {
                    line++;
                    lineStart = at + 1;
                }
            }
            continue;
        }
        if (isLetter(c)) {
            while (isLetter(source.charCodeAt(at)) || isDigit(source.charCodeAt(at))) at++;
            value = source.slice(start, at);
            type = keywords.has(value) ? value : "name";
        } else if (isDigit(c) || c === 46 && isDigit(next)) {
            while (isDigit(source.charCodeAt(at)) || source.charCodeAt(at) === 46) at++;
            value = Number(source.slice(start, at));
            type = "number";
        } else if (c === 34) {
            const end = source.indexOf('"', at + 1);
            if (end < 0) fail("unterminated string");
            at = end + 1;
            value = source.slice(start + 1, end);
            type = "string";
        } else {
            let length = 3;
            while (length > 0 && !punctuators.has(source.slice(at, at + length))) length--;
            if (length === 0) fail(`unexpected ${source[at]}`);
            at += length;
            type = source.slice(start, at);
        }
        tokens.push({ type, value, text: source.slice(start, at), line, column });
    }
    tokens.push({ type: "end", value: null, text: "the end", line, column: at - lineStart + 1 });
    return tokens;
}

function operate(operator, a, b) {
    switch (operator) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return a / b;
    case "%": return a % b;
    case "<": return a < b;
    case ">": return a > b;
    case "<=": return a <= b;
    case ">=": return a >= b;
    case "===": return a === b;
    case "!==": return a !== b;
    case "<<": return a << b;
    case ">>": return a >> b;
    case ">>>": return a >>> b;
    case "&": return a & b;
    case "|": return a | b;
    case "^": return a ^ b;
    default: throw new Error("unknown operator " + operator);
    }
}

const literal = value => ({ type: "literal", value });

class Parser {
    constructor(source) {
        this.tokens = scan(source);
        this.at = 0;
    }
    get token() { return this.tokens[this.at]; }
    fail(message) {
        const { line, column, text } = this.token;
        throw new SyntaxError(`${line}:${column}: ${message}, found ${text}`);
    }
    accept(type) { return this.token.type === type ? this.tokens[this.at++] : null; }
    expect(type) { return this.accept(type) ?? this.fail(`expected ${type}`); }
    until(end, parse) {
        const items = [];
        while (!this.accept(end)) items.push(parse(items.length));
        return items;
    }
    list(end, parse) {
        return this.until(end, i => {
            if (i > 0) this.expect(",");
            return parse();
        });
    }
    program() { return { type: "function", name: null, params: [], body: this.until("end", () => this.statement()) }; }
    block() {
        this.expect("{");
        return { type: "block", body: this.until("}", () => this.statement()) };
    }
    function(named) {
        this.expect("function");
        const name = named ? this.expect("name").value : null;
        this.expect("(");
        const params = this.list(")", () => this.expect("name").value);
        return { type: "function", name, params, body: this.block().body };
    }
    declaration() {
        const kind = this.tokens[this.at++].type, items = [];
        do {
            const name = this.expect("name").value;
            this.expect("=");
            items.push({ name, value: this.expression() });
        } while (this.accept(","));
        this.expect(";");
        return { type: "declare", kind, items };
    }
    condition() {
        this.expect("(");
        const test = this.expression();
        this.expect(")");
        return test;
    }
    statement() {
        switch (this.token.type) {
        case "{": return this.block();
        case "let": case "const": return this.declaration();
        case "function": return this.function(true);
        case "if": {
            this.at++;
            const test = this.condition(), yes = this.statement(), no = this.accept("else") ? this.statement() : null;
            if (test.type === "literal") return (test.value ? yes : no) ?? { type: "block", body: [] };
            return { type: "if", test, yes, no };
        }
        case "while":
            this.at++;
            return { type: "loop", start: null, test: this.condition(), step: null, body: this.statement() };
        case "for": {
            this.at++;
            this.expect("(");
            const start = this.declaration(), test = this.expression();
            this.expect(";");
            const step = this.expression();
            this.expect(")");
            return { type: "loop", start, test, step, body: this.statement() };
        }
        case "return": {
            this.at++;
            const value = this.token.type === ";" ? literal(null) : this.expression();
            this.expect(";");
            return { type: "return", value };
        }
        case "break": case "continue": {
            const { type } = this.tokens[this.at++];
            this.expect(";");
            return { type };
        }
        default: {
            const value = this.expression();
            this.expect(";");
            return { type: "expression", value };
        }
        }
    }
    expression() {
        const left = this.conditional(), operator = this.token.type;
        if (operator !== "=" && operator !== "+=" && operator !== "-=" && operator !== "*=") return left;
        if (left.type !== "name" && left.type !== "member") this.fail("cannot assign to this");
        this.at++;
        return { type: "assign", operator: operator.slice(0, -1), target: left, value: this.expression() };
    }
    conditional() {
        const test = this.binary(0);
        if (!this.accept("?")) return test;
        const yes = this.expression();
        this.expect(":");
        return { type: "conditional", test, yes, no: this.expression() };
    }
    binary(level) {
        let left = this.unary();
        for (let operator = this.token.type; levels.get(operator) > level; operator = this.token.type) {
            this.at++;
            const right = this.binary(levels.get(operator));
            const constant = left.type === "literal" && right.type === "literal" && levels.get(operator) > 2;
            left = constant ? literal(operate(operator, left.value, right.value)) : { type: "binary", operator, left, right };
        }
        return left;
    }
    unary() {
        const operator = this.token.type;
        if (operator !== "-" && operator !== "!") return this.postfix();
        this.at++;
        const value = this.unary();
        if (value.type === "literal") return literal(operator === "-" ? -value.value : !value.value);
        return { type: "unary", operator, value };
    }
    postfix() {
        let node = this.primary();
        for (;;) {
            if (this.accept(".")) {
                node = { type: "member", object: node, key: literal(this.expect("name").value) };
            } else if (this.accept("[")) {
                node = { type: "member", object: node, key: this.expression() };
                this.expect("]");
            } else if (this.accept("(")) {
                node = { type: "call", callee: node, args: this.list(")", () => this.expression()) };
            } else if (node.type === "name" && this.accept("++")) {
                return { type: "increment", target: node };
            } else {
                return node;
            }
        }
    }
    primary() {
        const token = this.token;
        switch (token.type) {
        case "number": case "string":
            this.at++;
            return literal(token.value);
        case "true": case "false": case "null":
            this.at++;
            return literal(token.type === "null" ? null : token.type === "true");
        case "name":
            this.at++;
            return { type: "name", name: token.value, binding: null };
        case "function": return this.function(false);
        case "(": return this.condition();
        case "[":
            this.at++;
            return { type: "array", items: this.list("]", () => this.expression()) };
        case "{":
            this.at++;
            return { type: "object", entries: this.list("}", () => {
                const key = (this.accept("name") ?? this.expect("string")).value;
                this.expect(":");
                return { key, value: this.expression() };
            }) };
        default: return this.fail("expected an expression");
        }
    }
}

// Each name gets one slot in its function, so a loop shares its variables between iterations.
class Scope {
    constructor(outer, owner) {
        this.outer = outer;
        this.owner = owner;
        this.names = new Map();
    }
    declare(name) {
        if (this.names.has(name)) throw new SyntaxError(`${name} is already declared`);
        const binding = { owner: this.owner, slot: this.owner.slots++ };
        this.names.set(name, binding);
        return binding;
    }
    find(name) {
        for (let scope = this; scope !== null; scope = scope.outer) {
            const binding = scope.names.get(name);
            if (binding) return binding;
        }
        return null;
    }
}

function resolveBody(body, scope) {
    for (const node of body) {
        if (node.type === "function") node.binding = scope.declare(node.name);
        if (node.type === "declare") for (const item of node.items) item.binding = scope.declare(item.name);
    }
    for (const node of body) resolve(node, scope);
}

function resolve(node, scope) {
    if (node === null) return;
    switch (node.type) {
    case "function": {
        node.slots = 0;
        node.depth = scope ? scope.owner.depth + 1 : 0;
        node.outer = scope ? scope.owner : null;
        const inner = new Scope(scope, node);
        for (const param of node.params) inner.declare(param);
        resolveBody(node.body, inner);
        break;
    }
    case "name": node.binding = scope.find(node.name); break;
    case "block": resolveBody(node.body, new Scope(scope, scope.owner)); break;
    case "loop": {
        const inner = new Scope(scope, scope.owner);
        if (node.start) resolveBody([node.start], inner);
        resolve(node.test, inner);
        resolve(node.step, inner);
        resolve(node.body, inner);
        break;
    }
    case "declare": for (const item of node.items) resolve(item.value, scope); break;
    case "if": case "conditional":
        resolve(node.test, scope);
        resolve(node.yes, scope);
        resolve(node.no, scope);
        break;
    case "return": case "expression": case "unary": resolve(node.value, scope); break;
    case "assign":
        resolve(node.target, scope);
        resolve(node.value, scope);
        break;
    case "increment": resolve(node.target, scope); break;
    case "binary":
        resolve(node.left, scope);
        resolve(node.right, scope);
        break;
    case "member":
        resolve(node.object, scope);
        resolve(node.key, scope);
        break;
    case "call":
        resolve(node.callee, scope);
        for (const arg of node.args) resolve(arg, scope);
        break;
    case "array": for (const item of node.items) resolve(item, scope); break;
    case "object": for (const entry of node.entries) resolve(entry.value, scope); break;
    }
}

// Reuses short names in functions that can't see each other.
class Minifier {
    constructor() {
        this.parts = [];
        this.last = "";
    }
    put(text) {
        const a = this.last.charCodeAt(this.last.length - 1), b = text.charCodeAt(0);
        const joins = (isLetter(a) || isDigit(a)) && (isLetter(b) || isDigit(b)) || a === b && (a === 43 || a === 45);
        if (joins) this.parts.push(" ");
        this.parts.push(text);
        this.last = text;
    }
    name(binding) {
        let index = binding.slot, name = "";
        for (let owner = binding.owner.outer; owner !== null; owner = owner.outer) index += owner.slots;
        do {
            name = String.fromCharCode(97 + index % 26) + name;
            index = Math.floor(index / 26) - 1;
        } while (index >= 0);
        return keywords.has(name) ? name + "_" : name;
    }
    separated(items, print) {
        items.forEach((item, i) => {
            if (i > 0) this.put(",");
            print(item);
        });
    }
    function(node) {
        this.put("function");
        if (node.name) this.put(this.name(node.binding));
        this.put("(");
        this.separated(node.params, param => this.put(this.name({ owner: node, slot: node.params.indexOf(param) })));
        this.put(")");
        this.block(node.body);
    }
    block(body) {
        this.put("{");
        for (const node of body) this.statement(node);
        this.put("}");
    }
    body(node) {
        const only = node.type === "block" && node.body.length === 1 ? node.body[0].type : "";
        this.statement(only === "expression" || only === "return" ? node.body[0] : node);
    }
    statement(node) {
        switch (node.type) {
        case "function": this.function(node); break;
        case "block": this.block(node.body); break;
        case "declare":
            this.put(node.kind);
            this.separated(node.items, item => {
                this.put(this.name(item.binding));
                this.put("=");
                this.expression(item.value, 0);
            });
            this.put(";");
            break;
        case "if":
            this.put("if(");
            this.expression(node.test, 0);
            this.put(")");
            // Without braces, a nested if would take this else.
            if (node.no && node.yes.type === "if") this.block([node.yes]);
            else this.body(node.yes);
            if (node.no) {
                this.put("else");
                this.body(node.no);
            }
            break;
        case "loop":
            if (node.start) {
                this.put("for(");
                this.statement(node.start);
                this.expression(node.test, 0);
                this.put(";");
                this.expression(node.step, 0);
            } else {
                this.put("while(");
                this.expression(node.test, 0);
            }
            this.put(")");
            this.body(node.body);
            break;
        case "return":
            this.put("return");
            this.expression(node.value, 0);
            this.put(";");
            break;
        case "expression":
            this.expression(node.value, 0);
            this.put(";");
            break;
        default: this.put(node.type + ";");
        }
    }
    // Adds parentheses when the context binds tighter than the expression.
    expression(node, context) {
        const level = this.level(node);
        if (level < context) this.put("(");
        switch (node.type) {
        case "literal": this.put(typeof node.value === "string" ? `"${node.value}"` : String(node.value).replace(/^(-?)0\./, "$1.")); break;
        case "name": this.put(node.binding ? this.name(node.binding) : node.name); break;
        case "function": this.function(node); break;
        case "assign":
            this.expression(node.target, 13);
            this.put(node.operator + "=");
            this.expression(node.value, 0);
            break;
        case "conditional":
            this.expression(node.test, 1);
            this.put("?");
            this.expression(node.yes, 0);
            this.put(":");
            this.expression(node.no, 0);
            break;
        case "binary":
            this.expression(node.left, level);
            this.put(node.operator);
            this.expression(node.right, level + 1);
            break;
        case "unary":
            this.put(node.operator);
            this.expression(node.value, 11);
            break;
        case "increment":
            this.expression(node.target, 13);
            this.put("++");
            break;
        case "member":
            this.expression(node.object, 13);
            if (typeof node.key.value === "string" && /^[a-z]\w*$/i.test(node.key.value)) {
                this.put("." + node.key.value);
            } else {
                this.put("[");
                this.expression(node.key, 0);
                this.put("]");
            }
            break;
        case "call":
            this.expression(node.callee, 13);
            this.put("(");
            this.separated(node.args, arg => this.expression(arg, 0));
            this.put(")");
            break;
        case "array":
            this.put("[");
            this.separated(node.items, item => this.expression(item, 0));
            this.put("]");
            break;
        case "object":
            this.put("{");
            this.separated(node.entries, ({ key, value }) => {
                this.put(/^[a-z]\w*$/i.test(key) ? key : `"${key}"`);
                this.put(":");
                this.expression(value, 0);
            });
            this.put("}");
            break;
        }
        if (level < context) this.put(")");
    }
    level(node) {
        switch (node.type) {
        case "assign": case "conditional": return 0;
        case "binary": return levels.get(node.operator);
        case "unary": return 11;
        case "literal": return typeof node.value === "number" && node.value < 0 ? 11 : 14;
        case "increment": return 12;
        default: return 14;
        }
    }
}

const CONSTANT = 0, LOAD = 1, STORE = 2, GLOBAL = 3, GET = 4, SET = 5, METHOD = 6, COPY2 = 7, POP = 8, CLOSURE = 9, CALL = 10,
    RETURN = 11, JUMP = 12, JUMP_IF_FALSE = 13, AND = 14, OR = 15, ARRAY = 16, OBJECT = 17, NOT = 18, NEGATE = 19, BINARY = 20;

class Emitter {
    constructor() {
        this.constants = [];
        this.indexes = new Map();
        this.functions = [];
    }
    constant(value) {
        if (!this.indexes.has(value)) {
            this.indexes.set(value, this.constants.length);
            this.constants.push(value);
        }
        return this.indexes.get(value);
    }
    variable(operation, binding) { this.code.push(operation, this.owner.depth - binding.owner.depth, binding.slot); }
    jump(operation) { return this.code.push(operation, -1) - 1; }
    land(holes, target = this.code.length) { for (const hole of holes) this.code[hole] = target; }
    function(node) {
        const { code, owner, loop } = this, index = this.functions.length;
        this.functions.push(null);
        this.code = [];
        this.owner = node;
        this.loop = null;
        this.body(node.body);
        this.code.push(CONSTANT, this.constant(null), RETURN);
        this.functions[index] = { params: node.params.length, slots: node.slots, code: this.code };
        this.code = code;
        this.owner = owner;
        this.loop = loop;
        return index;
    }
    body(nodes) {
        for (const node of nodes) {
            if (node.type !== "function") continue;
            const index = this.function(node);
            this.code.push(CLOSURE, index);
            this.variable(STORE, node.binding);
            this.code.push(POP);
        }
        for (const node of nodes) if (node.type !== "function") this.statement(node);
    }
    statement(node) {
        switch (node.type) {
        case "block": this.body(node.body); break;
        case "declare":
            for (const { binding, value } of node.items) {
                this.expression(value);
                this.variable(STORE, binding);
                this.code.push(POP);
            }
            break;
        case "if": {
            this.expression(node.test);
            const no = this.jump(JUMP_IF_FALSE);
            this.statement(node.yes);
            if (node.no) {
                const end = this.jump(JUMP);
                this.land([no]);
                this.statement(node.no);
                this.land([end]);
            } else {
                this.land([no]);
            }
            break;
        }
        case "loop": {
            const outer = this.loop;
            this.loop = { breaks: [], continues: [] };
            if (node.start) this.statement(node.start);
            const top = this.code.length;
            this.expression(node.test);
            this.loop.breaks.push(this.jump(JUMP_IF_FALSE));
            this.statement(node.body);
            this.land(this.loop.continues);
            if (node.step) {
                this.expression(node.step);
                this.code.push(POP);
            }
            this.code.push(JUMP, top);
            this.land(this.loop.breaks);
            this.loop = outer;
            break;
        }
        case "break": case "continue":
            if (!this.loop) throw new SyntaxError(`${node.type} outside a loop`);
            this.loop[node.type + "s"].push(this.jump(JUMP));
            break;
        case "return":
            this.expression(node.value);
            this.code.push(RETURN);
            break;
        default:
            this.expression(node.value);
            this.code.push(POP);
        }
    }
    expression(node) {
        switch (node.type) {
        case "literal": this.code.push(CONSTANT, this.constant(node.value)); break;
        case "name":
            if (node.binding) this.variable(LOAD, node.binding);
            else this.code.push(GLOBAL, this.constant(node.name));
            break;
        case "function": {
            const index = this.function(node);
            this.code.push(CLOSURE, index);
            break;
        }
        case "assign": {
            const { target, operator } = node, member = target.type === "member";
            if (!member && !target.binding) throw new SyntaxError(`${target.name} is not declared`);
            if (member) {
                this.expression(target.object);
                this.expression(target.key);
            }
            if (operator) {
                if (member) this.code.push(COPY2, GET);
                else this.variable(LOAD, target.binding);
            }
            this.expression(node.value);
            if (operator) this.code.push(BINARY + operators.indexOf(operator));
            if (member) this.code.push(SET);
            else this.variable(STORE, target.binding);
            break;
        }
        case "increment":
            this.variable(LOAD, node.target.binding);
            this.variable(LOAD, node.target.binding);
            this.code.push(CONSTANT, this.constant(1), BINARY + operators.indexOf("+"));
            this.variable(STORE, node.target.binding);
            this.code.push(POP);
            break;
        case "conditional": {
            this.expression(node.test);
            const no = this.jump(JUMP_IF_FALSE);
            this.expression(node.yes);
            const end = this.jump(JUMP);
            this.land([no]);
            this.expression(node.no);
            this.land([end]);
            break;
        }
        case "binary":
            this.expression(node.left);
            if (node.operator === "&&" || node.operator === "||") {
                const end = this.jump(node.operator === "&&" ? AND : OR);
                this.expression(node.right);
                this.land([end]);
            } else {
                this.expression(node.right);
                this.code.push(BINARY + operators.indexOf(node.operator));
            }
            break;
        case "unary":
            this.expression(node.value);
            this.code.push(node.operator === "-" ? NEGATE : NOT);
            break;
        case "member":
            this.expression(node.object);
            this.expression(node.key);
            this.code.push(GET);
            break;
        case "call":
            if (node.callee.type === "member") {
                this.expression(node.callee.object);
                this.expression(node.callee.key);
                this.code.push(METHOD);
            } else {
                this.code.push(CONSTANT, this.constant(null));
                this.expression(node.callee);
            }
            for (const arg of node.args) this.expression(arg);
            this.code.push(CALL, node.args.length);
            break;
        case "array":
            for (const item of node.items) this.expression(item);
            this.code.push(ARRAY, node.items.length);
            break;
        case "object":
            for (const { key, value } of node.entries) {
                this.code.push(CONSTANT, this.constant(key));
                this.expression(value);
            }
            this.code.push(OBJECT, node.entries.length);
            break;
        }
    }
}

function compile(source) {
    const tree = new Parser(source).program(), emitter = new Emitter(), minifier = new Minifier();
    resolve(tree, null);
    emitter.function(tree);
    for (const node of tree.body) minifier.statement(node);
    return { bytecode: { constants: emitter.constants, functions: emitter.functions }, minified: minifier.parts.join("") };
}

class Closure {
    constructor(index, environment) {
        this.index = index;
        this.environment = environment;
    }
}

function execute({ constants, functions }, globals) {
    const stack = [], frames = [];
    let code = functions[0].code, pc = 0, environment = { slots: [], outer: null }, steps = 0;
    for (;;) {
        steps++;
        const operation = code[pc++];
        switch (operation) {
        case CONSTANT: stack.push(constants[code[pc++]]); break;
        case LOAD: case STORE: {
            let from = environment;
            for (let depth = code[pc++]; depth > 0; depth--) from = from.outer;
            if (operation === LOAD) stack.push(from.slots[code[pc++]]);
            else from.slots[code[pc++]] = stack[stack.length - 1];
            break;
        }
        case GLOBAL: {
            const name = constants[code[pc++]];
            if (!globals.has(name)) throw new ReferenceError(name);
            stack.push(globals.get(name));
            break;
        }
        case GET: {
            const key = stack.pop();
            stack.push(stack.pop()[key]);
            break;
        }
        case SET: {
            const value = stack.pop(), key = stack.pop();
            stack.pop()[key] = value;
            stack.push(value);
            break;
        }
        case METHOD: {
            const key = stack.pop();
            stack.push(stack[stack.length - 1][key]);
            break;
        }
        case COPY2: stack.push(stack[stack.length - 2], stack[stack.length - 1]); break;
        case POP: stack.pop(); break;
        case CLOSURE: stack.push(new Closure(code[pc++], environment)); break;
        case CALL: {
            const args = stack.splice(stack.length - code[pc++]), callee = stack.pop(), receiver = stack.pop();
            if (callee instanceof Closure) {
                const target = functions[callee.index];
                frames.push({ code, pc, environment });
                args.length = target.params;
                environment = { slots: args, outer: callee.environment };
                code = target.code;
                pc = 0;
            } else {
                stack.push(callee.apply(receiver, args));
            }
            break;
        }
        case RETURN:
            if (frames.length === 0) return steps;
            ({ code, pc, environment } = frames.pop());
            break;
        case JUMP: pc = code[pc]; break;
        case JUMP_IF_FALSE: pc = stack.pop() ? pc + 1 : code[pc]; break;
        case AND: case OR:
            if (!stack[stack.length - 1] === (operation === AND)) {
                pc = code[pc];
            } else {
                stack.pop();
                pc++;
            }
            break;
        case ARRAY: stack.push(stack.splice(stack.length - code[pc++])); break;
        case OBJECT: {
            const parts = stack.splice(stack.length - 2 * code[pc++]), object = {};
            for (let i = 0; i < parts.length; i += 2) object[parts[i]] = parts[i + 1];
            stack.push(object);
            break;
        }
        case NOT: stack.push(!stack.pop()); break;
        case NEGATE: stack.push(-stack.pop()); break;
        default: {
            const right = stack.pop();
            stack.push(operate(operators[operation - BINARY], stack.pop(), right));
        }
        }
    }
}

let bytes = 0, steps = 0, hash = 0;
for (let i = 1; i <= 6; i++) {
    const { bytecode, minified } = compile(program.replace("seed = 1", "seed = " + i));
    const again = compile(minified), text = JSON.stringify(bytecode), lines = [];
    if (again.minified !== minified || JSON.stringify(again.bytecode) !== text) throw new Error("the minified program differs");
    steps += execute(again.bytecode, new Map([["print", line => { lines.push(line); }], ["Object", Object], ["String", String]]));
    bytes += minified.length;
    for (let j = 0; j < text.length; j++) hash = Math.imul(hash, 31) + text.charCodeAt(j) | 0;
    print(lines.join("; "));
}
print(`${bytes} characters, ${steps} steps, bytecode ${hash}`);
for (const source of ["let a = (1 + ;", "let a = 1;\nlet b = \"open;", "f(1)\n  = 2;", "let a = 1; let a = 2;", "while (x) { y();", "a /* b\n", "break;", "let a = 1 # 2;"]) {
    try {
        compile(source);
        print("compiled");
    } catch (error) {
        print(error.name + ": " + error.message);
    }
}
