let log;
function source(name, failStep, failClose) {
    return {
        next() {
            log += name;
            if (failStep) throw "step";
            return {value: 1};
        },
        get return() {
            log += name.toUpperCase();
            return function () {
                if (failClose) throw name;
                return {};
            };
        }
    };
}
for (const method of ["map", "filter", "every", "find", "some", "forEach", "reduce"]) {
    log = "";
    try {
        let result = Iterator.prototype[method].call(source("a", false, true), () => { throw "body"; }, 0);
        result.next();
    } catch (e) { print(method, e, log); }
}
for (const failStep of [false, true]) {
    log = "";
    const it = Iterator.prototype.flatMap.call(source("o", false, true), () => source("i", failStep, true));
    try { it.next(); it.return(); } catch (e) { print(e, log, it.next().done); }
}
log = "";
const zero = Iterator.prototype.take.call(source("z", false, true), 0);
try { zero.next(); } catch (e) { print(e, log, zero.next().done); }
