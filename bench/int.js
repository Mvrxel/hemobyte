// Integer arithmetic whose operands and results all fit in 32 bits.
function run(n) {
    var x = 1, y = 0, i;
    for (i = 0; i < n; i++) {
        x = (x * 17 + i) % 65521;
        y = (y >>> 1) ^ (x << (i & 7));
    }
    return x + y;
}
print(run(2000000));
