const r = new RegExp("(?<first>a)(b)?", "g");
print(r[Symbol.replace]("xayab!", "[$$][$&][$`][$'][$0][$1][$2][$01][$10][$99][$<first>][$<absent>]"));
print(new RegExp("(a)")[Symbol.replace]("a", "$<first>-$00-$02-$12-$$-$"));
print(new RegExp("(?:)", "gu")[Symbol.replace]("😀x", "|"));
print(r[Symbol.replace]("a-ab", function (m, a, b, i, s, groups) {
    "use strict";
    print(this === undefined, m, a, b, i, s, groups.first, r.lastIndex);
    return i;
}));
