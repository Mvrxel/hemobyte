const log = [];
const step = s => log.push(s);
const thenable = { then(resolve) { step("then called"); resolve("thenable"); } };
async function a() { step("a1"); await null; step("a2"); const v = await thenable; step("a3 " + v); return "a"; }
async function b() { step("b1"); try { await Promise.reject(new RangeError("r")); } catch (e) { step("b caught " + e.name); } finally { step("b finally"); } }
async function* gen() { try { yield 1; yield Promise.resolve(2); } finally { step("gen closed"); } }
a().then(v => step("a resolved " + v));
b();
(async () => { for await (const v of gen()) { step("gen " + v); if (v === 2) break; } })();
Promise.resolve().then(() => step("p1")).then(() => step("p2")).then(() => step("p3")).then(() => step("p4"));
Promise.all([1, Promise.resolve(2), thenable]).then(v => step("all " + v));
Promise.allSettled([Promise.reject(1), 2]).then(v => step("settled " + v.map(r => r.status)));
Promise.any([Promise.reject(1), Promise.reject(2)]).catch(e => step(e.name + " " + e.errors));
Promise.race([new Promise(() => {}), Promise.resolve("race")]).then(step);
const late = Promise.reject(new Error("handled later")); Promise.resolve().then(() => late.catch(() => step("late handled")));
new Promise((resolve, reject) => { resolve(1); reject(2); throw 3; }).then(v => step("first wins " + v));
step("sync end");
(async () => { for (let i = 0; i < 40; i++) await i; print(log.join("\n")); })();
