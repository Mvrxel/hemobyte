var x = "outer";
function test(run) {
    print(x);
    if (run) {
        var x = "inner";
    }
    print(x);
}
test(false);
test(true);
print(x);
