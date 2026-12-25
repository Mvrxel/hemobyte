# Speed phase

The last phase made hemobyte correct. This phase makes it several times faster than QuickJS and QuickJS-NG. It starts from `4a4e3c1`. The [experiment log](../results/experiments.md) says what has been tried, and [Performance history](../results/README.md) holds the measured rounds.

## The target

The speedup of a workload is the reference time divided by hemobyte's time. The reference time is the faster of QuickJS and QuickJS-NG on that workload. The headline is the geometric mean of the speedups over the tuning set.

**Every workload has to run at least as fast as its reference, in the tuning set and in the held-out set, and everything has to stay compatible.** That goal replaced a headline of 3.0× on December 25 at 09:06 UTC, after the [first ten hours](../results/README.md) had reached 1.415× in the interpreter and 2.234× in the native tier. These must hold on the benchmark machine:

- No workload is slower than the reference in the interpreter. It stays the standard build and has to win on its own, because hemobyte should run the way QuickJS does. The native tier is an option on top, and no workload may be slower than the reference there either.
- No workload takes over 5% longer than on the previous `main`.
- The native tier passes everything that the interpreter passes: engine tests, smoke suite, test262, differential tests, CLI tests, agent tasks, and the C, Python and stream hosts. A difference between the two is fixed before any speed work.
- Every test that passes at `4a4e3c1` still passes.
- The geometric mean of peak memory is at most 1.5× the reference.

The phase stops when all of that holds, when three measured rounds in a row gain nothing, or when its budget is used up. Work is chosen by expected gain per hour.

## Agents come first

**On December 25 at 14:28 UTC Marcel narrowed the speed work.** An agent's script takes 0.05 to 3 ms, and the model's reply takes seconds. So what counts from now on is that code which a model writes works the first time, and features that agents need:

- A checkpoint of every run: a run that failed, or waits for a person, goes on later without repeating a write.
- What helps a model write and repair a script: errors with suggestions, the names a script uses before it runs, hooks around tool calls, an option without `eval`, and TypeScript.
- Sessions that keep their variables from one piece of code to the next, and saving a paused VM on demand.
- The npm package for Node and Cloudflare Workers, with `Intl` and `Temporal` loaded when a script uses them.
- A benchmark of a few hundred scripts that a model wrote, which counts how many run correctly.
- yt-dlp takes hemobyte as its JavaScript engine.

**All of these are on `main` since `f4d1a38`, with two exceptions.** Saving a paused VM left the public API: a run that waits goes on from its checkpoint instead. And full downloads with yt-dlp are still untested, because YouTube blocks the addresses of our machines. The [last report](../results/README.md) has the costs and what is left.

The goals below stay as they were written, but nobody works any more on the interpreter workloads that are still slower than the reference, on the process's peak memory in general, or on gains of a few percent. The rules for a change still hold: no passing test is lost, and no workload gets more than 5% slower. A new feature adds no work to a step of the VM.

## Code mode comes first

On December 25 at 09:56 UTC Marcel asked for hemobyte to be the better choice for code mode. There, a host embeds an engine and runs a short script that an LLM agent wrote. The script runs once in a fresh sandbox, awaits the host's tools and reshapes JSON. Workers go to the code mode workloads before the ones above.

- The workloads run through the embedding APIs, inside one host process: QuickJS and QuickJS-NG through their C API, hemobyte through the [C host](../examples/c_host/README.md) and through its Blood API. Every run gets a new VM and a new script text. [`tools/codemode.py`](benchmark.md#code-mode-agents-scripts-through-the-embedding-api) runs them.
- hemobyte has to beat the faster reference on every one of them, with peak memory per VM at most the reference's.
- Six of the 18 scripts are held out, under the same rules as below. The suite is frozen.
- What crosses between script and host has to look as it does with `JSON.stringify` and `JSON.parse`, because hosts of QuickJS use those. A transfer still runs none of the script's code.
- The native tier does not count here. A script that runs once is over before machine code pays off.

## The suite is frozen before any optimization lands

`bench/workloads.json` marks each workload `tuning` or `held-out`. Nobody profiles, trains or tunes against the held-out set. It runs once at each checkpoint, and the results by workload go only to the coordinator. Where it loses, write new programs of the same kind, find the cause on those and fix that. If it trails the headline by more than 15%, find out why before going on.

Workloads may be added after the freeze. None may be edited or removed. A timing counts only when hemobyte prints the same bytes as QuickJS.

Both references are built with the pinned Clang in their fastest release configuration, and get every build option hemobyte gets.

## One machine measures

One orb is the benchmark machine. It runs one measurement at a time and nothing else, and only its numbers count. Timings from any other orb are hints.

- Use two warmups, 15 interleaved timings and three memory readings per verified pair. Report the median and its 95% interval.
- Rebuild every control and reference on the benchmark machine. Build control and candidate with the [release command](release.md), each in its own tree, so each gets a profile of its own source.
- Drop every binary from the page cache and read it back before each session. Judge `startup` over 20 such reloads. Where a file's pages lie in memory made identical copies of one build 2% slower and another build 5% slower.
- A difference inside the interval is no difference.
- Use instruction counts as the second signal: Callgrind, and `blood profile --save TAG` with `--compare TAG`. The orbs have no hardware counters.
- For interpreter changes, compare full-LTO builds in several layouts. `results/round09-permute.py.gz` shuffles the match arms. Layout alone has moved `int` and `float` by 15 ms. After every edit to `window`, first compare the Callgrind counts of `int` and `loop` with the control's: a small edit to one arm can cost 10% to 20% more instructions in all of them.
- Screen a candidate on the workloads it targets, then run the whole tuning set before it lands.

## An engine change lands only through the gate

1. Every variant builds.
2. The conformance, differential and agent-task runs lose no passing test.
3. The headline or at least one workload improves by more than its interval.
4. No workload gets more than 5% slower.

A change with no speed gain lands only if it deletes code or a named next experiment needs it. Every other candidate is dropped and gets a line in the experiment log.

The native code tier is a baseline JIT. It starts as a build variant that covers loops, numbers, properties and calls, and the interpreter runs everything else. It grows one measured step at a time.

## Rules for every change

- The engine never looks at which program it is running. Every optimization is general.
- Numbers stay IEEE-754 doubles with exact JavaScript semantics.
- Tests are never weakened, skipped or reclassified to improve a number.
- Compare each fast path with the generic path it replaces on generated operands. A specialized instruction lands only with that test. Commit it as a `(seed: u64)` test that draws from `std.tape.fresh(seed)`, and run it over a few thousand seeds with `--seeds 0:3000` before sending the patch. A test that takes a `std.Tape` works with `blood test --fuzz`, but the gate's native run refuses it and exits 2.
- Code taken or translated from QuickJS keeps its MIT notice.
- The CLI, the Blood, C and Python embedding APIs and the agent-task harness keep working.
- Prefer removing work to speeding it up.

## Who does what

The coordinator owns the architecture and the shared interfaces, integrates every patch and is the only one who pushes. Work happens on `main`, with no feature branches or pull requests. Every accepted commit goes to both remotes, `origin` (Amp) and `github` (Mvrxel/hemobyte).

Each worker has its own orb and owns the files its assignment names. A worker returns a patch made with `git diff --binary BASE` against the commit it started from, before and after numbers, and a few lines on what it learned, failures included. Workers start no schedules and no workers of their own.

## Commands

```sh
tools/references.sh quickjs quickjs-ng test262
python3 tools/release.py    # writes build/hemobyte
blood test --release --guard --timeout 90
(cd tests/models && blood test --release)    # exhaustive models of the caches; run it when their rules change
python3 tools/conformance.py --engine build/hemobyte
python3 tools/conformance.py --engine build/hemobyte --json build/test262.json test262
python3 tools/differential.py --engine build/hemobyte tests/differential/cases tests/differential/upstream --json build/all.json
python3 tools/agents.py compare qjs hemobyte
python3 -m unittest discover -s tests/cli
```

[Benchmark](benchmark.md) has the command that measures the headline. It compares with `build/qjs-fast` and `build/qjs-ng-fast`; the commands above use the ordinary builds.

At `4a4e3c1` these give 710 passing engine tests; 2,073 pass, 3 fail and 2 unsupported in the smoke suite; 103,956 of 103,970 test262 modes; 410 matches and 26 known differences; five of five agent workflows; and 89 CLI tests. A nonzero exit can mean only the known differences, so compare the results by test name.
