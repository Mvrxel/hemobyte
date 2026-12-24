// The specification leaves the traps for-in uses largely open.
const log = [];
const trace = trap => (...args) => { log.push(trap + (typeof args[1] === "string" ? ":" + args[1] : "")); return Reflect[trap](...args); };
const proxy = new Proxy({ a: 1, b: 2 }, Object.fromEntries(["ownKeys", "getPrototypeOf", "getOwnPropertyDescriptor"].map(trap => [trap, trace(trap)])));
for (const key in proxy) log.push("key " + key);
print(log.join(" "));
