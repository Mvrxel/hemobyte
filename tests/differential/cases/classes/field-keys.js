let k = Symbol("key");
class C {
    [k] = () => 5;
    ["nested"] = class { static label = this.name; };
    7 = function () {};
    __proto__ = 42;
    static ["a"] = function Named() {};
    static b = this.a.name;
}
let c = new C();
print(c[k].name, c.nested.name, c.nested.label, c[7].name, C.b);
print(c.__proto__, c instanceof C, Object.keys(c).join(), Object.getOwnPropertySymbols(c)[0] === k);
try { class D { static ["prototype"] = 2; } } catch (e) { print(e.name); }
try { class E { [E] = 3; } } catch (e) { print(e.name); }
