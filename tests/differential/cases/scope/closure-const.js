function make() {
    const value = 4;
    return function () { value = 5; };
}
const write = make();
try {
    write();
    print("wrote");
} catch (e) {
    print(e.name);
}
