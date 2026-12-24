Promise.resolve({
  get then() {
    print("getter");
    throw "lookup failed";
  }
}).catch(reason => print(reason));
Promise.resolve({
  then() {
    print("method");
    throw "call failed";
  }
}).catch(reason => print(reason));
const cycle = Promise.resolve().then(() => cycle);
cycle.catch(error => print("cycle " + error.name));
print("script end");
