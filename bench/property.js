// Named property reads and writes, and method calls that find the method on a prototype.
function Body(x, v) {
    this.x = x;
    this.v = v;
    this.bounces = 0;
}
Body.prototype.step = function (limit) {
    this.x += this.v;
    if (this.x < 0 || this.x > limit) {
        this.v = -this.v;
        this.bounces++;
    }
};
function run(n) {
    var a = new Body(10, 3), b = new Body(500, -7), i;
    for (i = 0; i < n; i++) {
        a.step(1000);
        b.step(1000);
        a.x ^= b.bounces & 1;
    }
    print(a.x + " " + a.v + " " + a.bounces);
    print(b.x + " " + b.v + " " + b.bounces);
}
run(500000);
