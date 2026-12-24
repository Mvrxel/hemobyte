const original = Promise.resolve;
let release;
const late = new Promise(resolve => { release = resolve; });
Promise.resolve = x => x;
const first = { then(yes, no) { no(1); no(3); } };
const second = { then(yes) { yes(4); yes(5); } };
Promise.allSettled([first, second, late]).then(items => {
  print(items.length, items[0].reason, items[1].value, items[2].value);
});
Promise.any([{ then(yes, no) { no("first"); no("late"); } }, late]).then(print);
Promise.resolve = original;
Promise.resolve().then(() => { print("release"); release(6); });
print("end");
