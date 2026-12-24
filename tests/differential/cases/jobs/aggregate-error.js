const values = [1, 2];
const direct = new AggregateError(values, "group", { cause: 3 });
values[0] = 99;
print(direct.name, direct.message, direct.cause, direct.errors[0], direct.errors.length);
print(typeof direct.stack);
print(AggregateError("ab").errors[1]);
let reject;
const late = new Promise((yes, no) => { reject = no; });
const original = AggregateError;
AggregateError = function () { throw "unexpected public constructor"; };
Promise.any([late, Promise.reject("early")]).catch(error => {
  print(error.name, error.message === "", error.constructor === original);
  print(error.errors.length, error.errors[0], error.errors[1]);
});
Promise.any([]).catch(error => print("empty", error.name, error.errors.length));
Promise.resolve().then(() => reject("late"));
print("end");
