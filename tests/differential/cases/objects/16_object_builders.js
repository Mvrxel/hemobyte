var log = "";
var pair = {
    get 0() { log += "k"; return { toString() { log += "s"; return "__proto__"; } }; },
    get 1() { log += "v"; return 7; }
};
var o = Object.fromEntries([pair, ["a", 2], ["a", 3]]);
print(log + " " + o.__proto__ + " " + o.a + " " + (Object.getPrototypeOf(o) === Object.prototype));
var xs = [4, , 2];
var groups = Object.groupBy(xs, function (x, i) {
    if (i === 0) xs[3] = 9;
    return i % 2 ? "odd" : "__proto__";
});
print((Object.getPrototypeOf(groups) === null) + " " + groups.__proto__ + " " + groups.odd);
print(Object.groupBy("x😀x", function (c) { return c.length; })[2][0]);
