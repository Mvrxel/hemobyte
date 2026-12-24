let k = Symbol("key"), blank = Symbol(""), anon = Symbol();
class A {
    [k]() { return this.n; }
    [blank]() {}
    [anon]() {}
    static get [k]() { return 7; }
}
class B extends A {
    [k]() { return super[k]() + 1; }
    static [Symbol.iterator]() { return super[k]; }
}
let b = new B();
b.n = 4;
print(b[k](), B[Symbol.iterator](), B[Symbol.iterator].name);
print(b[k].name, b[blank].name, b[anon].name.length, Object.getOwnPropertyDescriptor(A, k).get.name);
