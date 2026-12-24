// A CSV reader that walks characters, with quoted fields, doubled quotes and line breaks inside quotes.
function parse(text) {
    const rows = [];
    let row = [], field = "", quoted = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c !== '"') field += c;
            else if (text[i + 1] === '"') { field += '"'; i++; }
            else quoted = false;
        } else if (c === '"') quoted = true;
        else if (c === ",") { row.push(field); field = ""; }
        else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
        else if (c !== "\r") field += c;
    }
    return rows;
}
const lines = [];
for (let i = 0; i < 2600; i++)
    lines.push(`${i},"Last ${i % 97}, First",${i * 31 % 1009}.${i % 10},"say ""hi"" ${i}","two\nlines",${i % 3 ? "yes" : ""}\r\n`);
const text = lines.join("");
let total = 0, width = 0, blanks = 0;
for (let round = 0; round < 4; round++) {
    for (const row of parse(text)) {
        if (row.length !== 6) throw new Error("columns");
        total += Number(row[2]);
        width += row[1].length + row[3].length + row[4].length;
        if (row[5] === "") blanks++;
    }
}
print(text.length + " " + total.toFixed(1) + " " + width + " " + blanks);
