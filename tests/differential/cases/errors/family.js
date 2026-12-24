function flags(o, k) {
  const d = Object.getOwnPropertyDescriptor(o, k);
  if (!d) return "absent";
  return (d.writable ? "w" : "-") + (d.enumerable ? "e" : "-") + (d.configurable ? "c" : "-");
}
const types = [Error, TypeError, RangeError, ReferenceError, SyntaxError, EvalError, URIError, InternalError];
for (let i = 0; i < types.length; i++) {
  const C = types[i], p = C.prototype, a = C(), b = new C(0, { cause: undefined });
  print(C.name, C.length, p.constructor === C, Object.getPrototypeOf(C) === (i ? Error : Function.prototype),
        Object.getPrototypeOf(p) === (i ? Error.prototype : Object.prototype), a instanceof C, b instanceof Error);
  print(a.toString(), b.toString(), typeof b.message, C.isError(b), Error.isError(p), flags(p, "name"),
        flags(p, "message"), flags(a, "message"), flags(a, "cause"), flags(b, "message"), flags(b, "cause"));
}
print(Error.isError(), Error.isError(1), Error.isError(Object.create(Error.prototype)));
