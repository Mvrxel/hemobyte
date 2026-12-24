// Index limits: 2^31 and 2^32 - 1. Needs: arrays, Object.keys, array methods on array-likes.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
const a = [];
a[2147483647] = "i31";
is("2^31 - 1", [a.length, Object.keys(a)], "2147483648,2147483647");
a[2147483648] = "i31+1"; a[4294967294] = "last";
is("2^32 - 2 is the last index", [a.length, Object.keys(a)], "4294967295,2147483647,2147483648,4294967294");
a[4294967295] = "name"; a["4294967296"] = "name2"; a[-1] = "neg"; a[1.5] = "frac";
is("beyond is a plain name", [a.length, Object.keys(a).slice(3)], "4294967295,4294967295,4294967296,-1,1.5");
is("read back", [a[2147483647], a[2147483648], a[4294967294], a[4294967295], a["2147483648"], a[2147483649]], "i31,i31+1,last,name,i31+1,");
is("push at the limit", [err(() => a.push("over")), a.length, a[4294967295]], "RangeError,4294967295,over");
a.length = 2147483648;
is("shrink across 2^31", [a.length, Object.keys(a)], "2147483648,2147483647,4294967295,4294967296,-1,1.5");
a.length = 0;
is("shrink to zero", [a.length, Object.keys(a)], "0,4294967295,4294967296,-1,1.5");
a.push("fresh"); a.push("start");
is("reused after shrinking", [a.length, a[0], a[1]], "2,fresh,start");

const far = [1, 2, 3];
far[50000000] = 4;
is("one far write", [far.length, Object.keys(far), far[49999999], 3 in far], "50000001,0,1,2,50000000,,false");
far[3] = "near";
is("near write after a far one", Object.keys(far), "0,1,2,3,50000000");
is("pop on a long hole", [(far.length = 50000000, far.pop()), far.length], ",49999999");
const back = [];
for (let i = 300; i >= 0; i--) back[i] = i;
is("filled backwards", [back.length, Object.keys(back).length, Object.keys(back)[299], back[0], back.indexOf(300)], "301,301,299,0,300");

const o = {};
o[2147483648] = 1; o[4294967295] = 1; o[4294967294] = 1; o[3] = 1;
is("plain object", [Object.keys(o), "length" in o], "3,2147483648,4294967294,4294967295,false");
const like = { length: 9007199254740991 };
is("array-like at 2^53 - 1", [err(() => Array.prototype.push.call(like, 1)), like.length], "TypeError,9007199254740991");
like.length = 9007199254740990;
is("array-like below it", [Array.prototype.push.call(like, "z"), like["9007199254740990"]], "9007199254740991,z");
is("array-like pop", [Array.prototype.pop.call(like), like.length, Object.keys(like)], "z,9007199254740990,length");
is("array-like slice near the end", Array.prototype.slice.call({ length: 9007199254740991, 9007199254740989: "y" }, -2)[0], "y");
