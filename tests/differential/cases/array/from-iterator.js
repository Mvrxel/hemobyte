let log = "";
const input = {
  [Symbol.iterator]() {
    log += "open ";
    let i = 0;
    return {
      next() { log += "next "; return i < 2 ? { value: ++i } : { done: true }; },
      return() { log += "close "; throw "close failed"; }
    };
  }
};
function Result() { log += "new" + arguments.length + " "; }
const r = Array.from.call(Result, input, (v, i) => { log += "map" + i + " "; return v * 2; });
print(log + r.length + ":" + r[0] + "," + r[1]);
log = "";
try { Array.from(input, () => { throw "mapper"; }); } catch (e) { print(log + e); }
log = "";
function Fixed() { Object.defineProperty(this, 0, { value: 1 }); }
try { Array.from.call(Fixed, input); } catch (e) { print(log + e.name); }
