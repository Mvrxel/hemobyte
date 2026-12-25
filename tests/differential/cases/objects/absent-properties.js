// Reads of properties that are not there, run often enough to remember that, then the property appears somewhere.
const out = [], Fresh = () => { class A {} class B extends A {} return [A, B]; };
const reader = () => eval('(o => o.late)');
function check(name, make, change, undo) {
    const read = reader(), o = make();
    for (let i = 0; i < 3; i++) if (read(o) !== undefined) out.push(name + ' too early');
    change(o);
    out.push(name + ' ' + read(o) + ' ' + read(make()));
    if (undo) { undo(o); out.push(read(o) + ' ' + read(make())); }
}
const [A, B] = Fresh();
check('own', () => new B, o => { o.late = 'own'; }, o => delete o.late);
check('prototype', () => new B, () => { B.prototype.late = 'proto'; }, () => delete B.prototype.late);
check('two up', () => new B, () => { A.prototype.late = 'two up'; }, () => delete A.prototype.late);
check('Object.prototype', () => new B, () => { Object.prototype.late = 'root'; }, () => delete Object.prototype.late);
check('getter', () => new B, () => Object.defineProperty(A.prototype, 'late', { get() { return this instanceof B; }, configurable: true }), () => delete A.prototype.late);
check('new prototype', () => new B, () => Object.setPrototypeOf(A.prototype, { late: 'moved' }), () => Object.setPrototypeOf(A.prototype, Object.prototype));
check('proxy', () => new B, () => Object.setPrototypeOf(A.prototype, new Proxy({}, { get: (t, k) => 'trap ' + k })), () => Object.setPrototypeOf(A.prototype, Object.prototype));
check('array', () => [1, 2], o => { o.late = 'on array'; }, () => { Array.prototype.late = 'arrays'; });
delete Array.prototype.late;
check('function', () => () => 1, f => { f.late = 'on function'; }, () => { Function.prototype.late = 'functions'; });
delete Function.prototype.late;
check('error', () => new Error('x'), () => { Error.prototype.late = 'errors'; }, () => delete Error.prototype.late);
check('null prototype', () => Object.create(null), o => { o.late = 'bare'; });
check('map', () => new Map, () => { Map.prototype.late = 'maps'; }, () => delete Map.prototype.late);

// Names that functions get only when something asks for them.
const proto = f => f.prototype, named = f => f.name, long = f => f.length;
const arrows = [() => 1, x => 2, { m(a, b) {} }.m, function () {}.bind(null), async () => 1];
for (let i = 0; i < 3; i++) for (const f of arrows) out.push(typeof proto(f), named(f), long(f));
for (const f of [function late1(a) {}, class late2 { constructor(a, b) {} }, function* late3() {}, ...arrows]) out.push(typeof proto(f), named(f), long(f));

// Optional chaining, length and calls through what is not there.
const deep = o => o.extra?.deep ?? 'none', size = o => o.length, call = o => o.run();
for (const o of [{ a: 1 }, { b: 1 }, { a: 1 }, { extra: { deep: 5 } }, { extra: {} }, { a: 1, extra: { deep: 0 } }]) out.push(deep(o), deep(o), size(o), size(o));
for (const o of [{}, { length: 4 }, [], 'abc', {}, new Uint8Array(3), [1], {}]) out.push(size(o), size(o));
for (let i = 0; i < 3; i++) try { call({ a: 1 }); } catch (e) { out.push(e.constructor.name); }
out.push(call({ a: 1, run() { return 'ran'; } }));

// The name a read missed is stored through the same kind of object, and typed arrays hide numeric names.
const nan = o => o.NaN, bytes = new Uint8Array(2);
Object.prototype.NaN = 'inherited'; out.push(nan(bytes), nan({}), nan(bytes)); delete Object.prototype.NaN; out.push(nan({}), nan(bytes));
function Lazy() {} Lazy.prototype.get = function () { return this.cache ?? (this.cache = [1]); };
for (let i = 0; i < 4; i++) { const l = new Lazy; out.push(l.get() === l.get(), l.cache.length); }

// Iterators without return, and one that gains it.
class It { constructor() { this.n = 0; } next() { return { value: this.n++, done: false }; } [Symbol.iterator]() { return this; } }
const first = it => { for (const x of it) return x; };
for (let i = 0; i < 3; i++) out.push(first(new It));
It.prototype.return = function () { out.push('returned'); return {}; };
out.push(first(new It));
print(out.join('|'));
