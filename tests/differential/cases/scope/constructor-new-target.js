function capture() { return () => new.target; }
let plain = capture();
let constructed = new capture();
print(plain() === undefined, constructed() === capture);
