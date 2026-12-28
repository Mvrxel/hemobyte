# hemobyte docs

Run JavaScript inside your own program. Give a script a few functions, set a budget, and decide which writes can go through.

**New here?** [Run your first script](quickstart.md), then [approve a write](approvals.md).

## Do a task

| I want to | Guide |
| --- | --- |
| try it from my coding agent | [Start with an agent](quickstart.md#start-with-an-agent) |
| give the model in my harness one tool that runs scripts | [Add a code mode](harness.md) |
| ask a person before a write, or repair a failed script | [Approve a write](approvals.md) |
| keep variables from one piece of code to the next | [Sessions](typescript.md#run-one-cell-after-another) |
| run hostile code | [A process of its own](../examples/supervised/README.md) |
| run a JavaScript file in the terminal | [Command line](quickstart.md#command-line) |
| update from 0.2.0 | [Migrate](migrate.md) |

## Look something up

| Host | Reference |
| --- | --- |
| TypeScript and JavaScript, Node 22+ | [Sandbox](typescript.md), [Vm](vm.md) |
| Cloudflare Workers | [Workers](workers.md) |
| Python 3.11+, Linux x86-64, glibc 2.36+ | [Python](python.md) |
| C | [Guide](../examples/c_host/README.md), [reference](c-reference.md) |
| Blood | [Guide](../examples/embed/README.md), [async tools](../examples/async_host/README.md) |

All hosts share the [checkpoint rules](checkpoint.md). [Release notes](../CHANGELOG.md) list what changed.

## Check the evidence

- [First-try results](first-try.md): what worked in 300 scripts from one model
- [Benchmarks](benchmark.md) and [which workloads we tuned on](speed.md)
- [Conformance](conformance.md), [differential tests](differential.md), [reference engines](references.md) and [how to interpret disagreements](oracles.md)

## Work on the engine

- [How it works and how to test it](engine.md), [contributing bug fixes](../CONTRIBUTING.md)
- [Release builds](release.md), [profiling](profiling.md), [machine code](native-tier.md), [publishing](publishing.md)
- [Agent tasks](agents.md), the benchmark programs that use the engine
- [Fewer locales](intl-subset.md), [number formatting](intl-number.md), [collation](intl-collator.md)
