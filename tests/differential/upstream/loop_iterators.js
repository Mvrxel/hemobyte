function probe(failAt) {
    let log = "";
    const iterator = {
        get next() {
            log += "G";
            return function () {
                log += "N";
                if (failAt === "next") throw "next";
                return {
                    get done() { log += "D"; if (failAt === "done") throw "done"; return false; },
                    get value() { log += "V"; if (failAt === "value") throw "value"; return 42; }
                };
            };
        },
        get return() {
            log += "R";
            if (failAt === "getReturn") throw "getter";
            return function () { log += "C"; throw "close"; };
        }
    };
    const obj = {};
    obj[Symbol.iterator] = function () { return iterator; };
    try {
        for (const n of obj) {
            if (failAt === "body") throw "body";
            if (failAt === "cached" && log.length < 5) { delete iterator.next; continue; }
            break;
        }
    } catch (e) { print(failAt, log, e); }
}
probe("next");
probe("done");
probe("value");
probe("body");
probe("getReturn");
probe("cached");

const proto = { b: true, hidden: true, x: true };
const o = Object.create(proto);
o.a = 1;
o.b = 2;
Object.defineProperty(o, "hidden", {value: 3});
for (const name in o) {
    print(name);
    if (name === "a") {
        delete o.b;
        o.late = 4;
        proto.added = 5;
    }
}
for (const name in "\ud83d\udc9c") print(name);
for (const name in null) print("unexpected", name);
