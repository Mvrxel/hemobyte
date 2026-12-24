function make() {
    let read = [];
    for (var i = 0; i < 3; ++i) {
        read[i] = () => i;
    }
    return read;
}
let read = make();
print(read[0](), read[1](), read[2]());
