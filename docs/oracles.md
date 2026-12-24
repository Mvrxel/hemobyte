# How to interpret the references

QuickJS is the default behavioral oracle, not a substitute for running test262. On the coordinator orb, **both reference engines** printed `3,3,3` for this loop. The test262 case `language/statements/for/scope-body-lex-boundary-continue.js` expects `0,1,2`. Treat disagreement with the spec and disagreement with QuickJS as different results.

```js
let a = [];
for (let i = 0; i < 3; ++i) { a.push(() => i); continue; }
print(a.map(f => f()).join(","));
```

## Native checks use different denominators

These are reference-only cross-checks from the Phase 0 environment. On test262 `3bdf15a6e251c469fea90cc613486b84272785a7`, **language/** only, using each engine's own config, unmodified harness and `-a`:

| Reference | Upstream project tests | Native test262 result | Excluded / skipped files |
| --- | --- | --- | --- |
| QuickJS `6daaa0f` | 12 commands passed | 8 errors in 23,417 files | 14 / 553 |
| QuickJS-NG `1be9d97` | 143 passed, 12 excluded | 31 errors in 44,070 mode executions | 14 / 553 |

QuickJS increments `test_count` once after both modes and short-circuits on the first failure. Its eight failures were already in `test262_errors.txt`, so exit status was zero. NG increments inside `run_test_buf` per mode. Its exit status was 1: ten unexpected errors in five files (one arrow default parameter, two labeled continues and two loop binding cases, each in both modes). Do not rank engines by these totals. For like-for-like results use the same hemobyte runner and selection for both.

To repeat from the root after fetching the pinned sources, use empty build directories:

```sh
mkdir -p build/oracle build/ng-native/corpus
git -C .deps/quickjs archive HEAD | tar xf - -C build/oracle
make -C build/oracle -j2 CONFIG_CLANG=y CC=clang-19 HOST_CC=clang-19 test run-test262
ln -s ../../.deps/test262 build/oracle/test262
(cd build/oracle && ./run-test262 -q -c test262.conf -a -T 1 -d test262/test/language)
cmake -G Ninja -S .deps/quickjs-ng -B build/ng-native -DCMAKE_BUILD_TYPE=Release -DCMAKE_C_COMPILER=clang-19
cmake --build build/ng-native --parallel 2 --target run-test262 qjs_exe
(cd .deps/quickjs-ng && ../../build/ng-native/run-test262 -c tests.conf)
cp .deps/quickjs-ng/test262.conf .deps/quickjs-ng/test262_errors.txt build/ng-native/corpus/
ln -s ../../../.deps/test262 build/ng-native/corpus/test262
(cd build/ng-native/corpus && ../run-test262 -c test262.conf -a -t 1 -d test262/test/language)
```

## Source observations, not speed claims

* [QuickJS internals](https://bellard.org/quickjs/quickjs.html#Internals): `js_parse_expr_binary` emits operations by precedence. `js_create_function` resolves names and labels, then computes stack depth before publishing a function. `JS_CallInternal` dispatches it. `JS_GetPropertyInternal` separates own lookup, receiver and prototype. `gc_decref` subtracts internal edges, `gc_scan` restores reachable counts and `gc_free_cycles` collects the rest. Copying the object graph without a cycle policy would leak. NG has its own dispatch and GC, and its CLI flags differ. QuickJS's `tests/microbench.js` seeks minima, not typical latency.
* [Blood](https://github.com/anomalyco/blood/tree/v0.0.22) `blood guide perf` distinguishes borrowing via indexing from cloning via `get`. [bloody-mrkdwn](https://github.com/Mvrxel/bloody-mrkdwn/tree/c331d9c3b86d02552e31636e983ff8c7ad5bcec2) scans padded blocks into delimiter masks and retains a fallback. Its interleaved benchmark keeps best runs. Neither approach proves a win for JavaScript.
* [BJs](https://github.com/six-tech/BJs/tree/8e546dbf7aa87f2ea58d8781702bca6233ce798d) separates a service contract from a QuickJS-NG C shim. Only the boundary idea applies here. [PsychoScript](https://github.com/anomalyco/psychoscript/tree/430022e57b26604c9ea329e3c05abd0f8b3e83ba/blood) stores canonicalized numbers and arena handles in slots. Its native `--file` evaluates a function body with benchmark tools and emits a result envelope; `--bench-compiled` amortizes compilation. Neither is automatically equivalent to a fresh script CLI.
* [quickjs-oxide](https://github.com/pocket-nexus/quickjs-oxide/tree/d0bd0da8af07c2dc9c6bb115c8a27ae335add65a) validates register bytecode, has explicit roots across allocation and checks each measured result. [quickjs-wasi](https://github.com/vercel-labs/quickjs-wasi/tree/79b696716d2f6612f325a1675c6ba172c58ad3ad) separates VM creation from evaluation in its benchmarks. Its job drain and checkpoint restrictions illustrate why serializing VM memory cannot by itself preserve outstanding host operations.
