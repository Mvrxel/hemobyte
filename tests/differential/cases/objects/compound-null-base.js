// Compound assignment, logical assignment, ++ and -- need an object before they convert a computed key or run the right side.
var log;
var key = { toString() { log.push("key"); return "p"; } };
var right = () => { log.push("right"); return 2; };
var object = { get p() { log.push("get"); return 1; }, set p(v) { log.push("set " + v); } };
function check(name, run) {
    for (var base of [null, undefined, object, 5]) {
        log = [];
        try { run(base); } catch (e) { log.push(e.name + ": " + e.message); }
        print(name, log.join());
    }
}
check("+=", o => o[log.push("name"), key] += right());
check("**=", o => o[key] **= right());
check("&&=", o => o[key] &&= right());
check("||=", o => o[key] ||= right());
check("??=", o => o[key] ??= right());
check("x++", o => o[key]++);
check("--x", o => --o[key]);
check("this", o => (function () { "use strict"; this[key] -= right(); }).call(o));
for (var k of [1.5, true, null, undefined, 5n]) { try { null[k] += right(); } catch (e) { print(e.name, e.message); } }

// The base of super[key] is read after the key converts.
class A { static step(k) { super[k]++; } }
Object.setPrototypeOf(A, null);
log = [];
try { A.step(key); } catch (e) { print(log.join(), e.name); }
