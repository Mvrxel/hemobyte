// QuickJS-NG makes performance.now read-only and nonconfigurable.
const now = performance.now;
const first = now();
print(Number.isFinite(first), now() >= first, now.name, now.length);
print(Array.isArray(scriptArgs), scriptArgs.length, scriptArgs[0].endsWith("shell-helpers.js"));
for (const [target, key] of [[globalThis, "scriptArgs"], [globalThis, "performance"], [performance, "now"]]) {
    const d = Object.getOwnPropertyDescriptor(target, key);
    print(key, d.writable, d.enumerable, d.configurable);
}
