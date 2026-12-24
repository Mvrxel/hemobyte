class Base {
    static get seed() { return 4; }
    add(n) { return this.offset + n; }
}
class Box extends Base {
    offset = 10;
    #n = 3;
    async #step(n, extra = 1) {
        this.#n += await n;
        return super.add(this.#n + extra);
    }
    static async #run(o) {
        await 0;
        return o.#step(super.seed);
    }
    static start(o) { return this.#run(o); }
    static read(o) { return o.#step; }
    static replace(o) { o.#step = null; }
}
class Child extends Box {}
const b = new Child(), step = Box.read(b);
print(step.name, step.length, Object.prototype.toString.call(step));
const p = Box.start(b);
print(p instanceof Promise);
p.then(n => print("done", n));
Box.start({}).catch(e => print("brand", e.name));
try { Child.start(b); } catch (e) { print("static", e.name); }
try { new step(); } catch (e) { print("new", e.name); }
Object.defineProperty(step, "name", {value: "changed"});
try { Box.replace(b); } catch (e) { print(e.name, e.message); }
