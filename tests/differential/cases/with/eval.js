function probe(o) {
  with (o) {
    eval('var x = 2, read = () => x');
    with ({x: 4}) print(eval('x++'), x);
    { let x = 8; print(eval('x++'), x); }
  }
  print(x, o.x, read());
  o[Symbol.unscopables] = {x: true};
  print(read());
}
probe({x: 1});
probe({});
print(eval('1; with ({}) {}'), eval('with ({x: 3}) {x}'));
