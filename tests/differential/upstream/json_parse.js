function read(input, reviver) {
    try { JSON.parse(input, reviver); }
    catch (e) {
        print(e.name, JSON.stringify(e.message), e.fileName, e.lineNumber, e.columnNumber);
        print(e.stack.split("\n").slice(0, 3).join("|"));
        return e;
    }
}
for (const s of [
    '\n"  \\x"', '\n{ "a": x }"', '{\r\n  "é💜": [true,\n    false,]\n}',
    '{"💜": "é\\u0z00"}', '["\ud800", tru]', '["\u2028\u2029", falseX]',
    '\t\r["a", "b\n"]', '\n  "unfinished', '"\\u123', '"abc\\',
    '', ' [1,\n  ', '{ "a" 2 }', '{ "a": 2, }', '[1 2]', '{"x": 1 "y": 2}',
    '[-01]', '[4.e1]', '{"n": 2e-}', 'null true', '[true, é]', 'true "\\x"'
]) read(s);
let calls = 0;
const e = read({ toString() { calls++; return '[\n  invalid]'; } }, () => { calls++; });
print(calls, e instanceof SyntaxError, Object.getOwnPropertyNames(e).join());
for (const k of ["fileName", "lineNumber", "columnNumber"]) {
    const d = Object.getOwnPropertyDescriptor(e, k);
    if (d) print(k, d.writable, d.enumerable, d.configurable);
}
const original = new SyntaxError("callback");
function raise() { throw original; }
for (const run of [() => JSON.parse({ toString: raise }), () => JSON.parse("1", raise)]) {
    try { run(); } catch (err) { print(err === original, err.fileName, err.lineNumber, err.columnNumber); }
}
Object.defineProperty(JSON.parse, "name", { get() { throw 1; } });
read("?");
