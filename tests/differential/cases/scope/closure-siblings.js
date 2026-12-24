function counter(start) {
    let value = start;
    function add(n) { value += n; }
    function read() { return value; }
    return { add: add, read: read };
}
let a = counter(2);
let b = counter(10);
a.add(3);
print(a.read(), b.read());
b.add(-1);
print(a.read(), b.read());
