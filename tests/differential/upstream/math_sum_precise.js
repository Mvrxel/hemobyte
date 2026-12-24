// Pinned QuickJS returns +Infinity. The exact sum rounds to -Number.MAX_VALUE.
const xs = [-1.7976931348623157e308];
for (let i = 1; i < 126; i++) xs[i] = 1;
print(Math.sumPrecise(xs));
