import { Done, Paused, Sandbox, ScriptError, type Tool } from 'hemobyte';
import { Vm, Ref, GuestError, StopError, StateError } from 'hemobyte/vm';
import * as core from 'hemobyte/core';
// @ts-expect-error The main entry does not load the VM.
import { Vm as MainVm } from 'hemobyte';

const read = (id: number) => id;
const tools: Record<string, Tool> = {
    plain: read,
    lookup: { read },
    post: { write: read, readWhen: id => id < 0, approve: true, preview: read },
    send: { idempotent: (key, id) => key + id },
    job: { start: key => key, wait: job => job, cancel: job => job },
    // @ts-expect-error No legacy tools.
    old: { run: read, read: true },
    // @ts-expect-error A tool has one kind.
    both: { read, write: read },
    // @ts-expect-error A job is not a read.
    mixed: { read, start: () => 1, wait: () => 2 },
    // @ts-expect-error A job must have wait.
    incomplete: { start: () => 1 },
};
const box = new Sandbox({ tools, intl: true });
const session = box.session({ tools: {} });
declare const state: Uint8Array, checkpoint: string, error: ScriptError;
for (const result of await Promise.all([box.run(''), box.resume(state, { checkpoint }), session.run(''), session.resume({ checkpoint })])) {
    if (result.status === 'done') {
        result satisfies Done;
        result.unhandled satisfies ScriptError[];
        // @ts-expect-error Script results need narrowing.
        result.value.toFixed();
    } else {
        result satisfies Paused;
        result.value satisfies never;
        result.state satisfies Uint8Array | undefined;
    }
}
const plan = await box.plan('');
if (plan.status === 'planned') {
    plan.writes.map(call => call.id);
    plan.unhandled satisfies ScriptError[];
    // @ts-expect-error A plan's value also needs narrowing.
    plan.value.toFixed();
} else plan satisfies Paused;
// @ts-expect-error Pauses are not failures.
error.code === 'paused';
// @ts-expect-error Only a pause can have state.
error.state;
// @ts-expect-error No callback for unhandled rejections.
box.run('', { unhandled() {} });
// @ts-expect-error A cell has the session's tools.
session.run('', { tools });
// @ts-expect-error Continuing needs a checkpoint.
box.resume(state, {});

declare const module: WebAssembly.Module;
const loaders = { module, extras: () => module, intl: () => module };
new Vm({ intl: false }).eval<Ref>('[]');
new core.Sandbox({ ...loaders, tools });
new core.Vm(loaders);
core.Vm.load(state, loaders).vm satisfies Vm;
core.GuestError satisfies typeof GuestError;
core.StopError satisfies typeof StopError;
core.StateError satisfies typeof StateError;
// @ts-expect-error Main accepts only boolean intl.
new Sandbox({ intl: loaders.intl });
// @ts-expect-error Only core accepts loaders.
new Vm({ module });
// @ts-expect-error The core entry needs modules.
new core.Sandbox();
// @ts-expect-error Missing extras.
new core.Vm({ module });
// @ts-expect-error Missing module.
core.Vm.load(state, { extras: loaders.extras });
