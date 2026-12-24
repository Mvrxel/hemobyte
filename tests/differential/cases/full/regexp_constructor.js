const r = RegExp("a/b[/]\r\n", "yusmigd");
print(r.toString(), RegExp.prototype.toString(), RegExp.prototype.global, RegExp[Symbol.species] === RegExp);
r.lastIndex = 4;
print(RegExp(r) === r, new RegExp(r) === r, new RegExp(r).lastIndex, RegExp(r, "").flags);
r[Symbol.match] = false;
print(RegExp(r) === r, new RegExp(r).source);
const like = {
    get source() { print("source"); return { toString() { print("pattern"); return "X"; } }; },
    get flags() { print("flags"); return { toString() { print("options"); return "i"; } }; }
};
like[Symbol.match] = true;
print(RegExp(like).test("x"));
print(RegExp(like, "").test("x"));
const re = RegExp("a");
re.lastIndex = { valueOf() { print("index"); re.compile("b", "g"); return 1; } };
print(re.exec({ toString() { print("input"); return "bba"; } }).index, re.lastIndex, re.toString());
print(re.compile(r) === re, re.lastIndex, re.flags);
for (let i = 0; i < 4; i++) {
    try {
        if (i === 0) RegExp("(");
        if (i === 1) RegExp("a", "gg");
        if (i === 2) re.compile(r, "g");
        if (i === 3) RegExp.escape(1);
    } catch (e) { print(e.name); }
}
const special = "ab C-_+é\n\u2028\ud800";
print(RegExp.escape(special), RegExp(RegExp.escape("😀" + special), "u").test("😀" + special));
