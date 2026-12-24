// NG also closes after a failed step. Both close on a rejected sync value or a binding error.
async function check(source) {
  try { for await (const x of source) { print("unexpected"); break; } }
  catch (e) { print(e instanceof TypeError ? e.name : e); }
}
function iterator(next, sync) {
  return {
    [sync ? Symbol.iterator : Symbol.asyncIterator]() { return this; },
    next,
    return() { print("close"); return {}; }
  };
}
(async () => {
  await check({ [Symbol.asyncIterator]: 3, [Symbol.iterator]() { throw "wrong fallback"; } });
  await check(iterator(() => Promise.reject("next")));
  await check(iterator(() => 1));
  await check(iterator(() => ({ get done() { throw "done"; } })));
  await check(iterator(() => ({ get value() { throw "value"; } })));
  await check(iterator(() => { throw "sync"; }, true));
  await check(iterator(() => ({ value: Promise.reject("rejected value") }), true));
  try { for await (const [x] of iterator(() => ({value: null}))) {} }
  catch (e) { print("binding", e.name); }
})();
