# Conformance runner

`tools/conformance.py` runs test262 and QuickJS's own tests through an engine's command line. It treats `build/hemobyte`, `build/qjs` and `build/qjs-ng` the same way, so their results can be compared.

```sh
python3 tools/conformance.py --engine build/qjs                 # smoke suite, about 5 seconds
python3 tools/conformance.py --engine build/qjs language        # a named selection; --list shows them all
python3 tools/conformance.py --engine build/qjs test262/test/built-ins/Map quickjs/tests/test_loop.js
python3 tests/conformance/test_conformance.py build/qjs         # prove that failures are detected
```

It needs Python 3.13, PyYAML and the reference checkouts in `.deps/quickjs` and `.deps/test262`. [selections.yaml](../tests/conformance/selections.yaml) pins both revisions, and the runner refuses any other. Local edits to a checkout, such as QuickJS's test262 patch, produce a warning and `"modified": true` in the report.

The exit status is 1 if anything failed, crashed or timed out, 0 otherwise, and 2 if the run could not start. **Exit status 0 can include unsupported tests**, so read that count too.

## Full test262 baseline

**`d5ccf74` passes 103,956 of 103,970 modes**, with 14 failures and no unsupported mode, crash or timeout. Every full run covers the same 103,970 modes in 54,111 files, without the QuickJS-specific programs of the smoke suite. To reproduce and check it after building that revision:

```sh
python3 tools/conformance.py --engine build/hemobyte --json build/test262.json test262
python3 tools/check_test262.py build/test262.json
```

The runner exits 1 for the 14 known failures. `check_test262.py` compares the report with the [Blood 0.0.23 baseline](../results/test262-blood-0.0.23.json.gz). It accepts fixes, but rejects new failures, missing or extra cases, unsupported modes, crashes and timeouts.

Use **Run workflow** in GitHub Actions before tagging a release. A `v*` tag triggers the full comparison again.

Pull requests and pushes to `main` build the shell and check JavaScript execution, the CLI version and the memory budget. They don't download the reference engines or test262. Manual and `v*` tag builds run the `smoke` selection on the pinned QuickJS and the `harness` and `annexB` selections on hemobyte before the full test262 comparison.

The `smoke` selection includes QuickJS's own programs. On the 0.1 preview, `test_builtin.js`, `test_intl.js` and `test_std.js` fail in hemobyte and two programs are unsupported.

## Outcomes

| Outcome | Meaning |
| --- | --- |
| pass | The test did what its metadata requires. |
| fail | Wrong result, wrong error, wrong error phase, or an exit before the end of the test. |
| unsupported | The engine or its command line cannot run the test. The reason is recorded. |
| crash | Killed by a signal, any exit status above 1 other than the unsupported one, or a `blood failure:` message. |
| timeout | Still running after `--timeout` seconds (default 20). The whole process group is killed. |

Every selected test produces a result for each mode, and `total` counts all five outcomes. Helper files that are not tests are listed in `not_tests`.

A missing language feature is a failure. A test is unsupported only when:

- the engine writes `UnsupportedError: reason` first on stderr and exits 2
- the test calls a `$262` hook that the engine lacks, such as `agent.start`
- the test is in an `intl402` directory and the engine has no `Intl`
- the runner cannot verify the main-thread blocking mode required by `CanBlockIsTrue` or `CanBlockIsFalse`
- the test has a flag that the runner does not know
- a raw negative test gives no evidence of its error phase
- `selections.yaml` gives a reason that a QuickJS test cannot run, such as a native module

## What an engine must do

- Run `engine FILE` as a script and `engine -m FILE` as a module.
- Provide a global `print` that writes one line to stdout.
- Exit 0 on success. For an uncaught exception, write `Name: message` first on stderr and exit 1.
- For a feature it knows it lacks, write `UnsupportedError: reason` first on stderr and exit 2.
- Resolve relative imports against the importing file, through symbolic links.
- Support indirect `eval` for module tests, which load the harness that way.

An engine can define `$262` to enable more tests, always or only when it is given `--test262` first. The runner passes that option to an engine that accepts it, and fills in only the missing hooks. `hemobyte --test262` provides `createRealm`, `evalScript`, `global`, `gc`, `detachArrayBuffer` and `IsHTMLDDA`, in new realms too.

Each test realm also provides `$262.AbstractModuleSource`. Static and dynamic source imports of `<module source>` return the same synthetic source object within a realm. The constructor has no global binding.

## Limits

- `parse` and `resolution` errors in modules are not told apart. Both must occur before evaluation.
- The harness and the test share one script, so an early error in the harness hides the test.
- An engine that rejects valid syntax passes negative tests that use that syntax. Read negative passes together with the positive tests for the same feature.
- Neither QuickJS shell provides `$262`, so realm, agent, `evalScript` and garbage collection tests are unsupported there. If the host lacks `detachArrayBuffer`, the runner detaches the original buffer with the engine's own `ArrayBuffer.prototype.transferToFixedLength(0)` and discards the empty result. Without either capability the test is unsupported.
- `qjs` enables `Temporal` and `Intl` only with `--experimental`. To measure them, pass an executable wrapper that runs `exec qjs --experimental "$@"` as the engine.
- `qjs-ng FILE` runs a file as a module if it parses as one. A line in the harness prevents this for test262 scripts, but raw tests and QuickJS's tests run unmodified, so the guess still applies to them.
- An unhandled promise rejection is not a test262 failure, although both QuickJS shells exit 1 for it.
- `bjson.so` is not built, so `test_bjson.js` is unsupported.

## How a test262 test runs

Each mode of each test gets a new process, session and empty working directory. It has a 1 GiB data limit, a 16 MiB output limit and `TZ=America/Los_Angeles`, which QuickJS's own runner also uses.

A script is one file: `"use strict"` in strict mode, then the harness, a begin marker, the test and an end marker. Without the end marker a test cannot pass, so an engine that stops early and exits 0 fails. A module test is imported unchanged after a module that loads the harness, and raw tests run from their original file and pass only if the engine was first seen to report exceptions correctly.

The begin marker separates error phases: a `parse` or `resolution` error must come before it and a `runtime` error after it. A negative test passes only if the harness also loads alone, because an engine that cannot parse the harness throws a `SyntaxError` everywhere.

A zero-timeout `Atomics.wait` on a shared `Int32Array` checks whether the main thread can block: `timed-out` confirms it can, and a `TypeError` that it cannot. If the default host cannot demonstrate blocking, the runner also probes `--test262 --can-block` on shells that accept `--test262`.

The runner uses the verified blocking host for `CanBlockIsTrue` and for tests that include `atomicsHelper.js`, whose `safeBroadcast` calls `Atomics.wait` on the main thread. `CanBlockIsFalse` takes precedence and stays on the default host, and the upstream helper stays intact. A missing `$262.agent` method reports unsupported when called, so a test that needs only `monotonicNow` can still run without `start`.

## Checked against QuickJS's own runner

QuickJS's `run-test262` executes test262 in one process through the C API, with `Temporal`, `Intl` and `$262` enabled. Both runners covered every test on the pinned revisions on December 24, 2026:

| Engine | Pass | Fail | Unsupported | Crash | Timeout | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `qjs`, all of test262 | 85,553 | 9,995 | 8,422 | 0 | 0 | 103,970 |
| `qjs --experimental` wrapper, Temporal and Intl | 16,041 | 66 | 22 | 0 | 0 | 16,129 |

The wrapper run agrees with `run-test262` on every result both runners judged. In the plain run, tests of the disabled `Temporal` account for 9,250 of the 9,259 disagreements. The other nine are also differences in the shell: `qjs` rejects unknown import attributes with a `TypeError` (eight tests), and one test skips itself without `Intl`.

`run-test262` skips the strict run of a test whose sloppy run failed, and it does not check the error phase. The deliberate failures in [controls](../tests/conformance/controls) cover the error phase instead.

## Assertions behind a first failure

A QuickJS test stops at its first failure, which hides everything after it. `tests/conformance/quickjs_assertions.py` runs the same files in the engine and in a reference, with their assertion helpers wrapped and every top-level test isolated, and reports each assertion whose outcome differs:

```sh
printf '#!/bin/sh\nexec "$(dirname "$0")/qjs" --experimental "$@"\n' > build/qjs-experimental && chmod +x build/qjs-experimental
python3 tests/conformance/quickjs_assertions.py --engine build/hemobyte --reference build/qjs-experimental
```

It exits 1 if any outcome differs, and 2 if the reference itself fails an assertion. It has no list of expected differences, and it neither uses `tools/conformance.py` nor changes its results. Tests that are modules, such as `test_std.js`, are not covered.

These differences are deliberate:

- `test_weak_ref`: QuickJS frees an object with its last reference. The standard keeps a target alive until the end of the job that created or read its `WeakRef`, and hemobyte does the same.
- `test_finalization_registry`: the registry itself is unreachable when `std.gc()` runs, so its callbacks need not run. They do not in V8 either.
- `test_intl.js`: QuickJS orders dates as in English and checks some values that differ from CLDR. Hemobyte gives the same strings as V8, SpiderMonkey and JavaScriptCore.

## Results file

The default is `build/conformance/ENGINE.SELECTION.json`. It records the engine's SHA-256, detected host features, reference revisions and a summary. `results` holds one object per line with `test`, `mode`, `outcome` and `reason`, sorted and without timings, so `diff` compares two engines or two runs.

`host.options` gives the default engine arguments. `host.agent` lists the host's own callable agent methods before the harness loads. If the alternate blocking probe succeeds, `blocking_host` records that configuration, and each result that used it includes its `options`.

## Earlier release reports

| Release report | Pass | Fail | Unsupported | Crash | Timeout | Notes |
|---|---:|---:|---:|---:|---:|---|
| [77d0430](../results/test262-77d0430.json.gz) | 79,270 | 14,761 | 9,939 | 0 | 0 | |
| [17fce1f](../results/test262-17fce1f.json.gz) | 95,298 | 649 | 8,023 | 0 | 0 | |
| [8f5c925](../results/test262-8f5c925.json.gz) | 102,590 | 273 | 1,107 | 0 | 0 | The largest missing hooks are `$262.createRealm` (543 modes) and `$262.agent.start` (218). |
| [Decorators and workers](../results/test262-joined26.json.gz) | 102,828 | 194 | 948 | 0 | 0 | `1546c7c` plus [the worker patch](../results/test262-joined26.patch.gz) |
| [Shared-heap realms](../results/test262-joined27.json.gz) | 103,570 | 162 | 238 | 0 | 0 | `f9a40c0` plus [the realm patch](../results/test262-joined27.patch.gz). Lost two modes because `Function.prototype.toString` printed invalid accessor names. |
| [2219b26](../results/test262-2219b26.json.gz) | 103,938 | 32 | 0 | 0 | 0 | Restored those two, passed all 124 ShadowRealm modes and all 238 that were unsupported, and kept every earlier pass. 29 failures are in staging, two in cross-realm `RegExp.prototype.compile`, and one concerns assignment to an unresolved global. |
| [059b091](../results/test262-059b091.json.gz) | 103,948 | 22 | 0 | 0 | 0 | Gained both modes of cross-realm `RegExp.prototype.compile`, JSON reviver source for repeated keys and three staging RegExp cases, and lost none. 21 failures are in staging; the other is strict assignment to a missing global when the right side creates it. |
| [eb4e282](../results/test262-eb4e282.json.gz) | 103,953 | 17 | 0 | 0 | 0 | Gained five staging Function modes that check native function source and lost none. 16 failures are in staging, mostly SpiderMonkey's `caller` and `arguments` extensions. |
| [1523f9a](../results/test262-1523f9a.json.gz) | 103,953 | 17 | 0 | 0 | 0 | |
| [d5ccf74](../results/test262-d5ccf74.json.gz) | 103,956 | 14 | 0 | 0 | 0 | |

Of the 273 modes that failed on `8f5c925`, [the experimental QuickJS control](../results/qjs-on-8f5c925-failures.json.gz) failed 236 too. This targeted control says nothing about QuickJS's score on the whole suite. Do not add results from partial runs to the totals.
