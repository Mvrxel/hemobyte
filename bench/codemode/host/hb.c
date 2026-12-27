// hemobyte through the C API of examples/c_host, used as its README says.
#include "host.h"
#include "hemobyte.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

struct Run { uint64_t handle, attempt; char *data; size_t room; char failure[32]; };

const char *engine_name = "hb-c";
static hbc_Profile profile;
static const Task *served;                  // Set if one of its tools is synchronous.
static char tools[4096];
static size_t tools_len;
static uint64_t program;
static bool prepared;
static volatile uint64_t newest;

#define BYTES(t) (const uint8_t *)(t).data, (t).len

static void check(bool ok, const char *what) {
    if (blood_last_trap_code() || !ok) host_die("%s, trap %d", what, (int)blood_last_trap_code());
}

// Every call comes here first. A synchronous tool returns its value, and the others go through hb_next.
static hbc_Answer at_once(uint8_t *host, uint32_t tool, const uint8_t *args, size_t len, bool read) {
    (void)host, (void)read;
    if (!served->tools[tool].sync) return (hbc_Answer){.kind = hbc_AnswerKind_Later};
    bool reject;
    Text reply = host_sync(tool, (Text){(const char *)args + 1, len - 2}, &reject);     // The one argument of the list.
    return (hbc_Answer){reject ? hbc_AnswerKind_Throw : hbc_AnswerKind_Return, (const uint8_t *)reply.data, reply.len};
}

void engine_open(const Task *task, const Limits *limits) {
    check(blood_thread_enter() == 0, "blood_thread_enter");
    // Agents' replies are larger than the API's defaults allow. The Blood host has the same limits.
    profile = hb_default_profile();
    profile.source_bytes = profile.manifest_bytes = 1 << 20;
    profile.json_bytes = profile.options.limits.data_bytes = 16 << 20;
    profile.options.limits.data_nodes = 1000000;
    profile.options.limits.data_depth = 64;
    profile.options.limits.max_calls = profile.options.limits.pending_calls = 1000;
    profile.options.limits.stack_slots = 65536;
    profile.options.limits.native_depth = 200;
    profile.options.limits.steps = limits->steps;
    profile.options.limits.memory_bytes = limits->memory;
    for (uint32_t i = 0; i < task->tool_count; i++) if (task->tools[i].sync) served = task;
    size_t n = 0;
    tools[n++] = '[';
    for (uint32_t i = 0; i < task->tool_count; i++) n += (size_t)snprintf(tools + n, sizeof tools - n, "%s\"%s\"", i ? "," : "", task->tools[i].name.data);
    tools[n++] = ']';
    tools_len = n;
    prepared = limits->prepared;
    if (!prepared) return;
    // Every run gets a copy of this realm and compiles its own script there.
    const char manifest[] = "{\"entry\":\"task\",\"export\":\"run\",\"modules\":{\"task\":"
        "\"export const run = ({ source, input }) => (0, eval)(source)(input);\"}}";
    hbc_Preparation p = hb_prepare_task_with_profile((const uint8_t *)manifest, sizeof manifest - 1, (const uint8_t *)tools, tools_len, &profile);
    check(p.program, "hb_prepare_task_with_profile");
    program = p.program;
}

void engine_close(void) {
    if (program) hb_release_program(program);
    blood_thread_leave();
}

void engine_enter(void) { check(blood_thread_enter() == 0, "blood_thread_enter"); }
void engine_leave(void) { blood_thread_leave(); }

static size_t quote(char *out, Text text) {
    char *at = out;
    *at++ = '"';
    for (size_t i = 0; i < text.len; i++) {
        unsigned char c = (unsigned char)text.data[i];
        if (c == '"' || c == '\\') { *at++ = '\\'; *at++ = (char)c; }
        else if (c == '\n') { *at++ = '\\'; *at++ = 'n'; }
        else if (c < 32) at += sprintf(at, "\\u%04x", c);
        else *at++ = (char)c;
    }
    *at++ = '"';
    return (size_t)(at - out);
}

Run *run_start(const Task *task, Text source) {
    Run *run = calloc(1, sizeof *run);
    run->data = malloc(run->room = 4096);
    newest = run->attempt = hb_new_attempt();
    hbc_RunContext context = {.epoch_ms = 0, .seed = 1, .attempt = run->attempt, .answer = served ? at_once : NULL};
    if (prepared) {
        char *text = malloc(source.len * 6 + task->input.len + 64);
        size_t n = (size_t)sprintf(text, "{\"input\":%s,\"source\":", task->input.data);
        n += quote(text + n, source);
        text[n++] = '}';
        run->handle = hb_start_prepared_with_context(program, (const uint8_t *)text, n, &context);
        free(text);
    } else {
        static const char export[] = "export default ";
        char *text = malloc(sizeof export + source.len);
        memcpy(text, export, sizeof export - 1);
        memcpy(text + sizeof export - 1, source.data, source.len);
        run->handle = hb_start_profile_with_context((const uint8_t *)text, sizeof export - 1 + source.len, BYTES(task->input),
                                                    (const uint8_t *)tools, tools_len, &profile, &context);
        free(text);
    }
    check(run->handle, "start");
    return run;
}

Run *run_idle(const Task *task) { (void)task; return NULL; }     // hb_start always runs a script.

Event run_next(Run *run) {
    uint8_t name[64];
    hbc_Event e;
    for (;;) {
        // One byte stays free for the zero after the text. A message that does not fit stays queued.
        e = hb_next(run->handle, name, sizeof name, (uint8_t *)run->data, run->room - 1);
        check(e.kind != hbc_Kind_Invalid, "hb_next");
        if (e.data_len < run->room) break;
        run->data = realloc(run->data, run->room = e.data_len + 1);
    }
    run->data[e.data_len] = 0;
    Event out = {.text = {run->data, e.data_len}};
    switch (e.kind) {
    case hbc_Kind_Call:
        out.kind = EVENT_CALL;
        out.ticket = e.call;
        out.text = (Text){run->data + 1, e.data_len - 2};     // The one argument of the list.
        out.tool = UINT32_MAX;
        for (const char *at = tools + 2; ; at = strchr(at, ',') + 2) {
            out.tool++;
            if (!memcmp(at, name, e.name_len) && at[e.name_len] == '"') break;
        }
        break;
    case hbc_Kind_Waiting: out.kind = EVENT_WAITING; break;
    case hbc_Kind_Done: out.kind = EVENT_DONE; break;
    default:
        // The API names the failure and gives a message as a JSON string.
        out.kind = EVENT_FAILED;
        snprintf(run->failure, sizeof run->failure, "%.*s", (int)e.name_len, name);
        out.failure = run->failure;
        out.line = e.line;
        out.column = e.column;
    }
    return out;
}

void run_reply(Run *run, uint32_t ticket, bool reject, Text json) {
    bool accepted = hb_reply(run->handle, ticket, reject, BYTES(json));
    check(true, "hb_reply");
    if (!accepted) host_die("hb_reply refuses a reply of %zu bytes", json.len);
}

void run_free(Run *run) {
    check(hb_release(run->handle), "hb_release");
    free(run->data);
    free(run);
}

bool run_interrupt(void) { return hb_interrupt(newest); }
