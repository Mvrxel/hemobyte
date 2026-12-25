// QuickJS and QuickJS-NG through their C API, as a host for scripts that it does not trust would set them up.
#include "host.h"
#include <malloc.h>
#include <quickjs.h>
#include <stdlib.h>
#include <string.h>

typedef struct { JSValue resolve, reject, args; uint32_t tool; bool open; } Call;
struct Run {
    JSRuntime *rt;
    JSContext *ctx;
    JSValue promise;
    const char *text;           // What the last event lent to the host.
    Call *calls;
    uint32_t count, room, taken;
    uint64_t polls;
    volatile bool stop;
};

static Limits limits;
static JSRuntime *kept;         // With "prepared", one runtime serves all runs, and each run still gets a new context.
static Run *volatile newest;

#ifdef QUICKJS_NG
const char *engine_name = "qjs-ng";
typedef JSContext *Interrupted;
#else
const char *engine_name = "qjs";
typedef JSRuntime *Interrupted;
#endif

static bool out_of_steps(const Run *run) { return limits.steps && run->polls > limits.steps / 10000; }

// The engine asks once per 10,000 calls and jumps back.
static int interrupted(Interrupted unused, void *opaque) {
    Run *run = opaque;
    (void)unused;
    run->polls++;
    return run->stop || out_of_steps(run);
}

static JSRuntime *make_runtime(void) {
    JSRuntime *rt = JS_NewRuntime();
    if (!rt) host_die("no runtime");
    JS_SetMemoryLimit(rt, limits.memory);
    JS_SetMaxStackSize(rt, 256 * 1024);
    // A run is short and its memory is freed after it, so looking for cycles from 256 kB on, the default, costs up to 7%.
    JS_SetGCThreshold(rt, limits.memory / 4);
    return rt;
}

// The standard library of an agent's script: what JS_NewContext adds. Nothing in it reaches a file, the network or another run.
static JSContext *make_context(JSRuntime *rt) {
    JSContext *ctx = JS_NewContextRaw(rt);
    if (!ctx || JS_AddIntrinsicBaseObjects(ctx) || JS_AddIntrinsicDate(ctx) || JS_AddIntrinsicEval(ctx)
#ifndef QUICKJS_NG
        || JS_AddIntrinsicStringNormalize(ctx)
#endif
        || JS_AddIntrinsicRegExp(ctx) || JS_AddIntrinsicJSON(ctx) || JS_AddIntrinsicProxy(ctx) || JS_AddIntrinsicMapSet(ctx)
        || JS_AddIntrinsicTypedArrays(ctx) || JS_AddIntrinsicPromise(ctx) || JS_AddIntrinsicWeakRef(ctx))
        host_die("no context");
    return ctx;
}

static JSValue argument(JSContext *ctx, int argc, JSValueConst *argv) {
    return argc ? JS_JSONStringify(ctx, argv[0], JS_UNDEFINED, JS_UNDEFINED) : JS_NewString(ctx, "");
}

static JSValue call_tool(JSContext *ctx, JSValueConst self, int argc, JSValueConst *argv, int tool) {
    (void)self;
    Run *run = JS_GetContextOpaque(ctx);
    JSValue args = argument(ctx, argc, argv);
    if (JS_IsException(args)) return args;
    JSValue settle[2], promise = JS_NewPromiseCapability(ctx, settle);
    if (JS_IsException(promise)) { JS_FreeValue(ctx, args); return promise; }
    if (run->count == run->room) run->calls = realloc(run->calls, (run->room = run->room * 2 + 8) * sizeof *run->calls);
    run->calls[run->count++] = (Call){settle[0], settle[1], args, (uint32_t)tool, true};
    return promise;
}

static JSValue call_sync(JSContext *ctx, JSValueConst self, int argc, JSValueConst *argv, int tool) {
    (void)self;
    JSValue json = argument(ctx, argc, argv);
    if (JS_IsException(json)) return json;
    Text args;
    args.data = JS_ToCStringLen(ctx, &args.len, json);
    JS_FreeValue(ctx, json);
    if (!args.data) return JS_EXCEPTION;
    bool reject;
    Text reply = host_sync((uint32_t)tool, args, &reject);
    JS_FreeCString(ctx, args.data);
    JSValue value = JS_ParseJSON(ctx, reply.data, reply.len, "reply");
    return reject ? JS_Throw(ctx, value) : value;
}

void engine_open(const Task *task, const Limits *given) {
    (void)task;
    limits = *given;
    // Otherwise glibc returns memory to the kernel after a run and asks for it again in the next, up to 20% of the time.
    mallopt(M_MMAP_THRESHOLD, 32 << 20);
    mallopt(M_TRIM_THRESHOLD, 64 << 20);
    if (limits.prepared) kept = make_runtime();
}

void engine_close(void) { if (kept) JS_FreeRuntime(kept); }
void engine_enter(void) {}
void engine_leave(void) {}

Run *run_idle(const Task *task) {
    Run *run = calloc(1, sizeof *run);
    newest = run;
    run->rt = kept ? kept : make_runtime();
    JS_SetInterruptHandler(run->rt, interrupted, run);
    JSContext *ctx = run->ctx = make_context(run->rt);
    JS_SetContextOpaque(ctx, run);
    JSValue global = JS_GetGlobalObject(ctx);
    for (uint32_t i = 0; i < task->tool_count; i++) {
        const Tool *tool = &task->tools[i];
        JS_SetPropertyStr(ctx, global, tool->name.data,
                          JS_NewCFunctionMagic(ctx, tool->sync ? call_sync : call_tool, tool->name.data, 1, JS_CFUNC_generic_magic, (int)i));
    }
    JS_FreeValue(ctx, global);
    run->promise = JS_UNDEFINED;
    return run;
}

Run *run_start(const Task *task, Text source) {
    Run *run = run_idle(task);
    JSContext *ctx = run->ctx;
    // The script is one async function. It is the only statement of a program, so it is also the program's value.
    JSValue script = JS_Eval(ctx, source.data, source.len, "task.js", JS_EVAL_TYPE_GLOBAL);
    if (JS_IsException(script)) { run->promise = script; return run; }
    JSValue input = JS_ParseJSON(ctx, task->input.data, task->input.len, "input");
    run->promise = JS_IsException(input) ? input : JS_Call(ctx, script, JS_UNDEFINED, 1, (JSValueConst *)&input);
    JS_FreeValue(ctx, input);
    JS_FreeValue(ctx, script);
    return run;
}

static Event lend(Run *run, EventKind kind, JSValue value, uint32_t tool, uint32_t ticket) {
    JSContext *ctx = run->ctx;
    Event e = {.kind = kind, .tool = tool, .ticket = ticket};
    if (run->text) JS_FreeCString(ctx, run->text);
    e.text.data = run->text = JS_ToCStringLen(ctx, &e.text.len, value);
    if (!run->text) { JS_FreeValue(ctx, JS_GetException(ctx)); e.text = (Text){"", 0}; }
    JS_FreeValue(ctx, value);
    return e;
}

// QuickJS gives no typed reason, so the host says which of its own limits stopped the run. The place is in the stack's text.
static Event failed(Run *run, JSValue error) {
    JSContext *ctx = run->ctx;
    uint32_t line = 0, column = 0;
    const char *stack = NULL;
    if (JS_IsObject(error)) {
        JSValue text = JS_GetPropertyStr(ctx, error, "stack");
        if ((stack = JS_ToCString(ctx, text))) {
            const char *at = strstr(stack, "task.js:");
            if (at) { char *end; line = (uint32_t)strtoul(at + 8, &end, 10); if (*end == ':') column = (uint32_t)strtoul(end + 1, NULL, 10); }
            JS_FreeCString(ctx, stack);
        }
        JS_FreeValue(ctx, text);
    }
    Event e = lend(run, EVENT_FAILED, error, 0, 0);
    e.failure = run->stop ? "cancelled" : out_of_steps(run) ? "steps" : "script";
    e.line = line;
    e.column = column;
    return e;
}

Event run_next(Run *run) {
    JSContext *ctx = run->ctx, *other;
    if (JS_IsException(run->promise)) { run->promise = JS_UNDEFINED; return failed(run, JS_GetException(ctx)); }
    for (;;) {
        int more = JS_ExecutePendingJob(run->rt, &other);
        if (more < 0) return failed(run, JS_GetException(ctx));
        if (!more) break;
    }
    if (run->taken < run->count) {
        Call *call = &run->calls[run->taken];
        JSValue args = call->args;
        call->args = JS_UNDEFINED;
        return lend(run, EVENT_CALL, args, call->tool, run->taken++);
    }
    JSPromiseStateEnum state = JS_PromiseState(ctx, run->promise);
    if (state == JS_PROMISE_PENDING) return (Event){.kind = EVENT_WAITING};
    JSValue answer = JS_PromiseResult(ctx, run->promise);
    if (state == JS_PROMISE_REJECTED) return failed(run, answer);
    JSValue json = JS_JSONStringify(ctx, answer, JS_UNDEFINED, JS_UNDEFINED);
    JS_FreeValue(ctx, answer);
    if (JS_IsException(json)) return failed(run, JS_GetException(ctx));
    return lend(run, EVENT_DONE, json, 0, 0);
}

void run_reply(Run *run, uint32_t ticket, bool reject, Text json) {
    JSContext *ctx = run->ctx;
    Call *call = &run->calls[ticket];
    JSValue value = JS_ParseJSON(ctx, json.data, json.len, "reply");
    if (JS_IsException(value)) { value = JS_GetException(ctx); reject = true; }
    JS_FreeValue(ctx, JS_Call(ctx, reject ? call->reject : call->resolve, JS_UNDEFINED, 1, (JSValueConst *)&value));
    JS_FreeValue(ctx, value);
    JS_FreeValue(ctx, call->resolve);
    JS_FreeValue(ctx, call->reject);
    call->open = false;
}

void run_free(Run *run) {
    JSContext *ctx = run->ctx;
    if (run->text) JS_FreeCString(ctx, run->text);
    for (uint32_t i = 0; i < run->count; i++) if (run->calls[i].open) {
        JS_FreeValue(ctx, run->calls[i].resolve);
        JS_FreeValue(ctx, run->calls[i].reject);
        JS_FreeValue(ctx, run->calls[i].args);
    }
    JS_FreeValue(ctx, run->promise);
    JS_FreeContext(ctx);
    // A kept runtime collects the cycles that a run leaves when it reaches its threshold.
    if (!kept) JS_FreeRuntime(run->rt);
    free(run->calls);
    free(run);
}

bool run_interrupt(void) { return newest->stop = true; }
