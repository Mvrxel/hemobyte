let rejectOuter;
const inner = {
  get then() {
    print("get inner");
    // The outer pair must be locked before this getter re-enters it.
    rejectOuter("reentrant rejection");
    return function (resolve) {
      print("call inner " + (this === inner));
      resolve(42);
    };
  }
};
const outer = {
  get then() {
    print("get outer");
    return function (resolve, reject) {
      print("call outer " + (this === outer));
      rejectOuter = reject;
      resolve(inner);
      throw "late throw";
    };
  }
};
Promise.resolve(outer).then(value => print("fulfilled " + value));
print("script end");
Promise.resolve().then(() => print("peer")).then(() => print("peer child"));
