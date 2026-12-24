// Nested arrays: the game of life, a matrix product and a transpose on arrays of rows.
function step(grid) {
    const height = grid.length, width = grid[0].length;
    return grid.map((row, y) => row.map((cell, x) => {
        let near = 0;
        for (let dy = -1; dy <= 1; dy++) {
            const other = grid[(y + dy + height) % height];
            for (let dx = -1; dx <= 1; dx++) near += other[(x + dx + width) % width];
        }
        near -= cell;
        return near === 3 || cell && near === 2 ? 1 : 0;
    }));
}
let grid = Array.from({ length: 48 }, (_, y) => Array.from({ length: 64 }, (_, x) => x * 7 + y * 13 + x * y % 5 & 3 ? 0 : 1));
for (let i = 0; i < 22; i++) grid = step(grid);
print(grid.map(row => row.join("")).slice(0, 4).join("\n"));
function multiply(a, b) {
    const out = [];
    for (let i = 0; i < a.length; i++) {
        const row = [];
        for (let j = 0; j < b[0].length; j++) {
            let sum = 0;
            for (let k = 0; k < b.length; k++) sum += a[i][k] * b[k][j];
            row.push(sum);
        }
        out.push(row);
    }
    return out;
}
const transpose = m => m[0].map((_, i) => m.map(row => row[i]));
let m = Array.from({ length: 40 }, (_, i) => Array.from({ length: 40 }, (_, j) => (i * j + i) % 7 / 8));
for (let i = 0; i < 6; i++) m = multiply(m, transpose(m)).map(row => row.map(x => x % 1));
print(m.reduce((sum, row) => sum + row.reduce((a, b) => a + b, 0), 0) + " " + grid.flat().reduce((a, b) => a + b));
