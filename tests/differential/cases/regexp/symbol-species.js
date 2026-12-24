let log = "";
function note(s) { log += s + " "; }
const rx = {
    matchAll: RegExp.prototype[Symbol.matchAll],
    split: RegExp.prototype[Symbol.split],
    get constructor() { note("constructor"); return { get [Symbol.species]() { note("species"); return Clone; } }; },
    get flags() { note("flags"); return "gu"; },
    get lastIndex() { note("lastIndex"); return 1.9; }
};
function Clone(pattern, flags) {
    note("clone:" + (pattern === rx) + ":" + flags);
    this.exec = function () { note("exec:" + this.lastIndex); return null; };
}
const s = { toString() { note("input"); return "a😀b"; } };
const it = rx.matchAll(s);
print(log);
print(it.next().done, it.next().done, log);
log = "";
const limit = { valueOf() { note("limit"); return 3; } };
print(rx.split(s, limit)[0], log);
