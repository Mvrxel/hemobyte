using Workerd = import "/workerd/workerd.capnp";

const config :Workerd.Config = (
    services = [(name = "test", worker = (
        modules = [
            (name = "test/workerd.js", esModule = embed "workerd.js"),
            (name = "test/cases.mjs", esModule = embed "cases.mjs"),
            (name = "test/check.mjs", esModule = embed "check.mjs"),
            (name = "test/checkpoint.mjs", esModule = embed "checkpoint.mjs"),
            (name = "test/pause.mjs", esModule = embed "pause.mjs"),
            (name = "test/session.mjs", esModule = embed "session.mjs"),
            (name = "test/state.mjs", esModule = embed "state.mjs"),
            (name = "test/vm.mjs", esModule = embed "vm.mjs"),
            (name = "src/worker.js", esModule = embed "../src/worker.js"),
            (name = "src/worker-vm.js", esModule = embed "../src/worker-vm.js"),
            (name = "src/modules.js", esModule = embed "../src/modules.js"),
            (name = "src/core.js", esModule = embed "../src/core.js"),
            (name = "src/vm.js", esModule = embed "../src/vm.js"),
            (name = "src/sandbox.js", esModule = embed "../src/sandbox.js"),
            (name = "src/session.js", esModule = embed "../src/session.js"),
            (name = "src/late.js", esModule = embed "../src/late.js"),
            (name = "hemobyte.wasm", wasm = embed "../hemobyte.wasm"),
            (name = "intl.wasm", wasm = embed "../intl.wasm"),
            (name = "extras.wasm", wasm = embed "../extras.wasm"),
        ],
        compatibilityDate = "2026-12-01",
    ))],
);
