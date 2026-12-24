function flags(o, key) {
    var d = Object.getOwnPropertyDescriptor(o, key);
    print(key, d.writable, d.enumerable, d.configurable);
}
flags(Number, "EPSILON");
flags(Number, "parseFloat");
flags(Number.prototype, "toFixed");
flags(Boolean.prototype, "valueOf");
print(Number.length, Boolean.length, parseInt.length, parseFloat.length);
print(Number.prototype.toLocaleString.length, Boolean.prototype.toString.length);
var saved = parseInt;
parseInt = 0;
Number.parseFloat = 0;
print(saved === Number.parseInt, Number.parseInt("ff", 16), parseFloat("3px"));
