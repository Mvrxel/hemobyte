let x = "outer";
function get(read = () => x) {
    var x = "body";
    print(x, read());
}
get();
