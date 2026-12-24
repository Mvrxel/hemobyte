function show(r) { print(r.done, r.value); }
let trace = "";
function* outer(a, b = (trace += "p", 5), ...more) {
    trace += "b";
    const c = this.x + a + b + (yield arguments.length);
    yield;
    return c + (yield more.join(":"));
}
const start = outer.bind({x: 42}, 3);
let it = start(undefined, 8, 9);
print(trace, outer.length, start.length);
show(it.next("ignored"));
print(trace);
show(it.next(13));
show(it.next());
show(it.next(100));
show(it.next(1));
show(it.return(2));
try { it.throw(3); } catch (e) { print(e); }
it = start();
show(it.return(4));
show(it.next());
it = start();
try { it.throw(5); } catch (e) { print(e); }
show(it.next());
print(trace);
function fail() { throw 17; }
function* defaults(x = fail()) { yield x; }
try { defaults(); } catch (e) { print("default", e); }
const f = function* named(x) {
    yield named === arguments.callee;
    let mutate = y => x += y;
    yield mutate;
    yield arguments[0];
    arguments[0] = 37;
    return x;
};
let a = f(10), b = f(20);
show(a.next()); show(b.next());
print(a.next().value(2), b.next().value(5));
show(b.next()); show(a.next());
show(a.next()); show(b.next());
function* lines() { yield
    10; yield (yield "x") + (yield "y"); }
it = lines();
show(it.next()); show(it.next()); show(it.next(8)); show(it.next(5)); show(it.next());
