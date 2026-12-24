// Compare text: edit distance between words and a line diff from a longest common subsequence.
function distance(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++)
            next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        row = next;
    }
    return row[b.length];
}
function diff(a, b) {
    const table = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--)
        for (let j = b.length - 1; j >= 0; j--)
            table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    const out = [];
    let i = 0, j = 0;
    while (i < a.length || j < b.length) {
        if (i < a.length && j < b.length && a[i] === b[j]) { out.push("  " + a[i++]); j++; }
        else if (j < b.length && (i === a.length || table[i][j + 1] >= table[i + 1][j])) out.push("+ " + b[j++]);
        else out.push("- " + a[i++]);
    }
    return out;
}
const names = [];
for (let i = 0; i < 40; i++) names.push("component" + (i * 7919 % 1000).toString(3) + "handler");
let total = 0;
for (const a of names) for (const b of names) total += distance(a, b);
const before = [], after = [];
for (let i = 0; i < 260; i++) {
    before.push("line " + i * 7 % 50 + " of text");
    if (i % 9) after.push("line " + (i % 31 ? i * 7 % 50 : i) + " of text");
}
const patch = diff(before, after);
print(total + " " + patch.length + " " + patch.filter(line => line[0] === "+").length + " " + patch.filter(line => line[0] === "-").length);
print(patch.slice(0, 12).join("|"));
