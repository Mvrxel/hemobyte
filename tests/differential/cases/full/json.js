var row = JSON.parse(' \t{"team":"east","__proto__":{"id":7},"4":4,"1":1,"\\u0074eam":"west","paid":true,"items":[null,{},[]]}\r\n');
print(JSON.parse.length, JSON.stringify.length, JSON.stringify(["write", "invoices", row]), row.id === undefined);
print(JSON.stringify(JSON.parse('"\\u0000\\b\\t\\n\\f\\r\\/\\\\\\\"é\\ud800A\\udc00\\ud83d\\ude00"')));
print(JSON.stringify(JSON.parse('"\ud800x\udfff"')), JSON.stringify("\u001f\u007f\u2028\u2029"));
var nums = JSON.parse('[-0,-1e-9999,1e9999,5e-324,1e-7,1e21,9007199254740993]');
print(1 / nums[0], 1 / nums[1], nums[2], JSON.stringify(nums));
var shared = { omitted: undefined, f: function () {}, z: -0 };
print(JSON.stringify([shared, shared, , undefined, NaN]), JSON.stringify(undefined) === undefined);
shared.cycle = [shared];
try { print(JSON.stringify(shared)); } catch (e) { print(e.name); }
var bad = ["", "\ufeff0", "\u00a00", "0\0", "true false", "00", "+1", "-", "0x1", "1.", "1e-", "NaN", "/*x*/0", "[1,]", "[,1]", '{"a":1,}', '{"a" 1}', "{a:2}", '"\n"', '"\\x00"', '"\\uD80"'];
for (var i = 0; i < bad.length; i++) {
    try { print(i, JSON.parse(bad[i])); } catch (e) { if (e.name !== "SyntaxError") print(i, e.name); }
}
