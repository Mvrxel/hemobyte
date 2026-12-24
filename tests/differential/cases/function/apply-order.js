let log = "";
let list = {
    get length() { log += "L"; return { valueOf() { log += "V"; return 3; } }; },
    get 0() { log += "0"; this[2] = 8; return { x: 1 }; },
    __proto__: { get 1() { log += "1"; return 2; } }
};
function read(a, b, c) { log += "C"; print(a.x, b, c); }
try { Function.prototype.apply.call({}, null, list); } catch (e) { print(e.name, log); }
read.apply(null, list);
print(log);
try {
    read.apply(null, { length: 65534.9, get 0() { throw 17; }, get 1() { log += "!"; } });
} catch (e) { print(e, log); }
try { read.apply(null, { length: 65536, get 0() { log += "!"; } }); } catch (e) { print(e.name, log); }
