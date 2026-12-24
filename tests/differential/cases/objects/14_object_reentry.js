// Enumeration and assignment disagree about keys changed by a preceding getter in qjs.
var trace = "";
function source() {
    var s = { get a() {
        trace += "a"; delete this.b; this.extra = 7;
        Object.defineProperty(this, "c", { enumerable: true });
        return 1;
    }, b: 2 };
    Object.defineProperty(s, "c", { value: 3, configurable: true });
    return s;
}
print(Object.keys(source()) + ":" + trace);
print(Object.values(source()) + ":" + trace);
print(Object.entries(source()) + ":" + trace);
var t = Object.assign(Object.create({ set a(x) { trace += x; } }), source());
print(Object.keys(t) + ":" + trace);
var k = { toString() { trace += "k"; return "x"; } };
try { Object.hasOwn(null, k); } catch (e) { print(e.name + ":" + trace); }
try { Object.prototype.hasOwnProperty.call(null, k); } catch (e) { print(e.name + ":" + trace); }
