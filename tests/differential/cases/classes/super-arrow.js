class Base { constructor(n) { this.x = n; this.target = new.target; } }
class Derived extends Base {
    constructor() {
        let read = () => this.x;
        let init = x => super(x);
        try { read(); } catch (e) { print(e.name); }
        let self = init(5);
        print(self === this, read());
    }
}
let instance = new Derived();
print(instance.x, instance.target === Derived);
