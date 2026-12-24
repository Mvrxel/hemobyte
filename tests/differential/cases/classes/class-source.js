class /* name */ A {
    constructor(x) { this.x = x; }
    static /* outside */ get /* inside */ value() { return 42; }
    static ["m" + 1](x) { return x; }
    method /* args */ () { return this.x; }
}
class B extends A { /* default constructor */ }
print(A.toString());
print(B.toString());
print((class { /* anonymous */ }).toString());
print(Object.getOwnPropertyDescriptor(A, "value").get.toString());
print(A.m1.toString());
print(B.prototype.method.toString());
