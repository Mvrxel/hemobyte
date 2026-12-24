var trace, target = {set x(v) { trace += "s"; throw v; }};
function test(where) {
    trace = "";
    var it = {
        [Symbol.iterator]() { return this; },
        next() {
            trace += "n";
            if (where === 0) throw "next";
            return {
                get done() { trace += "d"; if (where === 1) throw "done"; return false; },
                get value() { trace += "v"; if (where === 2) throw "value"; return "set"; }
            };
        },
        get return() { trace += "c"; throw "close"; }
    };
    try { for (target.x of it) break; } catch (e) { print(e, trace); }
}
for (var i = 0; i < 4; ++i) test(i);
