function format(o) { return Error.prototype.toString.call(o); }
print(format({}), format({ message: 0 }), format({ name: "", message: "only" }),
      format({ name: "N", message: "" }), format({ name: null, message: false }), format({ name: "" }) === "");
let log = "";
const o = {
  get name() { log += "n"; return { toString() { log += "s"; return "Ω"; } }; },
  get message() { log += "m"; return "λ"; }
};
print(format(o), log);
try { format(0); } catch (e) { print(e.toString()); }
try { format({ get name() { throw 45; }, get message() { throw 46; } }); } catch (x) { print(x); }
