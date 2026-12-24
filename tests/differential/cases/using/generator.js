function* produce() {
    using first = { [Symbol.dispose]() { print("outer"); } };
    try {
        using second = { [Symbol.dispose]() { print("inner"); throw "cleanup"; } };
        yield 1;
    } finally { print("finally"); }
}
for (const kind of ["return", "throw"]) {
    const g = produce();
    print(g.next().value);
    try { g[kind]("stop"); }
    catch (e) { print(e instanceof SuppressedError ? [e.error, e.suppressed].join("/") : e); }
    print(g.next().done);
}
