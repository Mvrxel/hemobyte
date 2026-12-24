let calls = 0;
let it;
function Clone() {
    this.exec = function (s) {
        ++calls;
        if (calls === 1) throw "retry";
        if (calls === 2) {
            print(it.next().done);
            return { 0: "", index: this.lastIndex, input: s };
        }
        return null;
    };
}
const rx = { matchAll: RegExp.prototype[Symbol.matchAll], flags: "gu", constructor: { [Symbol.species]: Clone } };
it = rx.matchAll("😀");
try { it.next(); } catch (e) { print(e); }
const result = it.next();
print(result.value.input, result.done, it.next().done, calls);
