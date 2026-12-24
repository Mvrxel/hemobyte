function check() {
  var x = 10, o = {x: 2}, log = [];
  function change() { delete o.x; return 3; }
  with (o) {
    log.push(x += change(), x++, ++x, x ||= 9);
    var x = change();
    ({x} = {get x() { return change() + 1; }});
    [x = change()] = [];
    for (var x of [4, 5]) log.push(x);
    log.push(delete x, x, delete x, typeof missing, delete missing);
    x = (o.x = 42, 99);
  }
  print(log.join(), x, o.x);
}
check();
