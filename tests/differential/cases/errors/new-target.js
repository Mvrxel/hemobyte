function Target() {}
const proto = { name: "Custom" };
Target.prototype = proto;
const e = Reflect.construct(TypeError, ["abc"], Target);
print(Object.getPrototypeOf(e) === proto, Error.isError(e), e instanceof TypeError, Error.prototype.toString.call(e));
Target.prototype = 0;
print(Object.getPrototypeOf(Reflect.construct(TypeError, [], Target)) === TypeError.prototype);
