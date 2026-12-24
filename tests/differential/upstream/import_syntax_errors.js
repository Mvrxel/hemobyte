// import() of a module that does not parse rejects with an error that has its own properties for the place, like eval's.
// Engines may name a module by its full path, so only the last part of a file name is printed.
const base = s => String(s).split("/").pop();
const show = (name, e) => {
  const place = e.lineNumber + ":" + e.columnNumber;
  print(name, e.name, Reflect.ownKeys(e).join(), base(e.fileName), place, e.stack === "    at " + e.fileName + ":" + place + "\n", Object.keys(e).length);
};
(async () => {
  for (const name of ["./import_syntax_errors.fixture", "../cases/modules/early-duplicate-import.mjs", "../cases/modules/early-missing.mjs", "../cases/modules/early-ambiguous.mjs"])
    await import(name).catch(e => show(base(name), e));
  await import("./import_syntax_errors.fixture", { with: { type: "json" } }).catch(e => show("json", e));
  // A module that failed to parse is read again.
  const again = () => import("./import_syntax_errors.fixture").catch(e => e);
  const [a, b] = [await again(), await again()];
  print(a !== b, a.message === b.message, typeof a.fileName);
})();
