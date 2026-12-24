print("\ufeff\u0085A\u200b\u3000".trim().length, " a ".trimStart(), " b ".trimEnd());
print("ab".repeat(2.8), "x".padStart(4, "ab"), "a".padEnd(2, "😀").charCodeAt(1));
print("Straße".toUpperCase(), "ΟΣ ΟΣΑ İ".toLowerCase(), "x".concat(1, false, null));
print("aa::bb::".split("::").join("|"), "a,,b".split(",", 2).join("|"), "".split("").length);
print("😀".split("")[1].charCodeAt(0), "x".split(undefined, 0).length, "x".split(null).length);
print("abc".replace("b", "$$:$&:$`:$':$1"), "aba".replaceAll("", "-"));
print("aa-aa".replaceAll("aa", function (match, offset, whole) { return match + offset + whole.length; }));
print(String.raw({ raw: ["a", "b", "c"] }, 42));
print("😀&".link('a"b'), "x".bold(), "y".fontsize(4));
