// String methods hand over to a symbol method on their argument. Needs: String.prototype.*, RegExp.prototype[Symbol.*].
function is(name, got, want) { got = String(got); print(got === want ? "ok " + name + ": " + got : "SPEC " + name + ": got " + got + ", want " + want); }
function err(f) { try { return "no error " + String(f()); } catch (e) { return e.name; } }
// One hook each: an object that also has Symbol.match counts as a RegExp.
const hooks = {};
for (const k of ["match", "matchAll", "replace", "search", "split"]) hooks[k] = { [Symbol[k]](...a) { return k + ":" + a.map(String).join("|") + ":" + (this === hooks[k]); } };
is("match", "abc".match(hooks.match), "match:abc:true");
is("matchAll", "abc".matchAll(hooks.matchAll), "matchAll:abc:true");
is("replace", "abc".replace(hooks.replace, "r"), "replace:abc|r:true");
is("replaceAll uses replace", "abc".replaceAll(hooks.replace, "r"), "replace:abc|r:true");
is("search", "abc".search(hooks.search), "search:abc:true");
is("split", ["abc".split(hooks.split), "abc".split(hooks.split, 2)].join(), "split:abc|undefined:true,split:abc|2:true");
is("a RegExp by Symbol.match needs flags", ["matchAll", "replaceAll"].map(k => [undefined, "", "g"].map(flags => err(() => "a"[k]({ [Symbol.match]: true, [Symbol.matchAll]: () => 1, [Symbol.replace]: () => 1, flags })))), "TypeError,TypeError,no error 1,TypeError,TypeError,no error 1");
is("the receiver is passed unconverted", String.prototype.search.call({ toString() { throw new RangeError(); } }, { [Symbol.search]: v => typeof v }), "object");
is("undefined and null fall back", [{ [Symbol.split]: undefined, toString: () => "b" }, { [Symbol.split]: null, toString: () => "b" }].map(h => "abc".split(h).join("-")), "a-c,a-c");
is("not callable", err(() => "abc".split({ [Symbol.split]: 1 })), "TypeError");
is("null receiver", ["match", "matchAll", "replace", "search", "split"].map(k => err(() => String.prototype[k].call(null, hooks[k]))), "TypeError,TypeError,TypeError,TypeError,TypeError");
is("RegExp methods", ["match", "matchAll", "replace", "search", "split"].map(k => { const f = RegExp.prototype[Symbol[k]]; return f.name + "/" + f.length; }), "[Symbol.match]/1,[Symbol.matchAll]/1,[Symbol.replace]/2,[Symbol.search]/1,[Symbol.split]/2");
const plain = /b/; plain[Symbol.match] = false;
is("match also decides what counts as a RegExp", [err(() => "a/b/".includes(/b/)), "a/b/".includes(plain), err(() => "x".startsWith({ [Symbol.match]: true })), RegExp(plain) === plain, RegExp(/b/).source], "TypeError,true,TypeError,false,b");
is("matchAll and replaceAll want the g flag", [err(() => "a".matchAll(/a/)), err(() => "a".replaceAll(/a/, "b")), [..."aba".matchAll(/a/g)].length, "aba".replaceAll(/a/g, "c")], "TypeError,TypeError,2,cbc");
