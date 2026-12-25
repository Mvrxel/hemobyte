using Workerd = import "/workerd/workerd.capnp";

const config :Workerd.Config = (
    services = [(name = "test", worker = (
        modules = [
            (name = "test/workerd.js", esModule = embed "workerd.js"),
            (name = "test/cases.mjs", esModule = embed "cases.mjs"),
            (name = "test/check.mjs", esModule = embed "check.mjs"),
            (name = "test/checkpoint.mjs", esModule = embed "checkpoint.mjs"),
            (name = "test/save.mjs", esModule = embed "save.mjs"),
            (name = "test/session.mjs", esModule = embed "session.mjs"),
            (name = "src/worker.js", esModule = embed "../src/worker.js"),
            (name = "src/sandbox.js", esModule = embed "../src/sandbox.js"),
            (name = "src/session.js", esModule = embed "../src/session.js"),
            (name = "src/late.js", esModule = embed "../src/late.js"),
            (name = "src/save.js", esModule = embed "../src/save.js"),
            (name = "hemobyte.wasm", wasm = embed "../hemobyte.wasm"),
            (name = "intl.wasm", wasm = embed "../intl.wasm"),
        ],
        compatibilityDate = "2026-12-01",
    ))],
);
