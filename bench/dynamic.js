// Patterns built at run time, so that no literal is there to cache. Every pattern text is new or repeats
// only after many others, except in "repeat", which rebuilds the same few.
let seed = 11;
function random(limit) { seed = seed * 16807 % 2147483647; return seed % limit; }
const words = ["alpha", "Straße", "ΑΘΗΝΑ", "naïve", "kelvin", "Σίσυφος", "москва", "İzmir", "ſharp", "file.txt", "a+b", "C:\\dir", "x*y?", "(tag)", "ǅungla"];
const texts = words.map((word, i) => `${i} ${word} ${word.toUpperCase()} ${word.toLowerCase()} K ſ ϖΠπ`);
const escape = text => text.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
let hash = 0, matches = 0, failures = 0;
function add(value) {
    const text = String(value);
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash, 31) + text.charCodeAt(i) | 0;
}
function run(pattern, flags, text) {
    let re;
    try { re = new RegExp(pattern, flags); } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        failures++;
        return;
    }
    const found = text.match(re);
    if (found) { matches++; add(found.join("|")); }
    add(re.source.length);
}
const kinds = {
    highlight(i) { run(`(${escape(words[i % words.length])}|${random(100000)})`, "gi", texts[i % texts.length]); },
    unicode(i) { run(`(?<=^|\\s)${escape(words[random(words.length)])}(?=\\s|$)${"|" + i}`, "giu", texts[random(texts.length)]); },
    classes(i) { run(`[${escape(words[random(words.length)])}\\d_${String.fromCharCode(0x3b1 + i % 24)}-ω]+${i % 7}?`, i % 3 ? "gi" : "giu", texts[random(texts.length)]); },
    negated(i) { run(`[^\\s${String.fromCharCode(97 + i % 26)}${i}]{2,}`, "gi", texts[random(texts.length)]); },
    property(i) { run(`[\\p{L}\\p{N}_${i % 2 ? "-" : "."}]+${"(?:)".repeat(i % 5)}`, "gu", texts[random(texts.length)]); },
    sets(i) { run(`[\\p{Lowercase}--[a-${String.fromCharCode(98 + i % 24)}]]+`, i % 2 ? "gv" : "giv", texts[random(texts.length)]); },
    broken(i) { run([`(${i}`, `[z-a${i}]`, `a{${i + 2},1}`, `\\p{Nope${i}}`, `(?<n>${i})(?<n>x)`][i % 5], i % 5 === 3 ? "u" : "", ""); },
    repeat(i) { run(["^\\s*(?:n/a|null|none|-)?\\s*$", "^(?:true|yes|y|1)$", "<\\/?[a-z][^>]*>", "[$,\\s]"][i % 4], "i", texts[random(texts.length)]); },
    split(i) { add(texts[random(texts.length)].split(new RegExp(`[\\s${"kſKα"[i % 4]}]`, "i")).join("/")); }
};
const counts = { highlight: 6000, unicode: 6000, classes: 6000, negated: 6000, property: 1500, sets: 600, broken: 6000, repeat: 8000, split: 3000 };
for (const kind of Object.keys(kinds)) {
    matches = failures = hash = 0;
    for (let i = 0; i < counts[kind]; i++) kinds[kind](i);
    print(`${kind}: ${matches} matched, ${failures} refused, ${hash}`);
}
