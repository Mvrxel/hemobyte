function make() {
    return () => arguments[0] + ":" + arguments.length;
}
let read = make(7, 8);
print(read(3));
