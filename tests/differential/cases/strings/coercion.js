function text(label, value) { return { toString() { print(label); return value; } }; }
const receiver = text("receiver", "a:b:c");
const position = { valueOf() { print("number"); return 0; } };
print(String.prototype.includes.call(receiver, text("needle", "b"), position));
print(String.prototype.split.call(receiver, text("separator", ":"), position).length);
print("abc".replace("z", text("replacement", "x")));
print("abc".padEnd(2, text("unexpected", "!")));
print(String.raw({ raw: [text("first", "a"), text("second", "b")] }, text("between", "!")));
