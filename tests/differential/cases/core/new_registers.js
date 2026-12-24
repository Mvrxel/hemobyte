// A constructor call must leave the caller's registers alive for the next collection. Needs: new, objects, loops.
function P(v) { this.v = v; }
function keep(n) {
  const a = { v: 1 }, b = new P(2), c = [3, b], d = "s" + n;
  let last; for (let i = 0; i < n; i++) last = { i, next: { i } };
  return a.v + "," + (b instanceof P) + "," + (b && b.v) + "," + (c && c[0]) + "," + d + "," + last.next.i;
}
print(keep(10)); print(keep(300000));
