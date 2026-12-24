const b = new String("a😀");
print(typeof b, b.valueOf(), b.length, b[2].charCodeAt(0), b[3], Object.keys(b).join(","));
print(String.prototype.valueOf() === "", String.length, String.prototype.split.length, String.prototype.trim.length);
for (const pair of [[b, "length"], [b, "0"], [String.prototype, "length"]]) {
    const d = Object.getOwnPropertyDescriptor(pair[0], pair[1]);
    print(d.value, d.writable, d.enumerable, d.configurable);
}
print(String.prototype.slice.call(1234, 1, 3));
try { String.prototype.valueOf.call({}); } catch (e) { print(e.name, e.message); }
try { String.fromCodePoint(0.5); } catch (e) { print(e.name, e.message); }
try { "".repeat(Infinity); } catch (e) { print(e.name, e.message); }
