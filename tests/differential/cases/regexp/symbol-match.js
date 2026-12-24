const match = RegExp.prototype[Symbol.match];
function run(r) {
    r.lastIndex = 7;
    const result = r[Symbol.match]("😀a");
    print(result === null ? "null" : result.length, r.lastIndex);
}
run(new RegExp("(?:)", "g"));
run(new RegExp("(?:)", "gu"));
run(new RegExp("a", "g"));
run(new RegExp("z", "g"));
const one = { 0: "hit" };
const receiver = { match, flags: "", exec() { return one; } };
print(receiver.match(42) === one);
receiver.exec = () => 1;
try { receiver.match(""); } catch (e) { print(e.name); }
const frozen = { match, flags: "g", get lastIndex() { return 0; }, exec() { return null; } };
try { frozen.match("a"); } catch (e) { print(e.name); }
const unicodeSets = { match, flags: "gv", exec() { return this.lastIndex === 0 ? [""] : null; } };
print(unicodeSets.match("😀").length, unicodeSets.lastIndex);
