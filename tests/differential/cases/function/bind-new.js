function Pair(a, b) { this.sum = a * 10 + b; this.target = new.target; }
let ignored = {};
let Bind = Pair.bind(ignored, 2);
let Twice = Bind.bind(ignored, 7);
let p = new Twice();
print(p.sum, p.target === Pair, ignored.sum, Twice.prototype);
print(p instanceof Pair, p instanceof Bind, p instanceof Twice);
function Replace() { return { replaced: true }; }
let BoundReplace = Replace.bind(null);
print(new BoundReplace().replaced);
