// Dates in UTC: month grids, ISO strings, parsing, differences and week numbers.
const day = 86400000, names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], pad = n => String(n).padStart(2, "0");
function month(year, index) {
    const first = new Date(Date.UTC(year, index, 1)), lead = (first.getUTCDay() + 6) % 7;
    const cells = names.slice();
    for (let i = 0; i < lead; i++) cells.push("");
    for (let at = first; at.getUTCMonth() === index; at = new Date(at.getTime() + day)) cells.push(pad(at.getUTCDate()));
    return cells;
}
function week(date) {
    const thursday = new Date(date);
    thursday.setUTCDate(date.getUTCDate() + 3 - (date.getUTCDay() + 6) % 7);
    return Math.floor((thursday - Date.UTC(thursday.getUTCFullYear(), 0, 1)) / day / 7) + 1;
}
const format = date => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
let cells = 0, weeks = 0, wrong = 0, last = "";
for (let year = 1960; year < 2060; year++)
    for (let index = 0; index < 12; index++) cells += month(year, index).length;
for (let i = 0; i < 12000; i++) {
    const date = new Date(i * 200000003 - 5e11), text = date.toISOString();
    weeks += week(date);
    if (Date.parse(text) !== date.getTime() || !text.startsWith(format(date))) wrong++;
    const later = new Date(text);
    later.setUTCMonth(later.getUTCMonth() + 1, 0);
    later.setUTCHours(0, 0, 0, 0);
    last = later.toISOString() + " " + Math.round((later - date) / day);
}
print(cells + " " + weeks + " " + wrong + " " + last);
