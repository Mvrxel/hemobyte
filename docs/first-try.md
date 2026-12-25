# Does the code that a model writes work the first time?

An agent in code mode writes one script and runs it once. If the engine lacks something that the model expected, the user waits for a second try or gets a wrong answer. This benchmark counts how often that happens: 300 typical requests, one script for each, one try, on Node, hemobyte and three QuickJS command lines.

**hemobyte ran 299 of 300 scripts right on the first try. QuickJS and QuickJS-NG ran 275, and QuickJS with `--experimental` 287.** All but one of the scripts that fail there format or sort something for people to read, or work with time zones.

| Right on the first try | Full prompt, 200 scripts | Short prompt, 100 scripts | All 300 |
|---|---:|---:|---:|
| Node 26.15.1, which decides what is right | 200 | 100 | 300 |
| **hemobyte** `29a72cc` | **199** (99.5%) | **100** (100%) | **299** (99.7%) |
| QuickJS `--experimental` | 195 (97.5%) | 92 (92%) | 287 (95.7%) |
| QuickJS | 187 (93.5%) | 88 (88%) | 275 (91.7%) |
| QuickJS-NG | 187 (93.5%) | 88 (88%) | 275 (91.7%) |
| *Later run:* hemobyte npm package `004a955` | 199 (99.5%) | 100 (100%) | 299 (99.7%) |

All rows but the last are the first run on the frozen files. The hemobyte in it is the command line program with all of `Intl` and `Temporal`, built from commit `29a72cc`.

**The npm package gave the same result as the command line program on every script.** We ran the same files through it once, after we knew the results of the first run. It is the engine as WebAssembly in Node, with the default options of `Sandbox`, built from commit `004a955`.

## Why scripts failed

| Cause | hemobyte | QuickJS and QuickJS-NG, each | QuickJS `--experimental` |
|---|---:|---:|---:|
| There is no `Intl` | | 16 | |
| Dates, amounts or a sorted list come out in another form than the script asks for | | 8 | 5 |
| A time zone counts as UTC, without an error | | | 7 |
| A BigInt of more than 1,048,575 bits | 1 | 1 | 1 |
| **All** | **1** | **25** | **13** |

**Many failures are silent.** 8 of the 25 failures in QuickJS and 10 of the 13 with `--experimental` gave a wrong result and no sign of an error. With `--experimental`, one script offered [interview times](../bench/agents/tasks/187/task.json) that were an hour off. In QuickJS, another sent [emails](../bench/agents/tasks/235/task.json) that name the deadline as "04/22/2026, 04/22/2026".

**The script that failed in hemobyte** ([259](../bench/agents/tasks/259/script.js)) looks for the invoices that add up to a payment. It shifts a BigInt by the amount in cents, which needs more bits than hemobyte allows. All three QuickJS rows fail there too, at the same limit of 1,048,575 bits. We keep the limit: no other script of the 300 uses a BigInt at all.

**No script used a global or a built-in method that hemobyte lacks.** Nobody told the authors with the short prompt that there is no Node, and still none of the 300 scripts used `Buffer`, `fetch`, `URL`, `structuredClone` or `console`.

**The second look** changed 1 verdict for hemobyte, 5 for QuickJS `--experimental` and 3 each for the other two. hemobyte's was a comma instead of "at" between a date and a time. [Every verdict](../bench/agents/tasks-second-look.json) has its reason. Without the second look the numbers are 298, 282, 272 and 272.

## How it is made

**The requests** are in [`bench/agents/tasks/`](../bench/agents/tasks). [`plan.json`](../bench/agents/plan.json) gave each one a field of work, such as customer support or travel, and a kind of request, such as deadlines or amounts of money, before any of them existed. Claude Opus 5.6 then wrote them from [this brief](../bench/agents/authors.md): what the person asks, the tools with their types, the data, and what a right result contains. The brief asks for ordinary requests and mentions no engine and no language feature.

**The scripts** come from Claude Opus 5.6 as well, in other conversations. The author of a script saw a system prompt, the types of the tools and the request, and neither the data nor the expected result. Authors could not run anything, and nobody changed a script.

**Two system prompts** show how much the instructions matter. The plan gave 200 requests [the full prompt](../bench/agents/prompt.md) and 100 [a short one](../bench/agents/prompt-short.md) before any request was written. What the full prompt says about code follows the description of the `exec` tool in [OpenAI's Codex](https://github.com/openai/codex/blob/e8bc202b80b2866430bbbc45fae4bceafd507b9f/codex-rs/code-mode-protocol/src/description.rs): "Runs raw JavaScript -- no Node, no file system, no network access, no console." We left out its line that names V8, and a script gives its result with `return`. The short prompt leaves out that quoted sentence and the list of global helpers, so its authors do not learn what is missing.

**The run** puts [one host](../bench/agents/host.js) in JavaScript in front of each script, with the tools, a fixed clock, timers that move that clock, and the time zone UTC. Every engine gets the same text as a file and no option, except for the row that says so. **Node decides what is right.** A result that differs from Node's gets a second look that does not know the engines. The [rules](../bench/agents/rules.md), all tasks and all scripts were frozen before the first script ran, Node included. [`tasks.sha256`](../bench/agents/tasks.sha256) has their digests.

## What to keep in mind

- **One model wrote the requests and the scripts.** Other models use other parts of the language, and real users ask in more ways.
- **One subagent wrote ten scripts**, at the highest effort setting that we use. Each request came with its own complete prompt, and [the instructions](../bench/agents/writers.md) said to take each by itself. The subagent still saw the other nine, all with the same prompt.
- **The authors ran as subagents in a checkout of this repository.** Their prompt named no engine and they were told to open no other file, but they could see the names of its top directories.
- **Node is the measure**, so a script that misunderstands the request the same way everywhere counts as right.
- **The prompt does not say that `Intl` may be missing.** A product on QuickJS could say so, or load a library for dates, and some of these scripts would then work.
- **300 scripts are a sample.** 299 of 300 fits a true rate between about 98% and 99.9%, and 275 of 300 one between about 88% and 94%.
- **A pilot of 30 other scripts came first**, in [`bench/agents/pilot/`](../bench/agents/pilot). hemobyte ran all 30 right and each of the three others 29. They are not in the numbers above. The rules changed after it, so `run --set pilot` refuses to start.
- **The host is JavaScript and runs in the engine that is tested.** In a product the host is native code. The npm package too got the host, the tools and the script as one text, so its row does not test how `Sandbox` passes calls to the tools of a Node program. [`npm.mjs`](../bench/agents/npm.mjs) adds only a last line that waits for the outcome.

## Run it again

```sh
tools/references.sh quickjs quickjs-ng
python3 tools/release.py -o build/hemobyte
python3 tools/first_try.py run --out build/first-try.json --names \
    --engine node=node --engine hemobyte=build/hemobyte --engine quickjs=build/qjs \
    --engine 'quickjs --experimental=build/qjs --experimental' --engine quickjs-ng=build/qjs-ng
```

For the npm package, build it with `tools/wasm.sh` and add `--engine "npm=node $PWD/bench/agents/npm.mjs"`.

`run` refuses to start when a file differs from the frozen one. `report build/first-try.json --names` prints the tables again with each script that is not right.
