// Holes are absent, not undefined. Needs: array methods, spread, accessors on prototypes.
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + f(); } catch (e) { return e.name; } }
function show(a) { let s = a.length + "["; for (let i = 0; i < a.length; i++) s += (i ? " " : "") + (i in a ? (Object.hasOwn(a, i) ? "" : "^") + a[i] : "_"); return s + "]"; }
is("literal", [show([, 1, , 2, ,]), show([,]), show([undefined])], "5[_ 1 _ 2 _],1[_],1[undefined]");
is("constructor", [show(new Array(3)), show(Array(1, 2)), show(Array.from({ length: 2 }))], "3[_ _ _],2[1 2],2[undefined undefined]");
const a = [1, 2, 3, 4];
delete a[1]; is("delete middle", show(a), "4[1 _ 3 4]");
is("delete last of a dense array, then push", (x => { delete x[2]; const cut = show(x); x.push(4); return cut + " " + show(x); })([1, 2, 3]), "3[1 2 _] 4[1 2 _ 4]");
delete a[3]; is("delete last keeps length", show(a), "4[1 _ 3 _]");
a.push(5); is("push goes after length", show(a), "5[1 _ 3 _ 5]");
a[1] = undefined; is("fill one hole", show(a), "5[1 undefined 3 _ 5]");
const e = [1]; delete e[0]; e[0] = 9; is("emptied and refilled", show(e), "1[9]");
const gap = [1]; gap[4] = 5; gap[2] = 3; is("write past the end", show(gap), "5[1 _ 3 _ 5]");
const len = [1, 2]; len.length = 4; len.push(5); is("grown length then push", show(len), "5[1 2 _ _ 5]");
const len2 = [1, 2]; len2.length = 4; len2[2] = 3; is("grown length then write", show(len2), "4[1 2 3 _]");

const h = [3, , 1, undefined, ,];
let visits = "";
h.forEach((v, i) => visits += i);
is("forEach skips", visits, "023");
visits = ""; h.find((v, i) => { visits += i; }); is("find visits", visits, "01234");
visits = ""; for (const v of h) visits += v + ";"; is("for-of visits", visits, "3;undefined;1;undefined;undefined;");
is("map keeps", show(h.map(x => x)), "5[3 _ 1 undefined _]");
is("filter drops", show(h.filter(() => true)), "3[3 1 undefined]");
is("concat and slice keep", [show([0].concat(h)), show(h.slice(1, 5))], "6[0 3 _ 1 undefined _],4[_ 1 undefined _]");
is("spread fills", show([...h]), "5[3 undefined 1 undefined undefined]");
is("search", [[,].indexOf(undefined), [,].includes(undefined), [,].findIndex(x => x === undefined)], "-1,true,0");
is("join and JSON", [h.join("-"), JSON.stringify(h)], "3--1--,[3,null,1,null,null]");
is("sort order: values, undefined, holes", show([3, , undefined, 1, , 2].sort()), "6[1 2 3 undefined _ _]");
is("reverse", show([1, , 3, 4].reverse()), "4[4 3 _ 1]");
is("shift and unshift", [show((x => (x.shift(), x))([1, , 3])), show((x => (x.unshift(0), x))([1, , 3]))], "2[_ 3],4[0 1 _ 3]");
is("splice", [show((x => (x.splice(1, 1), x))([1, 2, , 4])), show([1, , 3, 4].splice(0, 3))], "3[1 _ 4],3[1 _ 3]");
is("copyWithin and fill", [show([1, , 3, 4].copyWithin(2, 0)), show([, ,].fill(7))], "4[1 _ 1 _],2[7 7]");
is("flat", show([1, , [2, , 3]].flat()), "3[1 2 3]");
is("reduce of holes only", [err(() => [, ,].reduce((x, y) => x)), [, 5, ,].reduce(() => "called")], "TypeError,5");
is("toSorted fills", show([2, , 1].toSorted()), "3[1 2 undefined]");

Array.prototype[1] = "P";
const seen = [0, , 2];
is("hole reads the prototype", [show(seen), seen.indexOf("P"), seen.join(), [...seen]], "3[0 ^P 2],1,0,P,2,0,P,2");
is("slice copies the inherited value as own", show(seen.slice()), "3[0 P 2]");
is("pop reads it", [(x => { x.length = 2; return x.pop(); })([0]), show([0])], "P,1[0]");
is("sort", show([2, , 1].sort()), "3[1 2 P]");
delete Array.prototype[1];
is("prototype restored", show(seen), "3[0 _ 2]");
