// A label may be named arguments where a class body refuses the variable.
class C {
    static { arguments: for (;;) { break arguments; } print("static block"); }
    run = () => { let n = 0; arguments: for (let i = 0; i < 3; i++) { for (;;) { n++; continue arguments; } } return n; };
}
print(new C().run());
