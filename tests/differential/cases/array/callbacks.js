const a = [1, , 3, , 5];
let log = "";
const b = a.map(function (v, i, o) {
  log += i + ":" + (o === a) + ";";
  if (!i) { o.push(6); o[1] = 2; delete o[2]; }
  return v * this.scale;
}, { scale: 3 });
print(log + " " + b.length + " " + b.join("/") + " " + (2 in b));
print(a.filter((v, i, o) => { delete o[i]; return i % 2 === 0; }).join(","));
print(a.length + " " + (0 in a));
const h = [, 2, , 4, ,];
log = "";
h.forEach((v, i) => log += i);
print(log + " " + h.findIndex(v => v === undefined) + " " + h.findLastIndex(v => v === undefined));
print(h.find(v => v > 1) + " " + h.findLast(v => v > 1));
print(h.reduce((x, y, i) => x - y * i) + " " + h.reduceRight((x, y, i) => x - y * i));
print(h.reduce((x, y) => x === undefined ? y : x + y, undefined));
try { Array(3).reduce(() => 0); } catch (e) { print(e.name); }
const stop = {};
log = "";
function test(v, i) { log += i; if (i === 3) throw stop; return v === 2; }
print(h.some(test) + " " + h.every((v, i) => !test(v, i)) + " " + log);
try { h.map(test); } catch (e) { print((e === stop) + " " + log); }
