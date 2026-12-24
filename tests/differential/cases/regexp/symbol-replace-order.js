let log = "";
function note(s) { log += s + " "; }
let n = 0;
const rx = {
    replace: RegExp.prototype[Symbol.replace],
    get flags() { note("flags"); return "g"; },
    exec() {
        const i = ++n;
        note("exec" + i);
        if (i === 3) return null;
        return {
            get length() { note("length" + i); return 2; },
            get 0() { note("full" + i); return "x"; },
            get index() { note("index" + i); return 2 - i; },
            get 1() { note("capture" + i); return 42; },
            get groups() { note("groups" + i); return { get a() { note("named" + i); return i; } }; }
        };
    }
};
const replacement = { toString() { note("replacement"); return "$1:$<a>:$<a>"; } };
print(rx.replace("axy", replacement));
print(log);
