function topFrame(trace) { return trace.split("\n")[0].trim().split(" (")[0]; }
const sym = Symbol("method");
function methods(name) {
    return {
        get data() { return new Error().stack; },
        [name]() { return new Error().stack; },
        *["gen"]() { yield 1; yield new Error().stack; },
        async ["task"]() { await 0; return new Error().stack; },
        ["klass"]: class { constructor() { this.trace = new Error().stack; } }
    };
}
const o = methods(sym), other = methods("second");
print(topFrame(o.data), topFrame(o[sym]()), topFrame(other.second()));
print(topFrame(new o.klass().trace));
const it = o.gen();
it.next();
print(topFrame(it.next().value));
o.task().then(trace => print(topFrame(trace)));
let reads = 0;
Object.defineProperty(o[sym], "name", {get() { reads++; throw 1; }});
print(topFrame(o[sym]()), reads);
Object.defineProperty(o[sym], "name", {value: "renamed"});
print(topFrame(o[sym]()));
for (const name of ["", "\0z", "x\0y", "\ud800", "💜"]) {
    print(JSON.stringify(topFrame(methods(name)[name]())));
}
