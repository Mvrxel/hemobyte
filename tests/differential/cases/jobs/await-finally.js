function fail() { throw "default"; }
async function early(value = fail()) { return value; }
async function run(mode) {
  try {
    if (mode === 0) return await Promise.reject("recover");
    if (mode === 1) return Promise.reject("forward");
    throw "original";
  } catch (error) {
    print("catch", mode, error);
    if (mode === 0) return 7;
    throw error;
  } finally {
    await 0;
    print("finally", mode);
    if (mode === 3) await Promise.reject("override");
  }
}
early().catch(print);
for (let i = 0; i < 4; i++) {
  run(i).then(value => print("ok", i, value), error => print("error", i, error));
}
print("end");
