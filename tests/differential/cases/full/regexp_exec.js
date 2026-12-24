const r = new RegExp("(?<key>[a-z]+)=(?<n>\\d+)(?:\\.(\\d+))?", "gd");
const text = "α x=12 y=3.5";
let m;
while ((m = r.exec(text)) !== null) {
    print(m.index, m.input === text, m.length, m[0], m.groups.key, m.groups.n, m[3], 3 in m, r.lastIndex);
    print(m.indices[0][0], m.indices[0][1], m.indices.groups.n === m.indices[2], 3 in m.indices, m.indices[3] === undefined);
}
print(r.lastIndex, r.test(text), r.lastIndex);
const u = RegExp(".", "duy");
u.lastIndex = 2.7;
m = u.exec("x😀z");
print(m[0], m.index, u.lastIndex, m.indices.groups, m.groups);
u.lastIndex = Infinity;
print(u.exec(text), u.lastIndex);
const sticky = RegExp("ab", "y");
print(sticky.test("xab"), sticky.lastIndex);
sticky.lastIndex = 1;
print(sticky.test("xab"), sticky.lastIndex);
const empty = RegExp("", "g");
print(empty.exec(23).input, empty.lastIndex, empty.source);
const alt = RegExp("(?<x>a)|(?<x>b)", "d");
m = alt.exec("a");
print(m.groups.x, m.indices.groups.x === m.indices[1], m[2]);
m = alt.exec("b");
print(m.groups.x, m.indices.groups.x === m.indices[2], m[1]);
