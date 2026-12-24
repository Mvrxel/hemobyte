class A {
    get v() { return this.n; }
    set v(x) { this.n = x; }
    m(x) { return this.n + x; }
}
class B extends A {
    step(k) { let prev = super[k]++; super.v += 2; return prev; }
    arrow() { return x => super["m"](x); }
}
let other = { n: 3 };
let f = B.prototype.arrow.call(other);
print(B.prototype.step.call(other, "v"), other.n, f(1), A.prototype.n);
Object.setPrototypeOf(B.prototype, { m(x) { return this.n * x; } });
print(f(4));
