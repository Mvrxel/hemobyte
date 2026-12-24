// A global RegExp without @@replace falls back to string replacement.
const pattern = /a/g;
pattern[Symbol.replace] = null;
const input = String(pattern).repeat(24);
print(input.replaceAll(pattern, (s, i) => ({
    payload: s.repeat(65536),
    toString() { return this.payload[i / s.length]; }
})));
