// Messages a script prints are ordinary stdout. Uncaught ones are only noted.
for (const f of [() => missing, () => Number(1n) + 1n, () => null.x, () => (void 0)(), () => new Array(-1), () => { const c = 1; c = 2; }, () => ({}).x.y, () => JSON.parse("{")])
  try { f(); } catch (e) { print(e.name + ": " + e.message); }
