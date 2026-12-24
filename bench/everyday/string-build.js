// Build text the usual ways: templates, +=, pieces joined at the end, padding and number formatting.
function table(rows) {
    let html = "<table>\n";
    for (const { id, name, cents } of rows)
        html += `  <tr class="${id % 2 ? "odd" : "even"}"><td>${id}</td><td>${name}</td><td>${(cents / 100).toFixed(2)}</td></tr>\n`;
    return html + "</table>\n";
}
function report(rows) {
    const lines = ["id".padStart(6) + " | " + "name".padEnd(16) + " | cents", "-".repeat(36)];
    for (const { id, name, cents } of rows)
        lines.push(String(id).padStart(6, "0") + " | " + name.padEnd(16) + " | " + cents);
    return lines.join("\n");
}
function csv(rows) {
    let text = "";
    for (const row of rows) {
        let line = "";
        for (const key in row) line += (line ? "," : "") + '"' + row[key] + '"';
        text += line + "\r\n";
    }
    return text;
}
const rows = [];
for (let i = 0; i < 1500; i++) rows.push({ id: i, name: "Name " + (i * 7919 % 10007), cents: i * 1237 % 99991 });
let hash = 0, length = 0;
for (let round = 0; round < 18; round++) {
    rows[round].name = "Round " + round;
    for (const text of [table(rows), report(rows), csv(rows)]) {
        length += text.length;
        for (let i = round; i < text.length; i += 509) hash = Math.imul(hash, 31) + text.charCodeAt(i) | 0;
    }
}
print(length + " " + hash);
