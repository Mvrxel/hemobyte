const proto = Iterator.prototype;
const it = [1].values();
print(proto.constructor === Iterator, it.constructor === Iterator);
print(proto[Symbol.toStringTag], it[Symbol.toStringTag]);
print(it instanceof Iterator, it[Symbol.iterator]() === it);
it.constructor = 12;
print(it.constructor, proto.constructor === Iterator);
try { proto.constructor = 12; } catch (e) { print(e.name, e.message); }
try { proto[Symbol.toStringTag] = "other"; } catch (e) { print(e.name, e.message); }
try { Iterator(); } catch (e) { print(e.name, e.message); }
try { new Iterator(); } catch (e) { print(e.name, e.message); }
print(it[Symbol.dispose]());
it.return = function () { return this === it ? 42 : 0; };
print(it[Symbol.dispose]());

let calls = 0;
const source = {
    values: [].values, 0: "outer",
    get length() {
        if (calls++) return 0;
        print("nested", nested.next().done);
        return 1;
    }
};
const nested = source.values();
print(nested.next().value, nested.next().done, calls);
