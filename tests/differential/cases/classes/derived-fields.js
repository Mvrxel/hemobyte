let log = "";
class A { constructor(x) { log += "A"; return x; } }
class B extends A {
    field = (log += "B", 7);
    constructor(x) {
        if (!x) return {};
        let self = super(x);
        try { super(x); } catch (e) { print(e.name); }
        print(this === self, this.field);
    }
}
class C extends B { more = this.field + 1; }
let obj = {};
print(new C(obj) === obj, obj.more, log);
print(new B().field, log);
try { new C(Object.preventExtensions({})); } catch (e) { print(e.name, log); }
