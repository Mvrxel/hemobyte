function show(f) { print(JSON.stringify(Function.prototype.toString.call(f))); }

/* π😀 */ function /* name */ f (a = 1) {
    // Include the body, even after a return.
    return () => a; /* end */
} /* outside */
show(f);
show(f());
show((function (\u0061) { return "\x61😀" + a; }));
show(( x /* head */ => (x + 1) /* outside */ ));
show(({ x }, y = 1) => { return x + y; });
show(a => b => ({ a, b }));
const o = {
    ["m" + 1] /* key */ (x) { return x; },
    get /* comment */ x() { return 0; },
    set ["x"](v) { this.v = v; }
};
show(o.m1);
const d = Object.getOwnPropertyDescriptor(o, "x");
show(d.get);
show(d.set);

const bound = f.bind(null);
show(bound);
show(Function.prototype);
show(Math.abs);
Object.defineProperty(f, "name", { get() { throw "must not read name"; } });
show(f);
Object.defineProperty(bound, "name", { value: { toString() { return "renamed"; } } });
show(bound);
Object.defineProperty(Math.abs, "name", { get() { throw "native name"; } });
try { show(Math.abs); } catch (e) { print(e); }
