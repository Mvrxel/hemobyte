// push, pop, shift and unshift on every kind of receiver, then with something that watches or refuses each step
const P = Array.prototype, O = Object.prototype, { push, pop, shift, unshift } = P;
const text = a => { try { return JSON.stringify(Array.from({ length: Math.min(a.length, 9) }, (_, i) => i in a ? String(a[i]) : "hole")) + a.length + Object.keys(a); } catch (e) { return e.name; } };
const attempt = f => { try { return String(f()); } catch (e) { return e.name; } };
const make = {
    empty: () => [], one: () => [1], three: () => [1, 2, 3], holes: () => [, 1, , 2, ,], long: () => [1, , 3].concat(Array(4)), sized: () => Array(3), named: () => Object.assign([1, 2], { x: 1 }),
    frozen: () => Object.freeze([1, 2]), sealed: () => Object.seal([1, 2]), closed: () => Object.preventExtensions([1, 2]), fixed: () => Object.defineProperty([1, 2], "length", { writable: false }),
    getter: () => Object.defineProperty([1, 2, 3], 1, { get: () => "got", configurable: true }), pinned: () => Object.defineProperty([1, 2, 3], 2, { value: "pinned" }),
    sparse: () => { const a = [1]; a[5000] = 2; return a; }, sub: () => new (class extends Array {})(1, 2, 3), bare: () => Object.setPrototypeOf([1, 2], null),
    like: () => ({ 0: "a", 1: "b", length: 2 }), none: () => ({}), odd: () => ({ length: "2.5", 1: "b" }), string: () => "abc", number: () => 5, args: () => (function () { return arguments; })(1, 2), typed: () => new Uint8Array([1, 2]),
    proxy: () => new Proxy([1, 2], { set(t, k, v) { log.push("set " + String(k)); t[k] = v; return true; }, deleteProperty(t, k) { log.push("delete " + String(k)); return delete t[k]; } }),
    shared: () => { const a = [1, 2]; a.child = Object.create(a); return a; },
};
let log = [];
const run = title => {
    for (const kind of Object.keys(make)) {
        const lines = [];
        for (const [name, f, args] of [["pop", pop, []], ["shift", shift, [9]], ["push", push, ["p"]], ["push2", push, ["p", "q"]], ["push0", push, []], ["unshift", unshift, ["u"]], ["unshift3", unshift, ["u", "v", "w"]], ["unshift0", unshift, []]]) {
            const target = make[kind](); log = [];
            const r = [attempt(() => f.apply(target, args)), attempt(() => f.apply(target, args))];
            lines.push(name + " " + r + " " + (typeof target === "object" ? text(target) : target) + log);
        }
        print(title, kind, lines.join("; "));
    }
};
run("plain");
// Something on a prototype has a say in the elements
O[1] = "from Object"; run("inherited"); delete O[1];
P[2] = "from Array"; print(text([1, 2, ,]), attempt(() => [1, 2, ,].pop()), attempt(() => [, , , 4].shift())); delete P[2];
const watched = Object.defineProperty(P, 3, { set(v) { log.push("setter " + v); }, get() { return "seen"; }, configurable: true });
log = []; const w = [1, 2, 3]; print(attempt(() => w.push("x", "y")), text(w), log); delete P[3];
print(text([1, 2, 3]), attempt(() => [1, 2, 3].push(4)));
const child = Object.create([1, 2]); child.push(3); print(child.length, Object.keys(child));
const base = [1, 2], heir = Object.setPrototypeOf([, , "c"], base); base.push("late"); print(attempt(() => [heir.shift(), heir[0], heir.length, heir.pop(), heir.pop(), heir.pop()]));

const top = [1]; top.length = 2 ** 32 - 1; print(attempt(() => top.push("x")), top.length, top[2 ** 32 - 1], attempt(() => top.pop()), top.length, top.push(), top.push("last"), top.length);

// The same calls while the array grows, shrinks and is read
const q = []; let sum = 0;
for (let i = 0; i < 3000; i++) { q.push(i, -i); if (i % 3) sum += q.shift() + q.pop() * 2; if (i % 7 === 0) q.unshift(i); }
print(q.length, sum, q[0], q[q.length - 1]);
const stack = [[]]; for (let i = 0; i < 500; i++) { const top = stack[stack.length - 1]; top.push(i); if (i % 5 === 0) stack.push([i]); else if (stack.length > 3) top.push(stack.pop()); }
print(JSON.stringify(stack).length);
const self = []; self.push(self, self.push(1), self.length); print(self.length, self[1] === self);
class Queue extends Array { push(...v) { log.push("own push"); return super.push(...v); } } log = []; const mine = new Queue(); mine.push(1); mine.push(2, 3); print(mine.shift(), mine.length, log);
P.pop = function () { return "replaced"; }; print([1].pop()); P.pop = pop; print([1].pop());
