function save(value) {
    try {
        throw value + 1;
    } catch (value) {
        return () => value;
    }
}
let a = save(3);
let b = save(8);
print(a(), b());
