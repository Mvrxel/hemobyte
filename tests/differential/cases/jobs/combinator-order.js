let finish;
const slow = new Promise(resolve => { finish = resolve; });
const failed = Promise.reject("early");
const inputs = [slow, failed, { then(resolve) { resolve(12); } }, 7];
Promise.race(inputs).catch(reason => print("race", reason));
Promise.any(inputs).then(value => print("any", value));
Promise.allSettled(inputs).then(results => {
  for (let i = 0; i < results.length; i++) {
    const item = results[i];
    print(i, item.status, item.value, item.reason);
  }
});
Promise.race([]).then(() => print("unexpected winner"), () => print("unexpected loser"));
Promise.allSettled([]).then(results => print("empty", results.length));
Promise.resolve().then(() => { print("finish"); finish(4); });
print("end");
