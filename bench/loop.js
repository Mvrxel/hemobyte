// Compare, increment and branch. An optimizing engine may remove the loop.
function run(n) {
    var i;
    for (i = 0; i < n; i++) {
    }
    return i;
}
print(run(10000000));
