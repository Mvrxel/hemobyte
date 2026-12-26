# Differential testing

`tools/differential.py` runs the same JavaScript file in `build/qjs`, which decides what is correct, and in other engines, then reports every observable difference. It needs Python 3.13 and nothing outside the standard library.

```sh
python3 tools/differential.py                                   # committed cases, qjs against qjs-ng
python3 tools/differential.py --engine build/hemobyte           # the same cases against hemobyte
python3 tools/differential.py --engine build/hemobyte tests/differential/cases/core
python3 tools/differential.py --engine build/hemobyte --generate 500 --profile core --seed 3
python3 tools/differential.py --engine build/hemobyte a.js dir/ --json build/differential.json
python3 tests/differential/test_differential.py                 # checks the runner itself
```

`--engine` can be repeated. `--reference` replaces `build/qjs`, `--timeout` defaults to 10 seconds, and `--json -` writes the report to stdout and the summary to stderr. The exit status is 0 only when every comparison matches, 1 for any other outcome, and 2 for a usage or setup error.

## What an engine must do

The runner calls `engine file.js`, or `engine -m file.mjs` for modules. A `.js` file that starts with `import` or `export` is also a module, which is the rule `build/qjs` applies. The engine needs `print` for strings, a nonzero exit status after an uncaught exception, and the exception on stderr as `Name: message`. It must also write a thrown string to stderr, because the phase check depends on it.

An engine declines a program it cannot run yet by writing `UnsupportedError: reason` to stderr and exiting with status 2. Both are required. The outcome is then `unsupported` with that reason, and it still fails the run.

## What is compared

Each engine runs in its own empty working directory with the same path to the script, a fixed environment (`TZ=UTC`, `LC_ALL=C.UTF-8`) and no stdin. These differences fail a case:

| Difference | Meaning |
| --- | --- |
| `stdout` | The bytes differ. The report gives the first differing line. |
| `exit`, `signal`, `status` | The process ended differently. |
| `error` | Only one engine reported an exception on stderr. |
| `error_type` | The names differ, such as `TypeError` and `RangeError`. |
| `error_phase` | `early` (before the first statement), `runtime`, or `rejection` (an unhandled promise). |
| `files` | The scripts left different files in the working directory. |

A different message on an uncaught error is only a note, and stack traces are ignored. Messages that a script prints are part of stdout and do count.

To tell an early error from a silent runtime error, the runner repeats a failed run that printed nothing with a `throw` in front of the program. If the marker appears on stderr, the program parsed and linked. In a module, `early` means before the module's own body, so a dependency that throws without printing is also `early`.

## Outcomes

| Outcome | Meaning |
| --- | --- |
| `match` | No failing difference. |
| `mismatch` | At least one difference from the table above. |
| `unsupported` | The engine declined the program. |
| `crash` | A signal ended the engine, or Blood trapped (exit 101). |
| `timeout`, `output_limit` | The runner stopped the engine at the time limit or after 8 MiB on one stream. |
| `inconclusive` | The reference crashed, was stopped, or gave two different answers. Nothing was verified. |

The JSON report holds the outcome, differences, notes and full observation of every comparison, the counts per engine, and SHA-256 values of the engines and scripts. Each process may allocate 1 GiB of data (`--memory`), so a runaway engine cannot exhaust the orb.

## Cases

`cases/core` needs only `print`, and `00` to `02` need no builtins at all. `cases/full` covers conversion order, number formatting, objects, regular expressions, generators, promise order, modules and a small interpreter.

Run `tests/differential/temporal/*.js` separately with `build/qjs --experimental` and `build/hemobyte`. Both default pins throw `ReferenceError` before reaching the first observation. With the flag, Bellard differs on `temporal_duration.js`: it drops subsecond fields and a minus sign when balancing, counts a negative fractional month differently and accepts `PT1.0H0M`.

`--generate N` writes N programs to `build/differential/`, named by profile, seed and index. The same three values always give the same program, and the file can be passed back as an input. `core` programs use operators, control flow, functions and exceptions. `full` programs add builtins whose results the specification fixes exactly.

## Real differences between the references

`cases` agrees between the pinned `qjs` and `qjs-ng`. `upstream` holds programs on which they disagree. Running that directory against `qjs-ng` demonstrates that mismatches exit nonzero. Hemobyte follows `qjs` there with three exceptions:

- In `async-generator-drain.js`, it follows [AsyncGeneratorDrainQueue](https://tc39.es/ecma262/#sec-asyncgeneratordrainqueue) and [AsyncGeneratorAwaitReturn](https://tc39.es/ecma262/#sec-asyncgeneratorawaitreturn) so callers never wait indefinitely for a queued request after completion.
- In `array-from-async-close.js`, the [async-from-sync adapter](https://tc39.es/ecma262/#sec-asyncfromsynciteratorcontinuation) already closed the iterator on a rejected yield. Calling `return` again could repeat an external side effect. Hemobyte calls it once and preserves the original rejection.
- In `array_steps.js`, `nested_frames.js` and `stack_overflow.js`, too deep recursion throws a `RangeError` as in quickjs-ng, V8 and JavaScriptCore. Scripts and host programs test for that class.

| Case | qjs | quickjs-ng |
| --- | --- | --- |
| `array-from-async-close.js` | Calls the sync iterator's `return` twice on a rejected yield | Calls it once |
| `array-from-async-order.js` | Caches `next` before construction, skips the final value and awaits close on error | Reads `next` on each pull after construction, reads the final value, closes on exhaustion and does not await close |
| `async-generator-drain.js` | Leaves requests pending after the first extra `next` on completion and after an awaited `return` | Settles all seven requests in order within each generator |
| `06_length.js` | Bad length on a read-only array length throws `TypeError` | `RangeError` |
| `09_mutation.js` | Sort writes back `1,2,3` after truncation in its callback | `1,,3` |
| `11_proxy_chain.js` | Push through a forwarding proxy succeeds | `TypeError: proxy: inconsistent defineProperty` |
| `default-arrow-template.js` | Rejects a regexp in a template in an arrow parameter default | Prints `[)]` |
| `cyclic_labels.js` | Runs | Rejects the program: `InternalError: invalid opcode` |
| `string_spread.js` | `{..."ab"}` copies the characters | Gives `{}` |
| `spread_failed_step.js` | A failing iterator step ends the spread | Also calls the iterator's `return` |
| `for-await-errors.js` | Does not close on a failed step; closes on a rejected sync value or binding error | Also closes on a failed step |
| `array_from_iterator.js` | Reads the iterator once and does not close after `next` throws | Reads it twice and closes it |
| `bigint_fraction_order.js` | `-0.5 < -1n` is false | True: the sign is ignored when binary exponents differ |
| `bigint_messages.js` | Has its own `BigInt.prototype.toLocaleString`, spells the index type in a `charCodeAt` error `bigint` | Inherits the method from `Object.prototype`, spells the type `BigInt` and words several other errors differently |
| `bytes-static.mjs` | Byte indices on an immutable buffer are neither writable nor configurable | Reports both attributes as true |
| `computed_key_order.js` | Converts the key, then evaluates the value | The reverse, against the specification |
| `constructor_keys.js` | Built-in constructors list all their static properties before `prototype` | Adds some after it, such as `Array.fromAsync` and `RegExp.escape`; also has different statics on `Set`, `Promise` and `Error` |
| `operator_positions.js` | Places an error in a binary, compound assignment or update operator at the operator | Places it at the right operand, or at the start of a store |
| `array_ends.js` | `print` shows an array as `[ "setter x" ]` | Shows it as `setter x` |
| `array_steps.js` | Recursion through iterators ends in `InternalError: stack overflow` | `RangeError: Maximum call stack size exceeded` |
| `generator_steps.js` | `TypeError: iterator must return an object` | `TypeError: not an object` |
| `nested_frames.js` | `TypeError:  is not a constructor` | `TypeError: not a constructor` |
| `promise-keyed.js` | `Promise.allKeyed` and `Promise.allSettledKeyed` produce objects with null prototypes | Has neither method |
| `promise-try-order.js` | `Promise.try` calls the callback before construction and reuses a promise with a matching constructor | Constructs first and wraps the returned promise |
| `proxy_for_in.js` | Checks each key again before visiting it | Checks once, and also reads the prototype |
| `proxy_for_in_parent.js` | Probes the parent when own keys run out, skips a deleted key, then visits inherited `c` | Probes earlier, visits the deleted key and can miss `c` |
| `proxy_integrity.js` | Checks extensibility before listing keys for `isSealed` and `isFrozen` | Checks it after inspecting the descriptors |
| `stack_overflow.js` | `InternalError` | `RangeError` |
| `spread_failed_step.js` | A failing iterator step ends spread without calling `return` | Calls `return` |
| `print_objects.js` | Prints regular expressions and dates as such, typed arrays with their elements, iterators by class | Uses `ToString` |
| `print_values.js` | `print(-0)` gives `-0`, `print(1n)` gives `1n`, objects are inspected | Uses `ToString`, and stops at a NUL |
| `dynamic-error-order.js` | Missing, invalid and unlinked imports reject between two chained promise callbacks | The second callback runs before all three rejection handlers |
| `eval_completion.js` | An empty `catch` block completes an eval's `try` statement with `undefined`, as the specification says | Keeps the value from the `try` block |
| `error_messages.js` | `'missing' is not defined` | `missing is not defined` |
| `function_positions.js` | Places a class without a constructor at its closing `}`, an accessor at `get` or `set`, and code compiled in parentheses after the `(`; columns count code points | Places them one or a few columns away, and columns count UTF-8 bytes |
| `generator_messages.js` | A primitive delegated `return` result gives `iterator must return an object`; `new f()` with a name getter gives `not a constructor` | `not an object` and `f is not a constructor` |
| `host_globals.js` | No `queueMicrotask`, `navigator`, `DOMException` or `btoa` | Has them |
| `import_syntax_errors.js` | `import()` of a module that does not parse rejects with an error that has its own `fileName`, `lineNumber` and `columnNumber` | The error has only `message` |
| `iterator_prototype.js`, `iterator_receivers.js` | A reentrant `length` getter leaves the outer call able to read index 0 | The outer call throws `TypeError`; the read-only error also differs |
| `json_parse.js` | Syntax errors carry file, line and column properties and an input frame | Puts positions in the error message instead |
| `locale_compare.js` | Returns the difference between the first unequal NFC code points, e.g. 64157 for `ﬃ` vs `ffi` | Returns the sign of the difference, here 1 |
| `loop_iterators.js` | Skips the deleted `b` in `for-in` | Visits `b` from the prototype |
| `math_sum_precise.js` | Returns positive infinity when adding 125 ones to `-Number.MAX_VALUE` | Correctly rounds to `-Number.MAX_VALUE` |
| `restricted_writes.js` | Assigning to `caller` or `arguments` of a sloppy function throws `TypeError`, as the specification says | Ignores the write |
| `shell-helpers.js` | `performance.now` is writable and configurable | The property is read-only and nonconfigurable |
| `symbol-replace-limit.js` | Throws `RangeError` above 65,534 replacement callback arguments, including the position, input and optional groups | Calls the replacement with 65,535 arguments |
| `syntax_error_positions.js` | A `SyntaxError` from `eval` or `Function` has its own `fileName`, `lineNumber` and `columnNumber` | Shows the place only in the stack |
| `system_modules.mjs` | `std` | `qjs:std` |
| `typed_index_immutable.js` | A typed array on an immutable buffer has read-only elements, and strict writes throw before the value converts | Elements look writable, and strict writes convert the value and are ignored |
| `typed_index_messages.js` | `NaN` is a numeric name of a typed array, so assigning to it stores nothing; `for-in` lists an inherited index out of range | Stores a property named `NaN`; skips that index. Words several of these errors differently |
| `view_out_of_bounds.js` | A `DataView` outside its buffer reports length and offset 0, and every stored NaN has the same bits | The getters throw `TypeError`, and a NaN keeps its sign and payload |
| `assign_to_call.js` | Sloppy `f() = 1` calls `f`, then throws `ReferenceError` | `SyntaxError` |

`cases/eval` leaves out two points where both pins agree and hemobyte follows the specification instead. In a sloppy function that repeats a parameter name, `eval("a")` reads the last `a`, like the function's own code. The pins read the first. When a parameter has a default, the pins also give the body its own copy of the parameters, so an assignment made by an eval in one place does not show in the other.

`cases/scope/parameter-defaults.js` leaves out three such points as well. The pins lose an assignment that a later default makes to an earlier plain parameter, as in `(a, b = (a = 8)) => a`. A computed key that reads a later parameter, as in `({ [b]: a, b }) => a`, and a `catch` pattern's default that reads a later name both get `undefined` there. The specification keeps the assignment and throws `ReferenceError` for both reads, and so does hemobyte.

Both pins also leave the specification in these programs, and hemobyte follows it. `cases/scope/arguments-block-function.js` and the `qjs_differs_from_spec.js` files in `scope`, `eval`, `strings` and `classes` keep those differences visible in the default run:

| Program | Both pins | hemobyte |
| --- | --- | --- |
| A body's `var arguments` when a parameter has a default | Closures in the parameters see its value | They keep the object |
| A body's assignment to a parameter `a`, with `get = () => a` among the parameters | `get()` returns the old value | It returns the new one |
| Two functions with one name in a block | The function around the block gets the first | It gets the second |
| `if (0) function f() {} else function f() {}` | Both share one scope, and `f` stays undefined | `f` is the second |
| A block function | The variable outside gets another function object | It gets the same one |
| A block function named like a variable in a parameter's pattern | Replaces it | Leaves it alone |
| `x: function f() {}` in a script | Sets `f` when the statement runs | Sets `f` at the start |
| Assigning to a function's `const` before its declaration | `TypeError` | `ReferenceError` |
| `function arguments() {}` in a block | Leaves the arguments object alone | Replaces it once the block has run |
| `f(...a)++` and `eval(s) = 1` in sloppy code | `SyntaxError` | Calls the function, then throws `ReferenceError`, as `qjs` does for `f()++` |
| `eval("var arguments = 2")` in a function with implicit arguments | Leaves the object alone | Replaces it with 2 |
| `let f; eval("{ function f() {} }")` | `SyntaxError` | Keeps `f` inside its block |
| `eval("function f() {} var f")` or `eval("var f")` after `eval("var f = 5")` | Resets `f` to undefined | Keeps the value |
| A block function in an eval inside `with (o)` or `catch (f)` | Sets `o.f` or the catch parameter | Sets the function's variable |
| `eval("var f")` inside `catch (f)` | Creates no variable outside | Creates it and rejects a conflicting `let f` |
| `eval("var f = 1")` in a function expression named `f` | The function still reads itself as `f`; only later evals see the variable | The variable hides the name |
| `x = (eval("var x"), 1)`, or a right side that deletes `x` | Looks `x` up after the right side | Assigns to the `x` that was there before |
| `eval("f()")` inside `with (o)`, where `f` is `o.f` | Calls it without a receiver | Calls it on `o` |
| `f()` for an `f` that an eval added to a function inside `with` | The receiver is the engine's own object of added variables | No receiver |
| `"a".anchor()`, or a null or undefined argument to `link`, `fontcolor` or `fontsize` | `TypeError` | Converts it to a string, as in `<a name="undefined">` |
| `class C { prototype = 1 }` | `SyntaxError` | Defines the field. Only a static field may not have this name |
| `super[key]` when evaluating `key` replaces the prototype | Reads the old prototype | Reads the new one |
| A failed write or `delete`, or an undeclared assignment, in the heritage or a computed key of a class in sloppy code | Runs as sloppy code | Throws, because all of a class is strict code |

Node agrees with the pins on such assignments. SpiderMonkey, JavaScriptCore and engine262 follow the specification. Both pins exclude the test262 cases for it (`S11.13.1_A6*` and `S11.13.2_A6*`) in `test262.conf`. They also exclude `assign-to-global-undefined.js`, where strict `x = (globalThis.x = 1)` must throw `ReferenceError`. Hemobyte assigns there, as the pins, V8, SpiderMonkey and JavaScriptCore do.

Neither pin has `RegExp.$1`, `RegExp.input` or the other accessors that describe the last match, and both skip `legacy-regexp` in test262. Hemobyte follows the [proposal](https://github.com/tc39/proposal-regexp-legacy-features), and `spec/regexp_legacy.js` shows the difference. A RegExp made by a subclass empties the accessors when it matches, so reading them throws `TypeError`, and its `compile` throws too. Both pins and V8 let `compile` through. V8 also has the accessors, but a subclass updates them there, assigning to a read-only one does nothing, and a match counts even if writing `lastIndex` then throws.

A RegExp also belongs to the realm that made it. When one realm's `exec` matches a RegExp of another, hemobyte updates the accessors of neither, and `compile` throws `TypeError` for a RegExp of another realm. The pins' `compile` checks only that it gets a RegExp. Their shells cannot create a realm, so this comes from their source and no differential case shows it.

`cases/number` leaves out three inputs where both pins agree and hemobyte prints what Node prints instead. For some powers of two the pins give more digits than the specification allows: `2 ** -24` is `5.9604644775390625e-8` there and `5.960464477539063e-8` in hemobyte. The other two need more than 20 significant digits, where the specification permits either result and hemobyte rounds exactly. `Number("9007199254740993.0000000000000000000000000000001")` gives `9007199254740992` in the pins and `9007199254740994` in hemobyte, and `parseFloat` of 2 to the 1024 minus 2 to the 970 gives `Number.MAX_VALUE` and `Infinity`. `cases/full/numbers.js` still mismatches on six `Math.cbrt` results, which are one bit off in the pins and correctly rounded in hemobyte.

`cases/jobs/async-generator-errors.js` also records a shared quirk. When `await` encounters a native promise whose `constructor` getter throws, both pins and hemobyte reject the ordinary async function's outer promise without running its surrounding `catch` or `finally`. In an async generator they throw at the suspension point, so `catch` and `finally` run.

`cases/objects/23_restricted_functions.js` records another. The specification makes `f.caller` and `f.arguments` throw `TypeError` for every function. For a plain sloppy function both pins and hemobyte give `undefined`, so code that only reads them keeps running.

`cases/function/bind-native.js` and `cases/function/source.js` print the source of bound functions. Both pins print names such as `function bound f()`, which the [NativeFunction grammar](https://tc39.es/ecma262/#sec-function.prototype.tostring) does not allow. Hemobyte keeps `bound f` as the function's `name` and prints anonymous native source. It still reads and converts a replacement name, as both pins do.

`upstream/syntax_error_positions.js` covers the places where hemobyte and qjs report the same syntax error. qjs gives no place for an undefined private name or for `-a ** b`, and hemobyte does. Where the parsers give up at different points or word an error differently, the place can differ too: qjs reports a repeated class name after the class, for example, and hemobyte after the name.

For modules, qjs gives no place for an export of an undeclared name, and hemobyte does. qjs reports a repeated export name after it, and hemobyte at the name. Neither gives a place for an error found while linking. Both pins also accept `export const a = 1 2;`, because they do not check for a semicolon after an exported `var`, `let` or `const`; hemobyte rejects it, as the specification says.

Both pins can disagree with test262. The object probes print `SPEC` for such cases: `Object.defineProperties` installs an earlier key before a later bad descriptor throws, and assignment to `undefined[key]` converts the key before throwing. In the scope probes, `continue` can leave closures sharing the last iteration's binding. Report these separately from agreement with `qjs`.

quickjs-ng also runs any plain file that parses as a module in module mode, which makes sloppy scripts strict. The runner detects this and passes `--script`; the report records it as `script_arguments`.

`qjs` itself crashes with SIGSEGV on `tests/module-failed-resolution.js` from quickjs-ng: it imports a cycle that contains a missing module, then imports the other member of the cycle. The runner reports `inconclusive` there.

## Limits

- Error types are read from stderr and must end in `Error`. Other names and thrown values are compared only as notes.
- Matching `qjs` does not prove conformance, because `qjs` has bugs too. Use test262 for that.
- Generated programs avoid messages, sort callback counts, deep recursion and inexact math functions such as `Math.sin`.
- Time and memory use are not compared.
