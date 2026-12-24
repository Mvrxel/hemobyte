// The iteration protocol from user code: custom iterables, Array.from, spread, entries and early exits.
class Range {
    constructor(start, end, step = 1) { this.start = start; this.end = end; this.step = step; }
    [Symbol.iterator]() {
        let at = this.start;
        const { end, step } = this;
        return { next: () => at < end ? { value: (at += step) - step, done: false } : { value: undefined, done: true }, return() { closed++; return {}; } };
    }
}
class Linked {
    constructor(items) { this.head = null; for (const item of items) this.head = { item, next: this.head }; }
    *[Symbol.iterator]() { for (let node = this.head; node; node = node.next) yield node.item; }
}
const zip = (a, b) => { const out = [], other = b[Symbol.iterator](); for (const x of a) out.push([x, other.next().value]); return out; };
let closed = 0, total = 0;
for (let round = 0; round < 1100; round++) {
    const range = new Range(round, round + 60, 2);
    for (const x of range) { if (x > round + 40) break; total += x; }
    const list = new Linked(range), copy = [...list], doubled = Array.from(range, x => x * 2);
    for (const [i, x] of copy.entries()) total += i * x & 7;
    for (const [x, y] of zip(range, list)) total += x - y;
    const [first, second] = range;
    total += Math.max(...doubled) + first + second;
    for (const c of "naïve 🚀") total += c.length;
    for (const [key, value] of new Map(zip(range, doubled))) total += key ^ value;
}
print(total + " " + closed);
