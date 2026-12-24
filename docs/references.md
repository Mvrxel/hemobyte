# Reference engines

`tools/references.sh` fetches four pinned upstream repositories into `.deps/` and builds three engines to compare hemobyte against. Run `.agents/setup` first, then:

```sh
tools/references.sh                        # all four targets
tools/references.sh quickjs quickjs-ng     # only these
```

| Target | Pinned revision | Output |
|---|---|---|
| `quickjs` | [bellard/quickjs `6daaa0f`](https://github.com/bellard/quickjs/commit/6daaa0f12ac4614ffe81376f6f86cc962d4693e7) (2026-06-04) | `build/qjs` |
| `quickjs-ng` | [quickjs-ng/quickjs `1be9d97`](https://github.com/quickjs-ng/quickjs/commit/1be9d97be830a174ac53ff64fa3d819d264c62df) (0.19.0) | `build/qjs-ng` |
| `test262` | [tc39/test262 `3bdf15a`](https://github.com/tc39/test262/commit/3bdf15a6e251c469fea90cc613486b84272785a7) | `.deps/test262` |
| `psychoscript` | [anomalyco/psychoscript `430022e`](https://github.com/anomalyco/psychoscript/commit/430022e57b26604c9ea329e3c05abd0f8b3e83ba) | `build/psychoscript-blood` |

Each engine must print the expected output of a small program before the script records it. `build/references.json` then holds the machine, tool versions, source revisions, binary hashes, build commands and the exact compile and link commands of the C engines. Building one target keeps the other records unless the machine has changed.

The script stops if a checkout has modified tracked files. To recover from an interrupted fetch, delete that directory under `.deps/`. Don't run upstream builds inside `.deps/quickjs`: its objects live there, and Make would reuse objects built with other flags.

On the [recorded orb](orb.json), a cold run of all four targets takes 3 min 54 s, of which PsychoScript is 3 min 14 s with a 1.6 GiB peak. A warm run takes 2 s and leaves the binaries and `build/references.json` unchanged.

## The builds use upstream's release settings

- `build/qjs` uses upstream's Makefile with clang-19: `-O2 -fwrapv -g`, no link-time optimization, and Temporal and Intl enabled.
- `build/qjs-ng` uses upstream's CMake Release build with clang-19: `-O3 -DNDEBUG`, no link-time optimization.
- `build/psychoscript-blood` uses `blood build --release`, which is also Blood's default. The binary is stripped; add `--symbols` to profile it.

**The CPU targets differ.** Blood compiles for `x86-64-v3` (AVX2) by default, and the C engines for baseline x86-64. State this next to any speed comparison.

PsychoScript's README asks for Blood 0.0.19, but the script uses the 0.0.22 that `.agents/setup` installs, so that PsychoScript and hemobyte share a compiler. The sources need no changes, and upstream's 203 core and host tests pass on 0.0.22. Builds from both versions print the same output for all 448 programs in upstream's `rust/conformance/cases`. Its one dependency, `regex`, comes from the Blood v0.0.19 commit that upstream pins.

## PsychoScript needs a different runner from qjs

`build/qjs` and `build/qjs-ng` take a file or `-e CODE` and print directly. PsychoScript's own Blood command line prints one JSON line instead:

```console
$ build/psychoscript-blood --eval 'console.log("sum", "12"); return { sum: 12 }'
{"ok":true,"value":{"sum":12},"logs":["sum 12"],"warnings":[],"truncated":false,"metadata":null}
```

- `--file PATH` runs a file. The exit status is 0 on success and 1 on failure, when the line has `"ok":false` with `kind`, `message`, `line` and `col`.
- `--bench PATH N` runs once untimed, then reports the median and minimum of N runs in milliseconds, compiling each time. `--bench-compiled` compiles once.
- A program is the body of an async function, so top-level `return` and `await` work. Both qjs builds reject a top-level `return`.
- `value` follows JSON: `NaN`, infinities and `undefined` become `null`, `-0` becomes `0`, and a BigInt fails the run.
- There is no `print`, `globalThis`, `eval`, `new Function`, `with` or local file import.

For a program that runs on all three, call `console.log` with one string and read PsychoScript's output from `logs`, one entry per call. Objects print differently in each engine.

Recursion through a built-in such as `map` stops after about 120 levels with a `RangeError`, while plain recursion reaches 10,000. In the same probes, `build/qjs` reached 720 and 1,926 levels, and `build/qjs-ng` 274 and 935.

## Conformance numbers aren't directly comparable

PsychoScript leaves out parts of the language on purpose, and upstream excludes the matching test262 cases, so its score covers a subset. The Blood port also trails upstream's reference: 412 of the 442 recorded conformance programs that can be checked from the command line give the recorded result. Both QuickJS projects keep their expected test262 failures against other test262 revisions (`61dc4de` for bellard, `e4fbf57` for quickjs-ng), so those lists may not match this pin. The script doesn't build either project's `run-test262`.
