// Double arithmetic on a chaotic map, so one rounding error changes the result.
function run(n) {
    var x = 0.4, sum = 0, i;
    for (i = 0; i < n; i++) {
        x = 3.9 * x * (1 - x);
        sum += x / (i + 0.5);
    }
    // Print integers, so this doesn't need shortest double formatting.
    print((x * 1000000000) | 0);
    print((sum * 100000000) | 0);
}
run(2000000);
