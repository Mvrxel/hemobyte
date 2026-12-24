let calls = 0;
function pair(a = ++calls, b = a + 10) {
    print(a, b);
}
pair();
pair(undefined, 0);
pair(null, false);
print(calls);
