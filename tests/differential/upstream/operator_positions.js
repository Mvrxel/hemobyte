// An error in an operator is at the operator, and so is one from storing the result of `a += b` or `a++`.
globalThis.bad = { valueOf() { throw new Error("bad"); } };
globalThis.obj = { get x() { return 1; }, set x(v) { throw new Error("set"); }, y: 1 };
const at = source => { try { (0, eval)(source); } catch (e) { return e.stack.split("\n").find(l => l.includes("<eval")).match(/(\d+:\d+)\)?$/)[1]; } };
for (const op of ["+", "-", "*", "/", "%", "**", "<<", ">>", ">>>", "&", "|", "^"])
  print(op, at(`1 ${op} bad`), at(`(1 + 2)  ${op}  bad`), at(`1 ${op}\n bad`), at(`if (2 ${op} bad) ;`), at(`obj.y  ${op}= bad`));
for (const op of ["<", ">", "<=", ">=", "==", "!="]) print(op, at(`1 ${op} bad`), at(`if (2 ${op} bad) ;`), at(`while (!(bad ${op} 2)) ;`));
print(at("1 + 2 + bad + 3"), at("1 + bad * 2"), at("1 * bad + 2"), at("1 in 2"), at("1 instanceof 2"));
print(at("bad++"), at("--bad"), at("obj.x += 1"), at("obj.x++"), at("--obj.x"), at("obj.x = 1"), at("obj.x &&= 1"));
print(at("const c = 1;  c  += 1"), at("const c = 1;  c++"), at("(function () { const l = 1;\n  l  -= 1; })()"));
