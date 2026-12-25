// Runs a script once with its JavaScript tools and prints the task that every host then replays: each call, in order, and its reply.
// usage: build/qjs --std bench/codemode/record.js SCRIPT TOOLS
const [, script, fixture] = scriptArgs;
const source = std.loadFile(script).trimEnd() + "\n// run 00000000";
const { input = null, sync = {}, tools = {} } = fixture ? (0, eval)(std.loadFile(fixture)) : {};
const names = [...Object.keys(tools), ...Object.keys(sync)], calls = [], open = [];

function call(tool, action, args) {
    const text = args.length ? JSON.stringify(args[0]) : "";
    const made = { tool, reject: false, args: text };
    calls.push(made);
    try {
        made.reply = JSON.stringify(action(text && JSON.parse(text)) ?? null);
    } catch (error) {
        made.reject = true;
        made.reply = JSON.stringify({ name: error.name, message: error.message });
    }
    return made;
}
for (const name in tools) globalThis[name] = (...args) => new Promise((resolve, reject) =>
    open.push({ resolve, reject, made: call(names.indexOf(name), tools[name], args) }));
for (const name in sync) globalThis[name] = (...args) => {
    const made = call(names.indexOf(name), sync[name], args);
    if (made.reject) throw JSON.parse(made.reply);
    return JSON.parse(made.reply);
};

// Timers fire when no job is left, so each turn sees the script at rest, as the hosts do. They answer in this order too.
let answer;
function turn() {
    if (answer !== undefined) return;
    if (!open.length) throw new Error(script + " waits for nothing");
    const pick = (calls.length * 7 + 3) % open.length, { resolve, reject, made } = open[pick], last = open.pop();
    if (pick < open.length) open[pick] = last;
    (made.reject ? reject : resolve)(JSON.parse(made.reply));
    os.setTimeout(turn, 0);
}
(0, eval)(source)(JSON.parse(JSON.stringify(input))).then(value => {
    answer = JSON.stringify(value);
    print(JSON.stringify({ source, input: JSON.stringify(input), answer, calls,
                           tools: names.map(name => ({ name, sync: name in sync })) }));
}, error => { print(error, error.stack); std.exit(1); });
os.setTimeout(turn, 0);
