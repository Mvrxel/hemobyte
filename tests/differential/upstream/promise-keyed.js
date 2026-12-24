print(typeof Promise.allKeyed, typeof Promise.allSettledKeyed);
if (typeof Promise.allKeyed === "function") {
  const slow = Promise.withResolvers(), token = Symbol("token");
  const input = {
    first: slow.promise,
    get second() { delete this.later; this.added = 9; return 2; },
    later: 3,
    [token]: 4
  };
  Promise.allKeyed(input).then(result => {
    print(Object.getPrototypeOf(result) === null, Reflect.ownKeys(result).map(String).join(","));
    print(result.first, result.second, result[token]);
  });
  Promise.allSettledKeyed({ ok: 5, bad: Promise.reject(6) }).then(result => {
    print(result.ok.status, result.ok.value, result.bad.status, result.bad.reason);
  });
  Promise.allKeyed({ get x() { throw "getter"; } }).catch(e => print("caught", e));
  slow.resolve(1);
}
