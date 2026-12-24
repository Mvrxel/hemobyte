var log = "";
function source(mode) {
    var i = 0;
    return {
        [Symbol.iterator]() { return this; },
        next() { log += "n"; return {value: ++i, done: i > 2}; },
        return() { log += "c"; if (mode) throw "close"; return {}; }
    };
}
function run(mode, fail) {
    for (let x of source(fail)) {
        try {
            if (mode === 0) continue;
            if (mode === 1) break;
            if (mode === 2) return x;
            if (mode === 3) throw "body";
            return;
        } finally { log += "f"; }
    }
    return "end";
}
for (var mode = 0; mode < 5; ++mode) {
    for (var fail of [false, true]) {
        log = "";
        try { print(run(mode, fail), log); } catch (e) { print(e, log); }
    }
}
