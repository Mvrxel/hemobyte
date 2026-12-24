function make() {
    function read() { return value; }
    try {
        print(read());
    } catch (e) {
        print(e.name);
    }
    let value = 17;
    return read;
}
print(make()());
