let log = "";
let key = { toString() { log += "K"; return "x"; } };
function value() { log += "V"; return 2; }
class A {
    get x() { log += "G"; return 3; }
    set x(v) { log += "S" + v; }
}
class B extends A {
    run() {
        super[key] = value();
        print(log);
        log = "";
        super[key] += value();
        print(log);
        log = "";
        super[(Object.setPrototypeOf(B.prototype, {}), key)]++;
        print(log);
        try { delete super[value()]; } catch (e) { print(e.name, log); }
    }
}
new B().run();
