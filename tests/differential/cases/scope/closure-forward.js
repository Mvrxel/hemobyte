function outer(x) {
    return function middle() {
        return function step() { return ++x; };
    };
}
let make = outer(10);
let a = make();
let b = make();
print(a(), b(), a());
