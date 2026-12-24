// Backtracking: a Sudoku solver, N queens and permutations.
function solve(board) {
    let best = null, at = -1;
    for (let i = 0; i < 81; i++) {
        if (board[i]) continue;
        const row = Math.floor(i / 9), column = i % 9, corner = row - row % 3, side = column - column % 3;
        let used = 0;
        for (let k = 0; k < 9; k++)
            used |= 1 << board[row * 9 + k] | 1 << board[k * 9 + column] | 1 << board[(corner + Math.floor(k / 3)) * 9 + side + k % 3];
        const options = [];
        for (let digit = 1; digit <= 9; digit++) if (!(used & 1 << digit)) options.push(digit);
        if (best === null || options.length < best.length) { best = options; at = i; }
        if (options.length < 2) break;
    }
    if (best === null) return true;
    for (const digit of best) {
        board[at] = digit;
        if (solve(board)) return true;
    }
    board[at] = 0;
    return false;
}
const puzzles = [
    "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
    "000000907000420180000705026100904000050000040000507009920108000034059000507000000",
    "100007090030020008009600500005300900010080002600004000300000010040000007007000300"
];
for (const puzzle of puzzles) {
    const board = [...puzzle].map(Number);
    print(solve(board) + " " + board.join(""));
}
function queens(n, row = 0, columns = 0, left = 0, right = 0) {
    if (row === n) return 1;
    let count = 0;
    for (let free = ~(columns | left | right) & (1 << n) - 1; free; free &= free - 1) {
        const bit = free & -free;
        count += queens(n, row + 1, columns | bit, (left | bit) << 1, (right | bit) >> 1);
    }
    return count;
}
print(queens(9));
function permute(list, visit, at = 0) {
    if (at === list.length) return visit(list);
    for (let i = at; i < list.length; i++) {
        [list[at], list[i]] = [list[i], list[at]];
        permute(list, visit, at + 1);
        [list[at], list[i]] = [list[i], list[at]];
    }
}
let best = 0, visits = 0;
permute([3, 1, 4, 1, 5, 9, 2, 6], list => { visits++; best = Math.max(best, list.reduce((value, x, i) => value + x * (i % 3), 0)); });
print(visits + " " + best);
