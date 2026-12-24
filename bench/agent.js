// Run support tickets through an agent loop: render prompts from templates, read tool calls out of
// replies, repair and validate them, run the tools and keep the transcript within a budget.

// Templates have {{path | filter:argument}}, {{#each list as name}}, {{#if path}}, {{else}} and {{> partial}}.
const filters = {
    upper: value => String(value).toUpperCase(),
    json: value => JSON.stringify(value),
    money: cents => "$" + (cents / 100).toFixed(2).replace(/\B(?=(?:\d{3})+(?!\d))/g, ","),
    clip: (value, width) => value.length > width ? value.slice(0, width - 3).trimEnd() + "..." : value,
    pad: (value, width) => String(value).padEnd(width),
    cell: value => String(value).replace(/[|\\]/g, "\\$&").replace(/\s*\n\s*/g, " "),
    count: list => list.length
};
const partials = {};

function compileValue(source) {
    const [path, ...calls] = source.split("|").map(part => part.trim());
    const keys = path.split("."), steps = calls.map(call => {
        const [name, ...args] = call.split(":");
        if (!filters[name]) throw new Error("unknown filter " + name);
        return { filter: filters[name], args: args.map(Number) };
    });
    return scope => {
        let value = scope;
        for (const key of keys) value = value?.[key];
        for (const { filter, args } of steps) value = filter(value, ...args);
        return value;
    };
}

function compileTemplate(source) {
    const tag = /\{\{\s*(?:(#each|#if|\/each|\/if|else\b|>)\s*)?([^}]*?)\s*\}\}/g;
    const open = [{ kind: "root", parts: [] }];
    let last = 0;
    const add = part => { open[open.length - 1].parts.push(part); };
    for (const { 0: whole, 1: directive, 2: body, index } of source.matchAll(tag)) {
        if (index > last) add(source.slice(last, index));
        last = index + whole.length;
        // A block tag alone on its line doesn't leave an empty line behind.
        if (directive && directive !== ">" && source[last] === "\n" && (index === 0 || source[index - 1] === "\n")) last++;
        const top = open[open.length - 1];
        switch (directive) {
        case "#each": {
            const [list, name] = body.split(" as ");
            open.push({ kind: "each", list: compileValue(list), name, parts: [] });
            break;
        }
        case "#if": open.push({ kind: "if", test: compileValue(body), parts: [] }); break;
        case "else":
            top.yes = top.parts;
            top.parts = [];
            break;
        case "/each": case "/if": {
            if ("/" + top.kind !== directive) throw new Error(`${whole} closes ${top.kind}`);
            open.pop();
            const { kind, list, name, test, yes, parts } = top;
            if (kind === "each") {
                add((scope, out) => {
                    list(scope).forEach((item, i) => {
                        const inner = Object.create(scope);
                        inner[name] = item;
                        inner.number = i + 1;
                        write(parts, inner, out);
                    });
                });
            } else {
                add((scope, out) => {
                    const value = test(scope), holds = Array.isArray(value) ? value.length > 0 : value;
                    write(holds ? yes ?? parts : yes ? parts : [], scope, out);
                });
            }
            break;
        }
        case ">": add((scope, out) => { write(partials[body], scope, out); }); break;
        default: {
            const value = compileValue(body);
            add((scope, out) => { out.push(value(scope) ?? ""); });
        }
        }
    }
    if (open.length > 1) throw new Error(`${open.pop().kind} is not closed`);
    add(source.slice(last));
    return open[0].parts;
}

function write(parts, scope, out) {
    for (const part of parts) {
        if (typeof part === "string") out.push(part);
        else part(scope, out);
    }
}

function render(template, scope) {
    const out = [];
    write(template, scope, out);
    return out.join("");
}

const fence = "`".repeat(3);
partials.tools = compileTemplate(`{{#each tools as tool}}
- {{tool.name}}({{#each tool.fields as field}}{{#if field.after}}, {{/if}}{{field.name}}{{#if field.optional}}?{{/if}}: {{field.type}}{{/each}}): {{tool.about}}
{{/each}}`);
partials.history = compileTemplate(`{{#if omitted}}
[{{omitted}} earlier steps omitted]
{{/if}}
{{#each history as step}}
{{step.number}}. {{step.call.tool}} {{step.call.arguments | json}}
{{#if step.error}}
   ERROR {{step.error}}
{{else}}
   {{step.result | json | clip:260}}
{{/if}}
{{/each}}
{{#if history}}
{{else}}
Nothing yet.
{{/if}}`);
const promptTemplate = compileTemplate(`# {{team.name | upper}} assistant
Answer the customer. Call tools in a ${fence}json block. Limits: {{team.steps}} steps, refunds up to {{team.limit | money}}.

## Tools
{{> tools}}

## Ticket {{ticket.id}} from {{ticket.customer.name}} ({{ticket.customer.plan}})
{{ticket.text}}

## Steps so far
{{> history}}
`);
const answerTemplate = compileTemplate(`Hi {{ticket.customer.name}},

{{#if refund}}
we refunded {{refund.cents | money}} for order {{refund.order}}.
{{else}}
{{#if order}}
order {{order.id}} is {{order.status}}, so we can't refund it.
{{else}}
we couldn't find that order.
{{/if}}
{{/if}}
{{#if article}}
See "{{article.title}}" for details.
{{/if}}
`);
const reportTemplate = compileTemplate(`| Ticket | Outcome | Steps | Refund | Subject |
|---|---|---|---|---|
{{#each rows as row}}
| {{row.id | pad:8}} | {{row.outcome | pad:9}} | {{row.steps}} | {{#if row.refund}}{{row.refund | money}}{{else}}-{{/if}} | {{row.subject | clip:40 | cell}} |
{{/each}}
{{rows | count}} tickets
`);

let seed = 11;
function random(limit) {
    seed = seed * 16807 % 2147483647;
    return seed % limit;
}
const pick = list => list[random(list.length)];

const topics = ["refund", "delivery", "invoice", "password", "warranty", "battery", "address", "discount"];
const words = "please order late broken again charged twice never arrived want money back help change wrong parcel email screen".split(" ");
const articles = [];
for (let i = 0; i < 48; i++) {
    const topic = topics[i % topics.length], body = [];
    for (let j = 0; j < 45; j++) body.push(j % 9 === 0 ? topic : pick(words));
    articles.push({ id: "kb-" + i, title: `${topic[0].toUpperCase()}${topic.slice(1)} guide ${i}`, body: body.join(" ") + "." });
}
const orders = new Map();
for (let i = 0; i < 90; i++) {
    const status = pick(["delivered", "delivered", "lost", "shipped"]);
    orders.set("A" + (1000 + i), { id: "A" + (1000 + i), cents: 500 + random(240000), status, items: [{ sku: "S" + random(40), quantity: 1 + random(3) }] });
}

const searchIndex = new Map();
for (const article of articles) {
    for (const [word] of `${article.title} ${article.body}`.toLowerCase().matchAll(/[a-z]+/g)) {
        if (!searchIndex.has(word)) searchIndex.set(word, new Map());
        const counts = searchIndex.get(word);
        counts.set(article.id, (counts.get(article.id) ?? 0) + 1);
    }
}

const team = { name: "Orders", steps: 5, limit: 200000, budget: 200 };
const refunds = [];
const tools = {
    search: {
        about: "find help articles", fields: { query: "string", limit: "integer?" },
        run({ query, limit = 3 }) {
            const scores = new Map();
            for (const word of new Set(query.toLowerCase().match(/[a-z]+/g) ?? [])) {
                const counts = searchIndex.get(word) ?? new Map();
                for (const [id, count] of counts) scores.set(id, (scores.get(id) ?? 0) + Math.floor(count * 1000 / counts.size));
            }
            const best = [...scores].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)).slice(0, limit);
            return best.map(([id, score]) => ({ id, score, title: articles[Number(id.slice(3))].title }));
        }
    },
    order: {
        about: "look up an order", fields: { id: "string" },
        run({ id }) {
            if (!orders.has(id)) throw new RangeError("no order " + id);
            return { ...orders.get(id) };
        }
    },
    refund: {
        about: "refund a lost order", fields: { order: "string", cents: "integer", reason: "string?" },
        run({ order, cents }) {
            const { status } = tools.order.run({ id: order });
            if (status !== "lost") throw new Error(`order ${order} is ${status}`);
            if (cents > team.limit) throw new RangeError(`${filters.money(cents)} is over the limit`);
            orders.get(order).status = "refunded";
            refunds.push({ order, cents });
            return { order, cents, receipt: "R" + refunds.length };
        }
    }
};
const toolList = Object.entries(tools).map(([name, { about, fields }]) => ({
    name, about,
    fields: Object.entries(fields).map(([field, type], i) => ({ name: field, type: type.replace("?", ""), optional: type.endsWith("?"), after: i > 0 }))
}));

function check(call) {
    const tool = toolList.find(({ name }) => name === call.tool), problems = [];
    if (!tool) return ["unknown tool " + call.tool];
    const given = call.arguments ?? {};
    for (const { name, type, optional } of tool.fields) {
        if (!(name in given)) {
            if (!optional) problems.push(`${name} is missing`);
        } else if (type === "integer" ? !Number.isInteger(given[name]) : typeof given[name] !== type) {
            problems.push(`${name} must be ${type}, not ${JSON.stringify(given[name])}`);
        }
    }
    for (const name of Object.keys(given)) {
        if (!tool.fields.some(field => field.name === name)) problems.push(`${name} is not a parameter`);
    }
    return problems;
}

let hash = 0;
function digest(text) {
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash, 31) + text.charCodeAt(i) | 0;
}

const stats = { prompts: 0, characters: 0, repaired: 0, unreadable: 0, invalid: 0, failed: 0, omitted: 0 };
function readCalls(reply) {
    const calls = [];
    for (const [, block] of reply.matchAll(/`{3}json\s*([^]*?)`{3}/g)) {
        let value;
        try {
            value = JSON.parse(block);
        } catch {
            try {
                value = JSON.parse(block.replace(/\/\/.*$/gm, "").replace(/'([^'"]*)'/g, '"$1"').replace(/([{,]\s*)([a-z]\w*)\s*:/gi, '$1"$2":').replace(/,(\s*[}\]])/g, "$1"));
                stats.repaired++;
            } catch {
                stats.unreadable++;
                value = { tool: "none", arguments: {}, problem: "the block is not JSON" };
            }
        }
        calls.push(...[value].flat());
    }
    return calls;
}

// Stands in for a model. It sees only the prompt, and its first tries have typical mistakes.
function model(prompt) {
    const [, id, name] = /^## Ticket T(\d+) from (.+?) \(/m.exec(prompt), style = Number(id) % 7;
    const steps = prompt.slice(prompt.indexOf("## Steps so far")), number = /\b[A-Z]\d{4}\b/.exec(prompt.split("## Ticket")[1])?.[0];
    const block = (...calls) => `Let me check that for ${name}.\n${fence}json\n${calls.length === 1 ? calls[0] : `[${calls.join(", ")}]`}\n${fence}\n`;
    const call = (tool, args) => JSON.stringify({ tool, arguments: args }, null, style % 3);
    const question = prompt.split("\n").find(line => line.startsWith("Subject: ")).slice(9);
    if (steps.includes("Nothing yet.")) {
        const search = call("search", { query: question, limit: 2 }), order = call("order", { id: number });
        switch (style) {
        case 0: return block(search.replace("}", ",}"), order);
        case 1: return block(`{tool: 'search', arguments: {query: 'refund', limit: 2,}, }`, order) + "I'll also look at the order.";
        case 2: return block(search.replace("2", '"2"'), order);
        case 3: return block(search, call("lookup_order", { id: number }));
        case 4: return block(search.slice(0, -2));
        case 5: return block(search) + "\nAnd the order:\n" + block(`// ${number}\n${order}`);
        default: return block(search, order);
        }
    }
    const found = /"id":"(A\d+)","cents":(\d+),"status":"(\w+)"/.exec(steps);
    if (!found) return /no order/.test(steps) ? "FINAL" : block(call("order", { id: number }));
    if (!/kb-\d+/.test(steps)) return block(call("search", { query: question }));
    if (found[3] !== "lost" || /receipt|over the limit/.test(steps)) return "FINAL";
    return block(call("refund", { order: found[1], cents: /cents must be/.test(steps) || style % 2 ? Number(found[2]) : found[2] }));
}

const tokens = text => text.match(/\w+|[^\s\w]/g)?.length ?? 0;
const stepTemplate = compileTemplate("{{step.call.arguments | json}} {{step.error}} {{step.result | json | clip:260}}");
function trim(history, budget) {
    let first = history.length;
    for (let left = budget; first > 0; first--) {
        left -= tokens(render(stepTemplate, { step: { error: "", result: null, ...history[first - 1] } }));
        if (left < 0) break;
    }
    return history.slice(first);
}

function runCall(call) {
    const problems = call.problem ? [call.problem] : check(call);
    if (problems.length > 0) {
        stats.invalid++;
        return Promise.resolve({ call, error: problems.join("; ") });
    }
    return Promise.resolve(call.arguments).then(tools[call.tool].run).then(result => ({ call, result }), error => {
        stats.failed++;
        return { call, error: `${error.name}: ${error.message}` };
    });
}

function work(ticket, history = [], round = 1) {
    const kept = trim(history, team.budget), omitted = history.length - kept.length;
    const prompt = render(promptTemplate, { team, tools: toolList, ticket, history: kept, omitted });
    digest(prompt);
    stats.prompts++;
    stats.characters += prompt.length;
    stats.omitted += omitted;
    const calls = readCalls(model(prompt));
    if (calls.length > 0 && round <= team.steps) {
        return Promise.all(calls.map(runCall)).then(results => {
            const numbered = results.map((step, i) => ({ number: history.length + i + 1, ...step }));
            return work(ticket, [...history, ...numbered], round + 1);
        });
    }
    const last = tool => history.findLast(step => step.call.tool === tool && step.result)?.result;
    const refund = last("refund"), order = last("order"), article = last("search")?.[0];
    const outcome = calls.length > 0 ? "escalated" : refund ? "refunded" : order ? "answered" : "not found";
    return Promise.resolve({ outcome, refund, steps: history.length, answer: render(answerTemplate, { ticket, refund, order, article }) });
}

const tickets = [];
for (let i = 0; i < 100; i++) {
    const topic = pick(topics), order = "A" + (1000 + random(100));
    const text = `Subject: ${topic} ${pick(words)} | ${pick(words)}\nOrder ${order}: ${Array.from({ length: 12 }, () => pick(words)).join(" ")}?`;
    tickets.push({ id: "T" + (100 + i), text, customer: { name: pick(["Ana", "Björn", "Chloé", "Dai", "Łucja"]), plan: pick(["free", "pro"]) } });
}
let queue = Promise.resolve();
const rows = [], answers = [];
for (const ticket of tickets) {
    queue = queue.then(() => work(ticket)).then(({ outcome, refund, steps, answer }) => {
        rows.push({ id: ticket.id, outcome, steps, refund: refund?.cents, subject: ticket.text.split("\n")[0].slice(9) });
        answers.push(answer);
    });
}
queue.then(() => {
    const report = render(reportTemplate, { rows }), outcomes = {};
    for (const { outcome } of rows) outcomes[outcome] = (outcomes[outcome] ?? 0) + 1;
    [report, ...answers].forEach(digest);
    print(JSON.stringify(outcomes));
    print(JSON.stringify(stats));
    print(`${refunds.length} refunds, ${filters.money(refunds.reduce((sum, { cents }) => sum + cents, 0))}`);
    print(report.split("\n").slice(0, 6).join("\n"));
    print(answers.find(answer => answer.includes("refunded")));
    print(report.length + " " + hash);
});
