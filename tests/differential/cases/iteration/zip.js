const key = Symbol("column");
const src = {a: [1, 2], skip: undefined, [key]: [3]};
const rows = Iterator.zipKeyed(src, {mode: "longest", padding: {[key]: 7}});
for (let row of rows) {
    print(Object.getPrototypeOf(row) === null, Object.keys(row).join(), row.a, row[key]);
}
let log = "";
function* series(id, count) {
    try { for (let i = 0; i < count; ++i) yield id + i; }
    finally { log += id; }
}
for (let mode of ["shortest", "longest", "strict"]) {
    log = "";
    let sources = [series("a", 2), series("b", 1), series("c", 3)];
    let zipped = Iterator.zip(sources, {mode, padding: series("p", 5)});
    try { for (let row of zipped) print(row.join("/")); } catch (e) { print(e.name); }
    print(mode, log);
}
log = "";
const input = ["a", "b", "c"].map(id => ({
    next() { return {value: id}; },
    return() { log += id; throw id; }
}));
try { Iterator.zip(input).return(); } catch (e) { print(e, log); }
