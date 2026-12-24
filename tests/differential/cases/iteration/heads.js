var order = "", dst = [], i = 0, obj = {x: 1, y: 2};
for (var k = (order += "i") in (order += "s", obj)) order += k;
for (dst[i++] of "A💜B") order += i;
for (dst[i++] in obj) order += i;
for (obj.last of [1, 2]) order += obj.last;
for (const x in null) order += "null";
for (const x in undefined) order += "undefined";
print(order, k, dst.join(":"));
try { for (const x of null) print(x); } catch (e) { print(e.name); }
