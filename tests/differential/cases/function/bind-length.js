function f(a, b) {}
function length(value) {
    Object.defineProperty(f, "length", { value: value });
    return f.bind(null, 0).length;
}
print(length(4.9), length(-7), length(NaN), length(Infinity), length(5000000000));
let poison = { valueOf() { throw 1; }, toString() { throw 2; } };
Object.defineProperty(f, "name", { value: poison });
print(length("8"), length(poison), f.bind().name === "bound ");
let d = Object.getOwnPropertyDescriptor(f.bind(), "length");
print(d.writable, d.enumerable, d.configurable);
