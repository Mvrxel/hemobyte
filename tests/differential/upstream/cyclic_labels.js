// quickjs-ng emits invalid bytecode and rejects the whole program with InternalError.
function neverCalled() { for (;;) { l: break l; l: break l; l: break l; } }
print("compiled");
