var log = "";
function seq(name) {
    var i = 0;
    return {
        [Symbol.iterator]() { return this; },
        next() { log += name; return {value: ++i, done: i > 3}; },
        return() { log += name + "!"; return {}; }
    };
}
function nested(stop) {
    try {
        outer: for (const a of seq("a")) {
            try {
                for (const b of seq("b")) {
                    try { return a + b; }
                    finally {
                        log += "i";
                        if (a === 1) continue outer;
                        if (stop) break outer;
                    }
                }
            } finally { log += "o"; }
        }
    } finally { log += "e"; }
    return 0;
}
print(nested(true), log);
log = "";
print(nested(false), log);
