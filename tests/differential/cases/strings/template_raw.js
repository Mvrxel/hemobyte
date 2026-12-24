function show(s) {
    for (let i = 0; i < s.length; i++) print(i in s, s[i] === undefined, s[i], s.raw[i]);
}
show`\xZ${0}ok${1}\u{}${2}\8${3}\u{110000}`;
show`\u{1F600}${0}\`\${notAnExpression}${1}\
continued`;
print(String.raw`\n${String.raw`\t${7}`}\xZ`);
const text = { toString() { print("convert"); return "!"; } };
const raw = { get length() { print("length"); return 2.8; },
              get 0() { print("left"); return text; }, get 1() { print("right"); return "b"; } };
print(String.raw({ get raw() { print("raw"); return raw; } }, text, text));
print(String.raw({ raw: "abc" }, 1), String.raw({ raw: { length: -1 } }, text).length);
try { String.raw`a${Symbol()}b`; } catch (e) { print(e.name); }
