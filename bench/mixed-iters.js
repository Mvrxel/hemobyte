// Alternate shapes at each iteration site. The four iterators yield a total of 8 per lap.
const xs = [1, 2], map = new Map([[1, 2]]), set = new Set([3]);
class Once {
    constructor() { this.i = 0; }
    next() { return { done: this.i++ > 0, value: 1 }; }
    [Symbol.iterator]() { return this; }
}
let n = 0;
for (let i = 0; i < 10000; i++) {
    for (const x of xs) n += x;
    for (const x of set) n += x;
    const [[k]] = map;
    n += k;
    for (const x of new Once) { n += x; break; }
}
print(n);
