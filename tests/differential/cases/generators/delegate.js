function* relay(it) { return "done:" + (yield* it); }
const first = { get done() { print("done?"); return 0; }, get value() { throw "early"; } };
const final = { get done() { print("done!"); return 1; }, get value() { print("read"); return 42; } };
function source() {
    return {
        [Symbol.iterator]() { return this; },
        get next() {
            print("lookup next");
            let i = 0;
            return function (v) { print("next", arguments.length, v); return i++ ? final : first; };
        }
    };
}
for (const op of ["next", "throw", "return"]) {
    for (const done of [true, false]) {
        const delegate = source(), g = relay(delegate);
        print(g.next(100) === first);
        Object.defineProperty(delegate, "next", {value: null});
        if (op !== "next") delegate[op] = function (v) {
            print(op, arguments.length, v, this === delegate);
            return done ? final : first;
        };
        const result = g[op](8);
        print(result === first, result === first ? "pause" : result.value);
        print(g.next(9).value);
    }
}
for (const close of [undefined, null, 1, function () { print("close", arguments.length); return final; }, function () { throw 6; }]) {
    for (const op of ["throw", "return"]) {
        const it = source(), g = relay(it);
        it.return = close;
        g.next();
        try { print(g[op](7).value); } catch (e) { print(e.message || e); }
        print(g.next().done);
    }
}
function* sub() { try { yield* "a💜"; } finally { yield "cleanup"; } }
const g = relay(sub());
print(g.next().value, g.next().value, g.return(3).value, g.next().value);
