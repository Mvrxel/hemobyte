const r = new RegExp("(,)|(;)", "g");
r.lastIndex = 8;
const limits = [undefined, 0, 2, 4, -1, 4294967297];
for (let i = 0; i < limits.length; ++i) {
    const parts = r[Symbol.split]("a,b;", limits[i]);
    print(parts.length, JSON.stringify(parts), parts[2] === undefined, r.lastIndex);
}
function split(splitter) {
    const parts = splitter[Symbol.split]("😀a");
    print(parts.length, parts[0].length, splitter[Symbol.split]("").length);
}
split(new RegExp("(?:)", "u"));
split(new RegExp("(?:)"));
split(new RegExp("a", "y"));
