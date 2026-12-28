# hemobyte docs

Run JavaScript inside your own program. Give a script a few functions, set a budget, and decide which writes can go through.

[Run your first script](quickstart.md) · [Approve a write](approvals.md) · [Check the limits](../wasm/README.md#limits)

## Choose a host

The npm and Python packages include the engine. To run JavaScript in a terminal, [download the CLI](https://hemobyte.dev/#downloads). For a native C host, [build from source](quickstart.md#build-from-source).

| Host | What you need to run it |
| --- | --- |
| [TypeScript and JavaScript](quickstart.md#node-and-typescript) | `npm install hemobyte` on Node 22+ |
| [Python](quickstart.md#python) | `pip install hemobyte` on Python 3.11+, Linux x86-64, glibc 2.36+ |
| [Cloudflare Workers](../wasm/README.md#in-a-worker) | The same npm package. Set a step budget even with a timeout. |
| [C](../examples/c_host/README.md) | Native library and the header from the same build |
| [Blood](../examples/embed/README.md) | The [`hb` package](../examples/embed/README.md#add-the-engine-to-your-own-package) and your own `hb.Host` |
| [Command line](quickstart.md#command-line) | Linux x64, Linux ARM64 or macOS on Apple silicon. The [JIT](native-tier.md) is optional on Linux x86-64-v3. |

## Work with agents

- [Give your coding agent the hemobyte skills](quickstart.md#start-with-an-agent) for setup, approvals and recovery.
- [Add a code mode to your harness](harness.md) with the tools of pi, OpenCode, the AI SDK, MCP or LangChain.
- [Approve a write](approvals.md), then [resume from a checkpoint](checkpoint.md).
- [Run cells in a session](../wasm/README.md#run-one-cell-after-another) or [accept TypeScript syntax](../wasm/README.md#run-typescript).
- [Connect asynchronous tools](../examples/async_host/README.md), [run agent tasks](agents.md) or [supervise separate processes](../examples/supervised/README.md).

## Check the evidence

- [First-try results](first-try.md): what worked in 300 scripts from one model.
- [Benchmarks](benchmark.md): how we timed the engines and [which workloads we tuned on](speed.md).
- [Conformance](conformance.md), [differential tests](differential.md), [reference engines](references.md) and [how to interpret disagreements](oracles.md).

## Build and tune

- [Release builds](release.md), [profiling](profiling.md) and the [native tier](native-tier.md).
- [Smaller locale sets](intl-subset.md), [number formatting](intl-number.md) and [collation coverage](intl-collator.md).
- [Migrate from 0.2.0 to 0.3.0](migrate.md), [preview compatibility](../CHANGELOG.md) and [contributing bug fixes](../CONTRIBUTING.md).
