// Encode text as UTF-8 and Base64 and decode it again, one character code at a time.
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const reverse = {};
for (let i = 0; i < 64; i++) reverse[alphabet[i]] = i;
function utf8(text) {
    let out = "";
    for (let i = 0; i < text.length; i++) {
        const c = text.codePointAt(i);
        if (c < 0x80) out += String.fromCharCode(c);
        else if (c < 0x800) out += String.fromCharCode(0xc0 | c >> 6, 0x80 | c & 63);
        else if (c < 0x10000) out += String.fromCharCode(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
        else { out += String.fromCharCode(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63); i++; }
    }
    return out;
}
function encode(bytes) {
    let out = "";
    for (let i = 0; i < bytes.length; i += 3) {
        const bits = bytes.charCodeAt(i) << 16 | bytes.charCodeAt(i + 1) << 8 | bytes.charCodeAt(i + 2);
        out += alphabet[bits >> 18] + alphabet[bits >> 12 & 63];
        out += (i + 1 < bytes.length ? alphabet[bits >> 6 & 63] : "=") + (i + 2 < bytes.length ? alphabet[bits & 63] : "=");
    }
    return out;
}
function decode(text) {
    const out = [];
    for (let i = 0; i < text.length; i += 4) {
        const bits = reverse[text[i]] << 18 | reverse[text[i + 1]] << 12 | reverse[text[i + 2]] << 6 | reverse[text[i + 3]];
        out.push(String.fromCharCode(bits >> 16));
        if (text[i + 2] !== "=") out.push(String.fromCharCode(bits >> 8 & 255));
        if (text[i + 3] !== "=") out.push(String.fromCharCode(bits & 255));
    }
    return out.join("");
}
let length = 0, hash = 0;
for (let round = 0; round < 260; round++) {
    const bytes = utf8(`${round}: Zażółć gęślą jaźń, λόγος, 日本語 and 🚀. `.repeat(5) + "plain ascii ".repeat(20));
    const text = encode(bytes);
    if (decode(text) !== bytes) throw new Error("round trip");
    length += text.length;
    for (let i = 0; i < text.length; i += 3) hash = Math.imul(hash, 31) + text.charCodeAt(i) | 0;
}
print(length + " " + hash);
