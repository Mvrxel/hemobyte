# Does the code that a model writes work the first time?

An agent in code mode writes one script and runs it once. If the engine lacks something that the model expected, the user waits for a second try or gets a wrong answer. This benchmark counts how often that happens: typical requests, one script for each, five command lines, one try.

RESULTS

## How it is made

**The requests** are in [`bench/agents/tasks/`](../bench/agents/tasks). [`plan.json`](../bench/agents/plan.json) gave each one a field of work, such as customer support or travel, and a kind of request, such as deadlines or amounts of money, before any of them existed. Claude Opus 5.6 then wrote them from [this brief](../bench/agents/authors.md): what the person asks, the tools with their types, the data, and what a right result contains. The brief asks for ordinary requests and mentions no engine and no language feature.

**The scripts** come from Claude Opus 5.6 as well, in other conversations. The author of a script saw [a system prompt](../bench/agents/prompt.md), the types of the tools and the request, and neither the data nor the expected result. The part of the prompt that says what code may use follows the description of the `exec` tool in [OpenAI's Codex](https://github.com/openai/codex/blob/e8bc202b80b2866430bbbc45fae4bceafd507b9f/codex-rs/code-mode-protocol/src/description.rs): "Runs raw JavaScript -- no Node, no file system, no network access, no console." We left out its line that names V8, and a script gives its result with `return`. Authors could not run anything, and nobody changed a script.

**The run** puts [one host](../bench/agents/host.js) in JavaScript in front of each script, with the tools, a fixed clock, timers that move that clock, and the time zone UTC. Every engine gets the same text as a file and no option, except for the row that says so. **Node decides what is right.** A result that differs from Node's gets a second look that does not know the engines. The [rules](../bench/agents/rules.md), all tasks and all scripts were frozen before the first script ran, Node included. [`tasks.sha256`](../bench/agents/tasks.sha256) has their digests.

## What to keep in mind

- **One model wrote the requests and the scripts.** Other models use other parts of the language, and real users ask in more ways.
- **One conversation held about ten scripts.** Each request came with its own complete prompt, and the author was told to take each by itself. It still saw the others.
- **The authors ran as subagents in a checkout of this repository.** Their prompt named no engine and they were told to open no other file, but they could see the names of its top directories.
- **Node is the measure**, so a script that misunderstands the request the same way everywhere counts as right.
- The host is JavaScript and runs in the engine that is tested. In a product the host is native code.

## Run it again

```sh
tools/references.sh quickjs quickjs-ng
python3 tools/release.py -o build/hemobyte
python3 tools/first_try.py run --out build/first-try.json --names \
    --engine node=node --engine hemobyte=build/hemobyte --engine quickjs=build/qjs \
    --engine 'quickjs --experimental=build/qjs --experimental' --engine quickjs-ng=build/qjs-ng
```

`run` refuses to start when a file differs from the frozen one. `report build/first-try.json --names` prints the tables again with each script that is not right.
