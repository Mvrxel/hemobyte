// Cross-family checks that require Object, Function, Number and BigInt.
const tag = Object.getOwnPropertyDescriptor(Math, Symbol.toStringTag);
print(Object.prototype.toString.call(Math), tag.value, tag.writable, tag.enumerable, tag.configurable);
function descriptor(key) {
  const d = Object.getOwnPropertyDescriptor(Math, key);
  print(key, d.writable, d.enumerable, d.configurable);
}
descriptor("PI");
descriptor("imul");
try { Math.min(NaN, BigInt(1)); } catch (e) { print(e.name); }
try { Math.sumPrecise([Infinity, BigInt(1)]); } catch (e) { print(e.name); }
try { Math.sumPrecise([new Number(2)]); } catch (e) { print(e.name); }
