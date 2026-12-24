// Plain recursion on numbers: Ackermann, Takeuchi, Hanoi, mutual recursion and partitions.
function ack(m, n) {
    return m === 0 ? n + 1 : n === 0 ? ack(m - 1, 1) : ack(m - 1, ack(m, n - 1));
}
function tak(x, y, z) {
    return y >= x ? z : tak(tak(x - 1, y, z), tak(y - 1, z, x), tak(z - 1, x, y));
}
function hanoi(n, from, to, via) {
    if (n === 0) return 0;
    return hanoi(n - 1, from, via, to) + 1 + hanoi(n - 1, via, to, from);
}
const isEven = n => n === 0 ? true : isOdd(n - 1);
const isOdd = n => n === 0 ? false : isEven(n - 1);
function partitions(n, largest) {
    if (n === 0) return 1;
    let count = 0;
    for (let part = Math.min(n, largest); part > 0; part--) count += partitions(n - part, part);
    return count;
}
let even = 0;
for (let i = 0; i < 2400; i++) if (isEven(i % 200)) even++;
print(ack(2, 180) + " " + ack(3, 6) + " " + tak(18, 12, 6) + " " + hanoi(17, "a", "b", "c") + " " + even + " " + partitions(38, 38));
