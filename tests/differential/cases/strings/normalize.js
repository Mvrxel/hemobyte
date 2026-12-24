const p = String.prototype;
print(p.normalize.length, p.localeCompare.length, "e\u0301".normalize(), "é".normalize("NFD").length);
print("\uac00\u11a7".normalize(undefined).length, "A\u0305\u030a".normalize().length);
const forms = ["NFC", "NFD", "NFKC", "NFKD"];
const input = "\u212b\u0301-\u1e9b\u0323-\ufb03-\u1100\u1161\u11a8-\ud835\udc00";
for (let i = 0; i < forms.length; i++) {
    const result = input.normalize(forms[i]);
    print(forms[i], result, result === result.normalize(forms[i]));
}
const music = String.fromCodePoint(0x1d15e).normalize();
print(music.length, music.codePointAt(0), music.codePointAt(2));
print(String.fromCodePoint(0x11382, 0x113c9).normalize().codePointAt(0));
const lone = "\ud800e\u0301\udc00\u0300".normalize();
print(lone.length, lone.charCodeAt(0), lone.charCodeAt(1), lone.charCodeAt(2), lone.charCodeAt(3));
const run = "\u0315\u0301\u0300\u0323".repeat(1024);
const sorted = "\u0323".repeat(1024) + "\u0301\u0300".repeat(1024) + "\u0315".repeat(1024);
print(run.normalize("NFD") === sorted, ("q" + run).normalize() === "q" + sorted);
const invalid = ["", "nfc", "NFK", "NFD\0", "NFKCC", null, 0, "\ud800"];
for (let i = 0; i < invalid.length; i++) {
    try { print("abc".normalize(invalid[i])); } catch (e) { print(e.name, e.message); }
}
