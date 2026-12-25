using Workerd = import "/workerd/workerd.capnp";

const config :Workerd.Config = (
    services = [(name = "test", worker = (
        modules = [
            (name = "test/workerd.js", esModule = embed "workerd.js"),
            (name = "test/cases.mjs", esModule = embed "cases.mjs"),
            (name = "src/worker.js", esModule = embed "../src/worker.js"),
            (name = "src/sandbox.js", esModule = embed "../src/sandbox.js"),
            (name = "hemobyte.wasm", wasm = embed "../hemobyte.wasm"),
        ],
        compatibilityDate = "2026-12-01",
    ))],
);
