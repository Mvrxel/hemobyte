function make(n) {
    return class A {
        inner() {
            let obj = this;
            return class B extends (this.#x, A) {
                #x = 12;
                read() { return this.#x; }
                outer() { return class { run() { return obj.#other; } }; }
            };
        }
        static has(o) { return #x in o; }
        #x = n;
        #other = this.#x + 1;
    };
}
let A = make(4), a = new A(), B = a.inner(), b = new B();
print(A.has(a), A.has(b), make(4).has(a), b.read(), new (b.outer())().run());
class Parent { constructor(o) { return o; } }
class Stamp extends Parent { #id; static has(o) { return #id in o; } }
let o = {};
print(Stamp.has(o), new Stamp(o) === o, Stamp.has(o));
try { new Stamp(o); } catch (e) { print(e.name); }
