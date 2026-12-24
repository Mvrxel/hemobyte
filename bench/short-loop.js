// Many empty and short runs: constants in the fallback are rarely needed.
function score(n) {
    var total = 0;
    for (var i = 0; i < n; i++) {
        if (i < 3) total += i + 1;
        else total += (i * 17 + 13) % 29 + (i * 31 + 19) % 37;
    }
    return total;
}
function run() {
    var sum = 0;
    for (var i = 0; i < 1000000; i++) sum += score(i % 5);
    return sum;
}
print(run());
