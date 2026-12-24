// Tokenize, parse and evaluate generated programs in a small language.
function tokenize(source) {
    const tokens = [];
    let i = 0;
    while (i < source.length) {
        const c = source[i];
        if (c === " " || c === "\n") {
            i++;
        } else if (c >= "0" && c <= "9") {
            let value = 0;
            while (source[i] >= "0" && source[i] <= "9") value = value * 10 + source.charCodeAt(i++) - 48;
            tokens.push({ type: "number", value });
        } else if (c >= "a" && c <= "z") {
            const start = i;
            while (source[i] >= "a" && source[i] <= "z") i++;
            tokens.push({ type: "name", value: source.slice(start, i) });
        } else {
            tokens.push({ type: c });
            i++;
        }
    }
    tokens.push({ type: "end" });
    return tokens;
}
const levels = { "<": 1, "+": 2, "-": 2, "*": 3, "%": 3 };
function parse(tokens) {
    let at = 0;
    const accept = type => tokens[at].type === type ? tokens[at++] : null;
    function expect(type) {
        const token = accept(type);
        if (!token) throw new SyntaxError("expected " + type + ", found " + tokens[at].type);
        return token;
    }
    function primary() {
        const number = accept("number");
        if (number) return { kind: "number", value: number.value };
        const name = accept("name");
        if (name) return { kind: "name", name: name.value };
        expect("(");
        const inner = expression(0);
        expect(")");
        return inner;
    }
    function expression(level) {
        let left = primary();
        for (let operator = tokens[at].type; levels[operator] > level; operator = tokens[at].type) {
            at++;
            left = { kind: "binary", operator, left, right: expression(levels[operator]) };
        }
        return left;
    }
    function block(end) {
        const body = [];
        while (!accept(end)) {
            const name = expect("name").value;
            if (name === "while") {
                const test = expression(0);
                expect("{");
                body.push({ kind: "while", test, body: block("}") });
            } else {
                expect("=");
                body.push({ kind: "assign", name, value: expression(0) });
                expect(";");
            }
        }
        return body;
    }
    return block("end");
}
function evaluate(node, scope) {
    switch (node.kind) {
    case "number": return node.value;
    case "name":
        if (!(node.name in scope)) throw new ReferenceError(node.name);
        return scope[node.name];
    default: {
        const left = evaluate(node.left, scope), right = evaluate(node.right, scope);
        switch (node.operator) {
        case "+": return left + right;
        case "-": return left - right;
        case "*": return left * right;
        case "%": return left % right;
        default: return left < right ? 1 : 0;
        }
    }
    }
}
function execute(body, scope) {
    for (const node of body) {
        if (node.kind === "assign") scope[node.name] = evaluate(node.value, scope);
        else while (evaluate(node.test, scope)) execute(node.body, scope);
    }
}
let total = 0, errors = 0;
for (let i = 0; i < 300; i++) {
    const source = `x = ${i}; n = 0; y = 1;
        while n < 40 { x = (x * 31 + n - ${i % 9}) % 65521; y = (y + x * (n % 5 + 1)) % 99991; n = n + 1; }
        z = x - y * 2 ${i % 25 === 0 ? "+ missing" : i % 30 === 7 ? "" : "+ 1"}${i % 30 === 7 ? "" : ";"}`;
    const scope = Object.create(null);
    try {
        execute(parse(tokenize(source)), scope);
        total = (total * 7 + scope.z) % 1000003;
    } catch (error) {
        errors += error instanceof ReferenceError ? 1 : error instanceof SyntaxError ? 100 : 10000;
    }
}
print(total + " " + errors);
