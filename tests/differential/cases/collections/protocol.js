const m = new Map(), s = new Set();
print(Map.length, Set.length, Map[Symbol.species] === Map, Set[Symbol.species] === Set);
print(m[Symbol.iterator] === m.entries, s[Symbol.iterator] === s.values, s.keys === s.values);
const objects = [m, s, m.keys(), s.entries()];
for (let i = 0; i < objects.length; i++) print(Object.prototype.toString.call(objects[i]));
print(Object.getPrototypeOf(Object.getPrototypeOf(m.keys())) === Object.getPrototypeOf(Object.getPrototypeOf(s.values())));
const desc = Object.getOwnPropertyDescriptor(Map.prototype, "size");
print(desc.enumerable, desc.configurable, desc.set, desc.get.name, desc.get.call(m));
const put = Map.prototype.set;
Map.prototype.set = function (k, v) { Map.prototype.set = put; return put.call(this, k, v * 2); };
const doubled = new Map([{"0": "a", "1": 3}, ["b", 4]]);
print(doubled.get("a"), doubled.get("b"));
function error(f) { try { f(); print("no error"); } catch (e) { print(e.name, e.message); } }
error(() => Map());
error(() => Set());
error(() => m.get.call(s, 0));
error(() => s.has.call(m, 0));
error(() => m.values().next.call(s.values()));
error(() => s.entries().next.call(m.keys()));
error(() => s.forEach(1));
let closed = 0;
const input = {
    [Symbol.iterator]() {
        let done = false;
        return {
            next() {
                if (done) return {done: true};
                done = true;
                return { value: { get 0() { return {}; }, get 1() { throw Error("value getter"); } } };
            },
            return() { closed++; throw Error("close"); }
        };
    }
};
error(() => new Map(input));
const add = Set.prototype.add;
Set.prototype.add = function () { throw Error("adder"); };
error(() => new Set(input));
Set.prototype.add = add;
print(closed);
