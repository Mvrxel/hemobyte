const search = RegExp.prototype[Symbol.search];
const rx = { search, lastIndex: -0, exec(s) {
    print(s, 1 / this.lastIndex);
    this.lastIndex = 3;
    return { get index() { print(1 / rx.lastIndex); return "raw index"; } };
} };
print(rx.search(42), 1 / rx.lastIndex);
rx.exec = function () { this.lastIndex = 9; throw "failed"; };
try { rx.search("a"); } catch (e) { print(e, rx.lastIndex); }
const sticky = new RegExp("a", "y");
sticky.lastIndex = 1;
print(sticky[Symbol.search]("ba"), sticky.lastIndex);
