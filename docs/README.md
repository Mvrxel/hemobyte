# hemobyte docs

Run JavaScript inside your own program. Give a script a few functions, set a budget, and decide which writes can go through.

[Run your first script](quickstart.md) · [Approve a refund](refunds.md) · [Check the limits](../wasm/README.md#limits)

## Choose a host

The build instructions target **Debian 13 on x86-64 with AVX2** and Blood 0.0.23. Once built, the WebAssembly package needs neither Blood nor a native compiler at runtime.

| Host | What you need to run it |
| --- | --- |
| [TypeScript and JavaScript](../wasm/README.md) | Node 22+ and both `.wasm` files |
| [Cloudflare Workers](../wasm/README.md#in-a-worker) | The same package, tested in local `workerd`. Set a step budget even with a timeout. |
| [Python](../examples/c_host/README.md#run-a-script-from-python) | Python 3.11+, `sandbox.py` and the matching native library |
| [C](../examples/c_host/README.md) | Native library and the header from the same build |
| [Blood](../examples/embed/README.md) | The `hemobyte` dependency and your own `hb.Host` |
| [Command line](quickstart.md#command-line) | The native shell. The [x86-64 JIT](native-tier.md) is optional and built separately. |

## Work with agents

- [Plan and approve a write](refunds.md), then [resume from a checkpoint](checkpoint.md).
- [Run cells in a session](../wasm/README.md#run-one-cell-after-another) or [accept TypeScript syntax](../wasm/README.md#run-typescript).
- [Connect asynchronous tools](../examples/async_host/README.md), [run agent tasks](agents.md) or [supervise separate processes](../examples/supervised/README.md).

## Check the evidence

- [First-try results](first-try.md): what worked in 300 scripts from one model.
- [Benchmarks](benchmark.md): how we timed the engines and [which workloads we tuned on](speed.md).
- [Conformance](conformance.md), [differential tests](differential.md), [reference engines](references.md) and [how to interpret disagreements](oracles.md).

## Build and tune

- [Release builds](release.md), [profiling](profiling.md) and the [native tier](native-tier.md).
- [Smaller locale sets](intl-subset.md), [number formatting](intl-number.md) and [collation coverage](intl-collator.md).
- [Preview compatibility](../CHANGELOG.md) and [contributing bug fixes](../CONTRIBUTING.md).
