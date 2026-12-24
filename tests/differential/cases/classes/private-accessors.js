class A {
    #n = 2;
    set #x(v) { print("set", v); this.#n = v; }
    get #x() { print("get"); return this.#n; }
    get #read() { return this.#n; }
    set #write(v) { this.#n = v; }
    static get #y() { return this.y; }
    static set #y(v) { this.y = v; }
    static step(o) { return o.#x += 3; }
    static { this.#y = 5; print(++this.#y, this.y); }
    run() {
        print(#x in this, #read in this, #write in this, this.#x++, this.#read);
        print(this.#write = 8, this.#read);
        try { this.#read = 3; } catch (e) { print(e.name); }
        try { print(this.#write); } catch (e) { print(e.name); }
    }
}
let a = new A();
print(A.step(a));
a.run();
try { A.step(Object.create(a)); } catch (e) { print(e.name); }
