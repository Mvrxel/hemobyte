// A lazy pipeline of generators, iterators and rest or default parameters.
function* range(from, to, step = 1) {
    for (let i = from; i < to; i += step) yield i;
}
function* map(items, f) {
    for (const item of items) yield f(item);
}
function* filter(items, f) {
    for (const item of items) if (f(item)) yield item;
}
function* chain(...sources) {
    for (const source of sources) yield* source;
}
let sum = 0, count = 0;
for (const [i, square] of map(filter(chain(range(0, 90000), range(5, 200000, 3)), i => i % 4 !== 1), i => [i, i * i % 1009])) {
    sum += square ^ i & 15;
    count++;
}
print(count + " " + sum);
