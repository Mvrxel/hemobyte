print("é".localeCompare("e\u0301"), "\u212b".localeCompare("Å"), "ﬃ".localeCompare("ffi"));
print("a".localeCompare("z"), "a".localeCompare("abc"), "abc".localeCompare("a"), "\0a".localeCompare("\0c"));
print("😀".localeCompare("\ue000"), "\ud800".localeCompare("\udfff"), "undefined".localeCompare());
const receiver = { toString() { print("receiver"); return "A\u030a"; } };
const other = { toString() { print("other"); return "Å"; } };
const ignored = { toString() { throw "unexpected locale"; }, get sensitivity() { throw "unexpected option"; } };
print(String.prototype.localeCompare.call(receiver, other, ignored, ignored));
print(String.prototype.normalize.call(receiver, { toString() { print("form"); return "NFD"; } }).length);
try { String.prototype.normalize.call(null, other); } catch (e) { print(e.name, e.message); }
try { "x".normalize(Symbol()); } catch (e) { print(e.name, e.message); }
try { "x".localeCompare(Symbol()); } catch (e) { print(e.name, e.message); }
