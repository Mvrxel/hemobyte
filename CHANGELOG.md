# Release notes

## 0.1.0 preview (2026-12-26)

Install from [npm](https://www.npmjs.com/package/hemobyte/v/0.1.0) for Node 22+ and Cloudflare Workers or [PyPI](https://pypi.org/project/hemobyte/0.1.0/) for Python 3.11+ on Linux x86-64 with glibc 2.36+. [Download the CLI](https://github.com/Mvrxel/hemobyte/releases/tag/v0.1.0) for Linux x64, Linux ARM64 or macOS on Apple silicon. Linux x86-64-v3 also has a separate JIT build. Hosts for Blood and C are available [from source](docs/quickstart.md#build-from-source).

- Give a script tools with step, memory and call limits. Preview writes, approve individual calls and use a checkpoint to resume a failed script.
- Keep state across cells and run scripts with erasable TypeScript syntax. The engine doesn't type-check them.
- Use `hemobyte --version` for the project version. The first line of `--help` still identifies the QuickJS CLI interface for clients such as yt-dlp.

## Before upgrading

Plans, checkpoints, sessions and TypeScript support are experimental. The preview makes no compatibility guarantee across revisions for their APIs, saved records or the C ABI. Keep the header, library and Python wrapper together, and replace both WebAssembly files as a pair.

Keep the original build available for unfinished runs. Finish pending writes there or verify that a copy of the record restores with the new build using mock tools. An unknown checkpoint version is rejected. Session restore replays earlier cells and can fail if limits or behavior change. Never fall back to a fresh run after a restore error without checking which writes already took effect.

See [build and runtime requirements](docs/README.md), [known test262 failures](docs/conformance.md) and [replay rules](docs/checkpoint.md).
