let log;
function item(n) { return { n, [Symbol.dispose]() { log += "d" + n; } }; }
function source() {
    let n = 0;
    return {
        [Symbol.iterator]() { return this; },
        next() { log += "n"; return { value: item(++n), done: n > 2 }; },
        return() { log += "c"; return {}; }
    };
}
function run(mode) {
    for (using head = item(0);;) {
        for (using x of source()) {
            using y = item(x.n + 2);
            try {
                if (mode === 0) continue;
                if (mode === 1) break;
                if (mode === 2) return x.n;
                throw "body";
            } finally { log += "f"; }
        }
        break;
    }
    return "end";
}
for (let m = 0; m < 4; ++m) {
    log = "";
    try { print(run(m), log); } catch (e) { print(e, log); }
}
