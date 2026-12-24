// QuickJS's apply limit includes the position, input and optional groups.
let groups;
const result = {
    0: "a", 99: "last", length: 65532, index: 0,
    get 100() { return { toString() { print("converted"); return "unused"; } }; },
    get groups() { print("groups"); return groups; }
};
const rx = { replace: RegExp.prototype[Symbol.replace], flags: "", exec() { return result; } };
function run() {
    try { print(rx.replace("abc", () => "x")); } catch (e) { print(e.name); }
}
run();
groups = {};
run();
result.length = 65531;
run();
groups = undefined;
result.length = 65533;
run();
print(rx.replace("abc", "$99"));
