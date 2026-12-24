// Compile many small functions from new text and call each one a few times, as templates and rules do.
const operators = ["+", "-", "*", "&", "|", "^"];
let total = 0;
for (let i = 0; i < 3500; i++) {
    const operator = operators[i % 6];
    const rule = new Function("row", "limit", `
        const { a, b = ${i} } = row;
        if (a > limit) return a ${operator} b;
        let sum = ${i % 17};
        for (let i = 0; i < 3; i++) sum += (a + i) ${operator} (b & ${i % 255});
        return sum > ${i * 3} ? { sum, name: "rule${i}" }.sum : [sum, a, b].length;`);
    const pick = (0, eval)(`(x => x?.list?.[${i % 3}] ?? "none${i}")`);
    total += rule({ a: i % 50 }, 25) + rule({ a: 3, b: i }, 40) + String(pick({ list: [1, 2] })).length;
}
print(total);
