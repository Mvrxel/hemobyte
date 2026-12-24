// The host side of agent code mode. Each run compiles the text of a script as a new async function
// and passes it tools. A tool call returns a promise that the host settles on a later turn, newest
// request first. The engines' command lines share no native async function, so the host is JavaScript.
const AsyncFunction = (async () => {}).constructor;
const pending = [];
let events = 0, hash = 0, first = [];

// Serialize at the call boundary, before a tool or the script can change an argument.
function emit(event) {
    const line = JSON.stringify(event);
    events++;
    for (let i = 0; i < line.length; i += 5) hash = Math.imul(hash, 31) + line.charCodeAt(i) | 0;
    if (first) first.push(line);
}

function settle() {
    const { resolve, reject, action, args } = pending.pop();
    try {
        resolve(action(...args));
    } catch (error) {
        reject(error);
    }
    if (pending.length) Promise.resolve().then(settle);
}

function tool(name, action) {
    return (...args) => new Promise((resolve, reject) => {
        emit(["call", name, args]);
        if (pending.push({ resolve, reject, action, args }) === 1) Promise.resolve().then(settle);
    });
}

// `script` returns the source text of run i, and `host` returns its tools with fresh state. Prints
// the first run's events, then the count and hash of all events.
async function runScripts(count, script, host) {
    for (let i = 0; i < count; i++) {
        const tools = {}, actions = host(i);
        for (const name in actions) tools[name] = tool(name, actions[name]);
        const main = new AsyncFunction(...Object.keys(tools), script(i));
        emit(["done", await main(...Object.values(tools))]);
        if (first) print(first.join("\n"));
        first = null;
    }
    print(count + " runs, " + events + " events, " + hash);
}
