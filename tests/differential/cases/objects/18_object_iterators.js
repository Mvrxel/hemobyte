var log = "", s = Symbol("bucket"), source = [];
source[Symbol.iterator] = function () {
    var i = 0;
    return {
        get next() {
            log += "n";
            return function () {
                if (++i === 3) return { done: true, get value() { throw "done"; } };
                return { value: [s, i] };
            };
        },
        return() { log += "r"; throw "close"; }
    };
};
print(Object.fromEntries(source)[s] + ":" + log);
var groups = Object.groupBy(source, function (pair, i) { log += i; return pair[0]; });
print(groups[s][0][1] + ":" + groups[s][1][1] + ":" + log);
function bad(step) {
    return { [Symbol.iterator]() { log += "o"; return this; },
        get next() { if (!step) throw "get"; return step; },
        return() { log += "r"; throw "close"; } };
}
try { Object.fromEntries(bad()); } catch (e) { print(e + ":" + log); }
try { Object.fromEntries(bad(function () { return { value: 1 }; })); } catch (e) { print(e.name + ":" + log); }
try { Object.groupBy(bad(), null); } catch (e) { print(e.name + ":" + log); }
try { Object.groupBy(bad(), function () {}); } catch (e) { print(e + ":" + log); }
