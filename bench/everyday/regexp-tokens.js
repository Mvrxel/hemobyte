// Tokenize source code with one sticky pattern and named groups, then rebuild it from the tokens.
const token = /(?<space>\s+)|(?<comment>\/\/[^\n]*)|(?<number>\d+(?:\.\d+)?)|(?<name>[A-Za-z_$][\w$]*)|(?<string>"(?:[^"\\]|\\.)*")|(?<mark>=>|[=!<>]=+|&&|\|\||[-+*\/%=<>!(){}[\];,.?:])/y;
const keywords = new Set(["const", "return", "if", "else", "for", "of", "function"]);
const source = `function total(items, rate) { // add tax
    const sums = {};
    for (const item of items) {
        if (item.price >= 10.25 && !item.free) sums[item.kind] = (sums[item.kind] || 0) + item.price * (1 + rate / 100);
        else sums["other \\"kinds\\""] = 1;
    }
    return items.map(x => x.price !== 0 ? sums[x.kind] : -1);
}
`.repeat(12);
const counts = {};
let hash = 0;
for (let round = 0; round < 30; round++) {
    let out = "";
    token.lastIndex = 0;
    while (token.lastIndex < source.length) {
        const at = token.lastIndex, match = token.exec(source);
        if (!match) throw new Error("no token at " + at);
        const { space, comment, number, name, string } = match.groups;
        const kind = space ? "space" : comment ? "comment" : number ? "number" : name ? keywords.has(name) ? "keyword" : "name" : string ? "string" : "mark";
        counts[kind] = (counts[kind] || 0) + 1;
        if (kind === "number") hash = (hash * 31 + Math.floor(Number(number))) % 1000003;
        out += match[0];
    }
    if (out !== source) throw new Error("source changed");
}
print(JSON.stringify(counts) + " " + hash);
