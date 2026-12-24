function show(r) { print(r.done, r.value); }
let trace;
function* inner() {
    try { yield 1; yield 2; } finally { trace += "i"; }
}
function* wrap() {
    try {
        for (let n of inner()) {
            try { yield n; } finally { trace += "f"; yield "pause"; }
        }
    } catch (e) { trace += "c"; yield e; }
    finally { trace += "o"; yield "outer"; }
    return "finish";
}
for (const op of ["next", "throw", "return"]) {
    for (const override of ["next", "throw", "return"]) {
        trace = "";
        const it = wrap();
        show(it.next());
        show(it[op]("first"));
        show(it[override]("second"));
        for (let i = 0; i < 4; ++i) show(it.next());
        print(op, override, trace);
    }
}
let it = (function* () {
    for (const op of ["next", "return", "throw"]) {
        try { it[op]("nested"); } catch (e) { yield e.message; }
    }
    throw 91;
})();
show(it.next()); show(it.next()); show(it.next());
try { it.next(); } catch (e) { print(e); }
show(it.next());
