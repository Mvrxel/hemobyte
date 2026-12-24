let log = "";
function key(k) { log += k; return { toString() { log += ":"; return k; } }; }
function base() { log += "B"; return class {}; }
let C = class extends base() {
    [key("x")]() { return 1; }
    static [key("y")]() { return 2; }
    [key("x")]() { return 3; }
    ["constructor"]() { return 4; }
};
print(log, C.name, C.y.name, new C().x(), C.y(), new C().constructor());
try { class D { static ["prototype"]() {} } } catch (e) { print(e.name); }
try { class D extends 42 { [key("!")]() {} } } catch (e) { print(e.name, log); }
