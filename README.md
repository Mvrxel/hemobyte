# hemobyte

An independent JavaScript engine in [Blood](https://blood-lang.org), targeting QuickJS behavior. MIT licensed. See [progress](PROGRESS.md) for measured coverage and limits.

## Reproduce the build environment

Use a fresh Amp orb or Debian 13 x86-64 with an AVX2-capable CPU, Bash, Git, curl, CA certificates, tar, gzip, coreutils, Python 3 and passwordless sudo for apt. Run from the checkout root:

```sh
.agents/setup
export PATH="$HOME/.local/bin:$PATH"  # already on the orb's PATH
.agents/resume
cat build/machine.json
```

Amp runs the executable setup hook on fresh provisioning and the resume hook on activation. No credentials, shell customization or other environment variables are needed. Setup verifies the upstream Blood installer and x86-64 release archive against pinned SHA-256 values, installs **0.0.22** under `~/.blood`, and exposes `blood` via `~/.local/bin`. Use a clean account: the installer sets this user's default Blood toolchain. Don't set `BLOOD_CPU` for comparisons.

[Debian package pins](tools/debian.lock) cover Clang, LLVM and LLD 19.1.7, build tools, Python 3.13.5, PyYAML 6.0.2, perf, Valgrind, GNU time and hyperfine. Apt resolves transitive dependencies from trixie; missing exact versions fail rather than silently upgrading. [The original orb](docs/orb.json) records compiler builds, base utilities and resource limits. Resume prints differences and writes the local record, without making a different machine look equivalent. The initial machine had 60 GiB free and no swap. Two logical CPUs share one physical core and the workload has a 3 GiB cgroup limit. Don't benchmark during builds or other runs.

Setup creates a temporary package with `blood new`, runs `blood test` and `blood run`, compiles a C smoke test with `clang-19 -O3`, runs it under Valgrind and checks the measurement tools. Rerun setup to verify a warm environment. `perf stat -e task-clock true` probes software counter access. Use Callgrind when hardware counters are unavailable. See `blood guide` and `blood guide std` for the pinned language and library reference.

## Check the engine

The engine is a Blood package with no host capabilities. Run `blood test --release` inside `engine/` to exercise the parser, register bytecode compiler, heap, property model and primitive operations. There is no runnable CLI on this revision yet. `tools/unicode.py` regenerates the regexp case tables from the pinned Unicode 17.0 files ([license](docs/unicode-license.txt)).

Run `tools/references.sh` to build [the reference engines](docs/references.md). The [conformance runner](docs/conformance.md), [differential checks](docs/differential.md) and [benchmark harness](docs/benchmark.md) take an executable path, so the same workloads can target a candidate or a saved build. See [measured results](results/README.md) for the first baseline.

The [agent harness](docs/agents.md) runs five JavaScript workflows and checks every tool call, argument, write and final answer. After building the references, try:

```sh
python3 tools/agents.py list
python3 tools/agents.py run qjs --task quotes
python3 tools/agents.py compare qjs qjs-ng psychoscript --json build/agents.json
```
