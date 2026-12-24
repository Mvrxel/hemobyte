function split(x, read = () => x) {
    print(x);
    var x = 9;
    print(x, read());
}
split(4);
