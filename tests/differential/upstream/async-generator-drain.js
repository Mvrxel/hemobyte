// ECMA-262 AsyncGeneratorDrainQueue requires every queued request to settle.
// The pinned Bellard stops early in both cases. NG and hemobyte keep draining.
async function* one() { yield 1; }
function watch(label, request) {
  request.then(r => print(label, r.value, r.done), e => print(label, "throw", e));
}
const active = one();
watch("yield", active.next());
watch("finish", active.next());
watch("closed", active.next());
watch("after close", active.throw(2));
const unopened = one();
watch("return", unopened.return(Promise.resolve(3)));
watch("after return", unopened.next());
watch("last", unopened.throw(4));
