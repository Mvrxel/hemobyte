function first(a = b, b = 5) { return a; }
try {
    print(first(undefined, 9));
} catch (e) {
    print(e.name);
}
print(first(3, 9));
