function make(o) {
  let x = 40;
  try {
    with (o) {
      { let x = 1; print(x, (() => x)()); }
      throw () => [++x, arguments[0] === o];
    }
  } catch (read) { return read; }
}
const o = {x: 1, arguments: []}, read = make(o);
print(read().join(), o.x);
o[Symbol.unscopables] = {x: 1, arguments: 1};
print(read().join(), o.x);
delete o[Symbol.unscopables];
print(read().join(), o.x);
