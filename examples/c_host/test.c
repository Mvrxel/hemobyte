#include "hemobyte.h"
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define BYTES(s) (const uint8_t *)(s), sizeof(s) - 1
#define CHECK(expr) do { if (!(expr) || blood_last_trap_code()) { \
    fprintf(stderr, "line %d: %s, trap %d\n", __LINE__, #expr, blood_last_trap_code()); \
    exit(1); \
} } while (0)

static uint64_t start(const char *source) {
    uint64_t h = hb_start((const uint8_t *)source, strlen(source), BYTES("null"), BYTES("[\"ask\"]"));
    CHECK(h != 0);
    return h;
}

static uint32_t expect(uint64_t h, hbc_Kind kind, const char *name, const char *json) {
    uint8_t n[64], d[2048];
    hbc_Event e = hb_next(h, n, sizeof n, d, sizeof d);
    CHECK(e.kind == kind && (e.call != 0) == (kind == hbc_Kind_Call));
    CHECK(e.name_len == strlen(name) && !memcmp(n, name, e.name_len));
    if (json) CHECK(e.data_len == strlen(json) && !memcmp(d, json, e.data_len));
    else CHECK(e.data_len > 2 && e.data_len <= sizeof d);
    return e.call;
}

static void *other_thread(void *p) {
    CHECK(blood_thread_enter() == 0);
    uint64_t h = *(uint64_t *)p;
    expect(h, hbc_Kind_Invalid, "", "");
    CHECK(!hb_cancel(h));
    CHECK(!hb_release(h));
    CHECK(!hb_start_prepared(h, BYTES("0")));
    CHECK(!hb_release_program(h));
    CHECK(!hb_effective_limits(h).steps);
    blood_thread_leave();
    return NULL;
}

static void ownership(void) {
    uint8_t source[] = "export default x => ask(x)";
    uint8_t input[] = "\"π\"";
    uint64_t h = hb_start(BYTES(source), BYTES(input), BYTES("[\"ask\"]"));
    CHECK(h != 0);
    memset(source, 0, sizeof source);
    memset(input, 0, sizeof input);
    pthread_t t;
    CHECK(!pthread_create(&t, NULL, other_thread, &h));
    CHECK(!pthread_join(t, NULL));
    hbc_Event size = hb_next(h, NULL, 0, NULL, 0);
    CHECK(size.kind == hbc_Kind_Call && size.name_len == 3 && size.data_len == 6);
    uint8_t name[3] = {1}, data[6] = {2};
    CHECK(hb_next(h, name, 2, data, 6).call == size.call);
    CHECK(hb_next(h, name, 3, data, 5).call == size.call);
    CHECK(name[0] == 1 && data[0] == 2);
    CHECK(!hb_reply(h, size.call, false, BYTES("0")));
    CHECK(hb_next(h, name, 3, data, 6).call == size.call);
    expect(h, hbc_Kind_Waiting, "", "");
    CHECK(!hb_reply(h, size.call, false, BYTES("{")));
    CHECK(hb_reply(h, size.call, false, BYTES("17")));
    CHECK(!hb_reply(h, size.call, false, BYTES("42")));
    CHECK(!hb_cancel(h));
    expect(h, hbc_Kind_Done, "", "17");
    expect(h, hbc_Kind_Closed, "", "");
    CHECK(hb_release(h));
    CHECK(!memcmp(name, "ask", 3) && !memcmp(data, "[\"π\"]", 6));
}

static void settle(void) {
    uint64_t h = start("export default () => Promise.all([ask(1), ask(2).catch(e => e)])");
    uint32_t a = expect(h, hbc_Kind_Call, "ask", "[1]");
    uint32_t b = expect(h, hbc_Kind_Call, "ask", "[2]");
    CHECK(hb_reply(h, b, true, BYTES("\"denied\"")));
    CHECK(!hb_reply(h, b, false, BYTES("99")));
    expect(h, hbc_Kind_Waiting, "", "");
    CHECK(hb_reply(h, a, false, BYTES("7")));
    expect(h, hbc_Kind_Done, "", "[7,\"denied\"]");
    CHECK(hb_release(h));

    h = start("export default () => Promise.race([ask(1), ask(2)])");
    a = expect(h, hbc_Kind_Call, "ask", "[1]");
    CHECK(hb_reply(h, a, false, BYTES("9")));
    expect(h, hbc_Kind_Done, "", "9");
    CHECK(hb_release(h));
}

/* Everyday scripts pass undefined, dates, NaN and class instances around. */
static void json_rules(void) {
    uint64_t h = start("export default () => { ask({q: 'a', cursor: undefined, since: new Date(0)}); return ask('b', undefined) }");
    expect(h, hbc_Kind_Call, "ask", "[{\"q\":\"a\",\"since\":\"1970-01-01T00:00:00.000Z\"}]");
    uint32_t call = expect(h, hbc_Kind_Call, "ask", "[\"b\",null]");
    CHECK(hb_reply(h, call, false, BYTES("1.0")));
    expect(h, hbc_Kind_Done, "", "1");
    CHECK(hb_release(h));

    h = start("export default async () => { const r = await ask(); class P { x = r.hasOwnProperty('n'); s = `${r}`; #y = 1 }"
              "return { p: new P, own: Object.keys(r), bad: NaN, half: '\\ud800', none: undefined } }");
    call = expect(h, hbc_Kind_Call, "ask", "[]");
    CHECK(hb_reply(h, call, false, BYTES("{\"n\":1,\"__proto__\":2,\"n\":3}")));
    expect(h, hbc_Kind_Done, "", "{\"p\":{\"x\":true,\"s\":\"[object Object]\"},\"own\":[\"n\",\"__proto__\"],\"bad\":null,\"half\":\"\\ud800\"}");
    CHECK(hb_release(h));

    h = start("export default () => {}");
    expect(h, hbc_Kind_Done, "", "null");
    CHECK(hb_release(h));

    h = start("export default () => { try { ask({ list: [{ get total() { return 1 } }] }) } catch (e) { return `${e}` } }");
    expect(h, hbc_Kind_Done, "", "\"TypeError: cannot copy args[0].list[0].total: reading it would call a function\"");
    CHECK(hb_release(h));
}

static void cancelled_and_stale(void) {
    uint64_t old = start("export default () => ask()");
    uint32_t call = expect(old, hbc_Kind_Call, "ask", "[]");
    CHECK(hb_release(old));
    uint64_t h = start("export default () => Promise.all([ask(), ask(2)])");
    CHECK(h != old && expect(h, hbc_Kind_Call, "ask", "[]") == call);
    expect(old, hbc_Kind_Invalid, "", "");
    CHECK(!hb_release(old));
    CHECK(!hb_cancel(old));
    CHECK(!hb_reply(old, call, false, BYTES("1")));
    CHECK(hb_cancel(h));
    CHECK(!hb_cancel(h));
    CHECK(hb_reply(h, call, false, BYTES("1")) && !hb_reply(h, call, false, BYTES("1"))); /* For the record: see hb_checkpoint. */
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    expect(h, hbc_Kind_Closed, "", "");
    CHECK(hb_release(h));
}

static void guest_diagnostics(void) {
    uint64_t h = start("export default () => { throw InternalError('step limit exceeded') }");
    expect(h, hbc_Kind_Failed, "script", "\"InternalError: step limit exceeded\"");
    CHECK(hb_release(h));

    h = start("export default () => { throw 'UnsupportedError: built-in fileName' }");
    expect(h, hbc_Kind_Failed, "script", "\"\\\"UnsupportedError: built-in fileName\\\"\"");
    CHECK(hb_release(h));

    h = start("export default () => ask()");
    uint32_t call = expect(h, hbc_Kind_Call, "ask", "[]");
    CHECK(hb_reply(h, call, true, BYTES("\"call_limit\"")));
    expect(h, hbc_Kind_Failed, "script", "\"\\\"call_limit\\\"\"");
    expect(h, hbc_Kind_Closed, "", "");
    CHECK(hb_release(h));
}

static void failed_at(uint64_t h, const char *json, uint32_t line, uint32_t column) {
    uint8_t n[16], d[256];
    hbc_Event e = hb_next(h, n, sizeof n, d, sizeof d);
    CHECK(e.kind == hbc_Kind_Failed && e.data_len == strlen(json) && !memcmp(d, json, e.data_len));
    CHECK(e.line == line && e.column == column);
    CHECK(hb_release(h));
}

/* The heap can be full in a run and while a program is prepared. A script cannot claim it. */
static void out_of_memory(void) {
    uint8_t name[6], data[2];
    uint64_t h = start("export default () => {\n  const all = []; for (;;) all.push(new Array(1000).fill(1))\n}");
    hbc_Event e = hb_next(h, name, sizeof name, data, sizeof data);
    CHECK(e.kind == hbc_Kind_Failed && !memcmp(name, "memory", 6) && !memcmp(data, "\"\"", 2) && e.line == 2);
    CHECK(hb_release(h));
    h = start("export default () => { throw InternalError('out of memory') }");
    expect(h, hbc_Kind_Failed, "script", "\"InternalError: out of memory\"");
    CHECK(hb_release(h));
    h = start("export default () => { try { const all = []; for (;;) all.push(new Array(1000).fill(1)) } catch { return 1 } }");
    expect(h, hbc_Kind_Done, "", "1");
    CHECK(hb_release(h));

    static char task[1 << 16];
    size_t n = sprintf(task, "{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"export const run = () => [");
    while (n < 30000) n += sprintf(task + n, "f(%zu),", n);
    n += sprintf(task + n, "]\"}}");
    hbc_Profile p = hb_default_profile();
    p.options.limits.memory_bytes = 200000;
    hbc_Preparation prep = hb_prepare_task_with_profile((const uint8_t *)task, n, BYTES("[]"), &p);
    CHECK(!prep.program);
    expect(prep.failure, hbc_Kind_Failed, "memory", "\"\"");
    CHECK(hb_release(prep.failure));
}

/* The kind of the error and what the script may have meant, before and after the event of the failure is read. */
static void details(void) {
    uint8_t text[64];
    const char expected[] = "{\"kind\":\"TypeError\",\"suggestions\":[\"rows.items\"]}";
    uint64_t h = start("export default async () => {\n  const rows = await ask();\n  return rows.itms.length\n}");
    CHECK(!hb_failure(h, text, sizeof text));
    CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "ask", "[]"), false, BYTES("{\"items\":[1]}")));
    text[0] = 'x';
    CHECK(hb_failure(h, text, sizeof expected - 2) == sizeof expected - 1 && text[0] == 'x');
    CHECK(hb_failure(h, NULL, 0) == sizeof expected - 1);
    uint8_t name[16], data[256];
    CHECK(hb_next(h, name, sizeof name, data, sizeof data).line == 3);
    CHECK(hb_failure(h, text, sizeof text) == sizeof expected - 1 && !memcmp(text, expected, sizeof expected - 1));
    CHECK(hb_release(h) && !hb_failure(h, text, sizeof text));
    h = start("export default () => 1");
    CHECK(!hb_failure(h, text, sizeof text) && !hb_unhandled(h, text, sizeof text) && hb_release(h));

    /* Rejections that nobody handled, once the run has ended well. */
    uint8_t list[128];
    const char ignored[] = "[{\"message\":\"Error: no\",\"line\":2,\"column\":6,\"kind\":\"ToolError\",\"suggestions\":[]}]";
    h = start("export default async () => {\n  ask(); await ask(); return 1 }");
    uint32_t first = expect(h, hbc_Kind_Call, "ask", "[]"), second = expect(h, hbc_Kind_Call, "ask", "[]");
    CHECK(hb_fail(h, first, BYTES("no")) && !hb_unhandled(h, list, sizeof list) && hb_reply(h, second, false, BYTES("1")));
    list[0] = 'x';
    CHECK(hb_unhandled(h, list, sizeof ignored - 2) == sizeof ignored - 1 && list[0] == 'x');
    expect(h, hbc_Kind_Done, "", "1");
    CHECK(hb_unhandled(h, list, sizeof list) == sizeof ignored - 1 && !memcmp(list, ignored, sizeof ignored - 1) && hb_release(h));

    h = start("export default () => { Promise.reject(1); return 1n }");
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(!hb_unhandled(h, list, sizeof list) && hb_release(h));
}

/* Where a script failed, and how it sees the failure of a tool. */
static void failures(void) {
    uint64_t h = start("export default async () => {\n  const rows = await ask();\n  return rows.missing.name\n}");
    CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "ask", "[]"), false, BYTES("{}")));
    failed_at(h, "\"TypeError: cannot read property 'name' of undefined\"", 3, 22);
    h = start("const load = async id => {\n  const row = await ask(id);\n  return row.items.length\n};\nexport default () => load(1)");
    CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "ask", "[1]"), false, BYTES("{}")));
    failed_at(h, "\"TypeError: cannot read property 'length' of undefined\"", 3, 19);
    failed_at(start("export default () => {\n  const = 1\n}"), "\"SyntaxError: variable name expected\"", 2, 9);
    failed_at(start("export default () => new Promise(() => {})"), "\"\"", 0, 0);

    const char caught[] = "export default () => ask().catch(e => [e instanceof Error, String(e), typeof e.stack])";
    h = start(caught);
    uint32_t call = expect(h, hbc_Kind_Call, "ask", "[]");
    CHECK(hb_fail(h, call, BYTES("no \"π\"")));
    CHECK(!hb_fail(h, call, BYTES("twice")));
    expect(h, hbc_Kind_Done, "", "[true,\"Error: no \\\"π\\\"\",\"string\"]");
    CHECK(hb_release(h));
    h = start("export default async () => {\n  await ask()\n}");
    CHECK(hb_fail(h, expect(h, hbc_Kind_Call, "ask", "[]"), BYTES("HTTP 404")));
    failed_at(h, "\"Error: HTTP 404\"", 2, 12);
}

/* What a script uses, without running it. */
static void names(void) {
    hbc_Profile p = hb_default_profile();
    const char source[] = "ask(1); export default x => { const y = keep(x); return JSON.stringify([y, fetch]) }", tools[] = "[\"other\",\"keep\",\"ask\"]";
    uint64_t h = hb_names(BYTES(source), BYTES(tools), &p);
    expect(h, hbc_Kind_Done, "", "{\"tools\":[\"ask\",\"keep\"],\"globals\":[\"JSON\",\"fetch\"]}");
    expect(h, hbc_Kind_Closed, "", "");
    CHECK(hb_effective_limits(h).steps == p.options.limits.steps && hb_release(h));
    failed_at(hb_names(BYTES("a;\n  const = 1"), BYTES("[]"), &p), "\"SyntaxError: variable name expected\"", 2, 9);
    h = hb_check(BYTES("ask(1).id;"), BYTES("[{\"name\":\"ask\",\"plain\":true}]"), &p);
    expect(h, hbc_Kind_Done, "", "[]");
    CHECK(hb_release(h));
    h = hb_check(BYTES("a;\n  const = 1"), BYTES("[]"), &p);
    expect(h, hbc_Kind_Done, "", "[{\"severity\":\"error\",\"kind\":\"syntax\",\"message\":\"SyntaxError: variable name expected\",\"line\":2,\"column\":9,\"suggestions\":[]}]");
    CHECK(hb_release(h));
    p.options.limits.steps = 1;
    h = hb_names(BYTES(source), BYTES(tools), &p);
    expect(h, hbc_Kind_Failed, "steps", "\"\"");
    CHECK(hb_release(h));
    CHECK(!hb_names(BYTES(source), BYTES("[1]"), &p) && !hb_names(BYTES("\xff"), BYTES("[]"), &p));
    p.source_bytes = 10;
    CHECK(!hb_names(BYTES(source), BYTES(tools), &p));
}

static void code_from_strings(void) {
    hbc_Profile p = hb_default_profile();
    CHECK(p.code_from_strings && hb_native_profile().code_from_strings);
    const char source[] = "export default () => { try { return (() => {}).constructor('return 1')() } catch (e) { return String(e) } }";
    const char task[] = "{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"export const run = () => eval('1')\"}}";
    const char refused[] = "\"EvalError: code from strings is not allowed\"";
    for (int allowed = 0; allowed < 2; allowed++) {
        p.code_from_strings = allowed;
        uint64_t h = hb_start_with_profile(BYTES(source), BYTES("null"), BYTES("[]"), &p);
        expect(h, hbc_Kind_Done, "", allowed ? "1" : refused);
        CHECK(hb_release(h));
        hbc_Preparation prep = hb_prepare_task_with_profile(BYTES(task), BYTES("[]"), &p);
        h = hb_start_prepared(prep.program, BYTES("null"));
        expect(h, allowed ? hbc_Kind_Done : hbc_Kind_Failed, allowed ? "" : "script", allowed ? "1" : refused);
        CHECK(hb_release(h) && hb_release_program(prep.program));
    }
}

static void typescript(void) {
    const char source[] = "interface User { id: number }\nexport default (u: User): number => u.id! + 1";
    const char task[] = "{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"import { type B, one } from './b'; export const run = (x: B): number => x + one\","
        "\"b\":\"export type B = number; export const one = 1 as const\"}}";
    hbc_Profile p = hb_default_profile();
    CHECK(!p.typescript && !hb_native_profile().typescript);
    failed_at(hb_start_with_profile(BYTES(source), BYTES("null"), BYTES("[]"), &p), "\"SyntaxError: 'interface' is a reserved identifier\"", 1, 1);
    p.typescript = true;
    uint64_t h = hb_start_with_profile(BYTES(source), BYTES("{\"id\":1}"), BYTES("[]"), &p);
    expect(h, hbc_Kind_Done, "", "2");
    CHECK(hb_release(h));
    hbc_Preparation prep = hb_prepare_task_with_profile(BYTES(task), BYTES("[]"), &p);
    h = hb_start_prepared(prep.program, BYTES("2"));
    expect(h, hbc_Kind_Done, "", "3");
    CHECK(hb_release(h) && hb_release_program(prep.program));
    failed_at(hb_start_with_profile(BYTES("let a: 1 | 2 = 1;\n  enum B {}"), BYTES("null"), BYTES("[]"), &p),
              "\"SyntaxError: TypeScript enum is not supported, use an object: const Color = { Red: 'red' }\"", 2, 3);
    h = hb_names(BYTES("const x: Foo = ask<Bar>(1); fetch(x as Baz)"), BYTES("[\"ask\"]"), &p);
    expect(h, hbc_Kind_Done, "", "{\"tools\":[\"ask\"],\"globals\":[\"fetch\"]}");
    CHECK(hb_release(h));
}

static void modules(void) {
    /* The static dependency runs before dispatch; the dynamic one loads after a reply. */
    uint8_t task[] = "{\"entry\":\"app/main\",\"export\":\"quote\",\"modules\":{"
        "\"app/main\":\"import {n} from '../lib'; export async function quote(x) {"
        "const y = await ask(n+x); return (await import('./rate')).default * y; }\","
        "\"lib\":\"export const n = 3\",\"app/rate\":\"export default 7\"}}";
    uint64_t h = hb_start_task(BYTES(task), BYTES("2"), BYTES("[\"ask\"]"));
    CHECK(h != 0);
    memset(task, 0, sizeof task);
    uint32_t call = expect(h, hbc_Kind_Call, "ask", "[5]");
    CHECK(hb_reply(h, call, false, BYTES("6")));
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));

    /* Bad host requests have no session. A missing import is a guest error. */
    CHECK(!hb_start_task(BYTES("{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"\",\"a\":\"\"}}"),
                         BYTES("0"), BYTES("[]")));
    CHECK(!hb_start_task(BYTES("{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"\",\"../b\":\"\"}}"),
                         BYTES("0"), BYTES("[]")));
    h = hb_start_task(BYTES("{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":"
                      "\"import './examples/c_host/invoices.mjs'; export function run() { return ask(); }\"}}"),
                      BYTES("null"), BYTES("[\"ask\"]"));
    CHECK(h != 0);
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));

    h = hb_start_task(BYTES("{\"entry\":\"app/main\",\"export\":\"run\",\"modules\":{\"app/main\":"
                      "\"export async function run() { return (await import(await ask())).default; }\"}}"),
                      BYTES("null"), BYTES("[\"ask\"]"));
    CHECK(h != 0);
    call = expect(h, hbc_Kind_Call, "ask", "[]");
    CHECK(hb_reply(h, call, false, BYTES("\"./rate\"")));
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));
}

static void required_tools(void) {
    const char task[] = "{\"entry\":\"app\",\"export\":\"run\",\"required_tools\":[\"assign\",\"notify\"],"
        "\"requires\":{\"max_calls\":2},\"modules\":{\"init\":\"await assign(17)\","
        "\"app\":\"import './init'; export function run(){return notify(17).catch(e=>e)}\"}}";
    const char missing[] = "[\"assign\",\"Notify\"]";
    const char grants[] = "[\"notify\",\"read\",\"assign\"]";

    /* The missing name must prevent even the dependency's top-level write. */
    uint64_t h = hb_start_task(BYTES(task), BYTES("null"), BYTES(missing));
    CHECK(h);
    expect(h, hbc_Kind_Failed, "requirements", "\"\"");
    expect(h, hbc_Kind_Closed, "", "");
    CHECK(hb_release(h));
    hbc_Preparation p = hb_prepare_task(BYTES(task), BYTES(missing));
    CHECK(!p.program && p.failure);
    expect(p.failure, hbc_Kind_Failed, "requirements", "\"\"");
    CHECK(hb_release(p.failure));

    /* A link error would win if preparation ran before the grant check. */
    const char broken[] = "{\"entry\":\"a\",\"export\":\"run\",\"required_tools\":[\"notify\"],"
        "\"modules\":{\"a\":\"import './missing'; export function run(){}\"}}";
    p = hb_prepare_task(BYTES(broken), BYTES("[]"));
    CHECK(!p.program && p.failure);
    expect(p.failure, hbc_Kind_Failed, "requirements", "\"\"");
    CHECK(hb_release(p.failure));

    p = hb_prepare_task(BYTES(task), BYTES(grants));
    CHECK(p.program && !p.failure);
    for (int prepared = 0; prepared < 2; ++prepared) {
        h = prepared ? hb_start_prepared(p.program, BYTES("null"))
                     : hb_start_task(BYTES(task), BYTES("null"), BYTES(grants));
        CHECK(h);
        uint32_t id = expect(h, hbc_Kind_Call, "assign", "[17]");
        CHECK(hb_reply(h, id, false, BYTES("null")));
        id = expect(h, hbc_Kind_Call, "notify", "[17]");
        CHECK(hb_reply(h, id, true, BYTES("\"denied\"")));
        expect(h, hbc_Kind_Done, "", "\"denied\"");
        CHECK(hb_release(h));
    }
    CHECK(hb_release_program(p.program));

    const char *invalid[] = {"[\"assign\",\"assign\"]", "[\"bad name\"]", "[false]", "null"};
    for (size_t i = 0; i < sizeof invalid / sizeof *invalid; ++i) {
        uint8_t buf[256];
        int len = snprintf((char *)buf, sizeof buf, "{\"entry\":\"a\",\"export\":\"run\","
                           "\"modules\":{\"a\":\"export function run(){}\"},\"required_tools\":%s}", invalid[i]);
        CHECK(len > 0 && (size_t)len < sizeof buf);
        CHECK(!hb_start_task(buf, len, BYTES("null"), BYTES(grants)));
        p = hb_prepare_task(buf, len, BYTES(grants));
        CHECK(!p.program && !p.failure);
    }
}

/* The deepest recursion, with the longest chain that still compiles at each depth. */
static void *deep_source(void *unused) {
    (void)unused;
    CHECK(blood_thread_enter() == 0);
    static const char source[] = "export default () => { let ran = 0;"
        "const chain = () => { for (let n = 1000; n > 50; n -= 50) try { return eval('() => Object' + '(0)'.repeat(n)), ran++ } catch {} };"
        "const down = n => { if (n) ({ set x(v) { down(n - 1) } }).x = 0; else chain() };"
        "for (const n of [0, 60, 120, 150, 165]) down(n); return ran }";
    hbc_Profile p = hb_default_profile();
    p.options.limits.steps = 10000000;
    uint64_t h = hb_start_with_profile(BYTES(source), BYTES("null"), BYTES("[]"), &p);
    expect(h, hbc_Kind_Done, "", "5");
    CHECK(hb_release(h));
    blood_thread_leave();
    return NULL;
}

/* The README promises that a run with the default native_depth fits on this stack. */
static void small_stack(void) {
    pthread_attr_t attributes;
    pthread_t t;
    CHECK(!pthread_attr_init(&attributes) && !pthread_attr_setstacksize(&attributes, 2 * 1024 * 1024));
    CHECK(!pthread_create(&t, &attributes, deep_source, NULL));
    CHECK(!pthread_join(t, NULL) && !pthread_attr_destroy(&attributes));
}

static void policy(void) {
    taskmap_RunPolicy p = hb_default_policy();
    CHECK(p.max_calls == 32 && p.pending_calls == 8 && p.steps == 100000);
    CHECK(p.memory_bytes == 16777216 && p.stack_slots == 8192 && p.native_depth == 400);
    CHECK(p.data_nodes == 1024 && p.data_bytes == 8192 && p.data_depth == 64);

    /* An imported module would write before the entry function ever runs. */
    const char task[] = "{\"entry\":\"app\",\"export\":\"run\",\"requires\":{\"max_calls\":2},\"modules\":{"
        "\"init\":\"await save(1)\",\"app\":\"import './init'; export function run(){return save(2)}\"}}";
    p.max_calls = 1;
    uint64_t h = hb_start_task_with_policy(BYTES(task), BYTES("null"), BYTES("[\"save\"]"), &p);
    CHECK(h != 0);
    taskmap_RunPolicy used = hb_effective_limits(h);
    CHECK(used.max_calls == 1 && used.pending_calls == 1);
    expect(h, hbc_Kind_Failed, "requirements", "\"\"");
    expect(h, hbc_Kind_Closed, "", "");
    CHECK(hb_release(h));
    CHECK(hb_effective_limits(h).steps == 0);

    p.max_calls = 2;
    h = hb_start_task_with_policy(BYTES(task), BYTES("null"), BYTES("[\"save\"]"), &p);
    CHECK(h != 0);
    p.max_calls = 0;
    CHECK(hb_effective_limits(h).max_calls == 2);
    uint32_t id = expect(h, hbc_Kind_Call, "save", "[1]");
    CHECK(hb_reply(h, id, false, BYTES("null")));
    id = expect(h, hbc_Kind_Call, "save", "[2]");
    CHECK(hb_reply(h, id, false, BYTES("42")));
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));

    const char src[] = "export default () => ask().then(() => ask('π'))";
    h = hb_start_with_policy(BYTES(src), BYTES("0"), BYTES("[\"ask\"]"), &p);
    CHECK(h != 0);
    expect(h, hbc_Kind_Failed, "call_limit", "\"\"");
    CHECK(hb_release(h));
    p.max_calls = 2;
    p.data_bytes = 1;
    h = hb_start_with_policy(BYTES(src), BYTES("0"), BYTES("[\"ask\"]"), &p);
    CHECK(h != 0);
    id = expect(h, hbc_Kind_Call, "ask", "[]");
    CHECK(hb_reply(h, id, false, BYTES("1")));
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));
    p.steps = 0;
    CHECK(!hb_start_with_policy(BYTES(src), BYTES("0"), BYTES("[]"), &p));
    p.steps = 100;
    p.pending_calls = UINT64_MAX;
    CHECK(!hb_start_task_with_policy(BYTES(task), BYTES("0"), BYTES("[]"), &p));
}

static void profile_sources(void) {
    hbc_Profile p = hb_default_profile();
    CHECK(p.source_bytes == 32768 && p.manifest_bytes == 65536 && p.json_bytes == 65536);
    CHECK(p.options.limits.steps == 100000 && p.options.limits.data_bytes == 8192 && !p.options.exact_integers);
    uint8_t src[40961];
    memset(src, ' ', sizeof src);
    memcpy(src, BYTES("export default x => x"));
    uint64_t h = hb_start(src, 32768, BYTES("42"), BYTES("[]"));
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));
    CHECK(!hb_start(src, 32769, BYTES("42"), BYTES("[]")));
    CHECK(!hb_start_with_profile(src, 40960, BYTES("42"), BYTES("[]"), &p));
    p.source_bytes = 40960;
    CHECK(!hb_start_with_profile(src, 40961, BYTES("42"), BYTES("[]"), &p));
    h = hb_start_with_profile(src, 40960, BYTES("42"), BYTES("[]"), &p);
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));

    /* Two 20 KiB modules. Count decoded source separately from the JSON envelope. */
    uint8_t m[65538];
    int n = snprintf((char *)m, sizeof m, "{\"entry\":\"app\",\"export\":\"run\",\"modules\":{"
                     "\"app\":\"%-20480s\",\"rules\":\"%-20480s\"}}",
                     "import {rate} from './rules'; export function run(x){return x*rate}", "export const rate=7");
    CHECK(n > 40960 && n < 65536);
    memset(m + n, ' ', sizeof m - n);
    CHECK(!hb_start_task(m, n, BYTES("6"), BYTES("[]")));
    p.source_bytes--;
    CHECK(!hb_start_task_with_profile(m, n, BYTES("6"), BYTES("[]"), &p));
    p.source_bytes++;
    CHECK(!hb_start_task_with_profile(m, 65537, BYTES("6"), BYTES("[]"), &p));
    p.manifest_bytes = 65537;
    CHECK(!hb_start_task_with_profile(m, 65538, BYTES("6"), BYTES("[]"), &p));
    h = hb_start_task_with_profile(m, 65537, BYTES("6"), BYTES("[]"), &p);
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));
    hbc_Preparation prep = hb_prepare_task_with_profile(m, 65537, BYTES("[]"), &p);
    CHECK(prep.program && !prep.failure);
    h = hb_start_prepared(prep.program, BYTES("6"));
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));
    CHECK(hb_release_program(prep.program));
}

static void profile_data(void) {
    const char task[] = "{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"export function run(x){return ask(x)}\"}}";
    uint8_t json[65538], data[9220], name[3];
    memset(json, ' ', sizeof json);
    memset(json + 1, 'x', 9216);
    json[0] = json[9217] = '"';
    hbc_Profile p = hb_default_profile();
    uint64_t h = hb_start_task(BYTES(task), json, 9218, BYTES("[\"ask\"]"));
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));
    p.options.limits.data_bytes = 9215;
    h = hb_start_task_with_profile(BYTES(task), json, 9218, BYTES("[\"ask\"]"), &p);
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));
    p.options.limits.data_bytes = 9216;
    CHECK(!hb_start_task_with_profile(BYTES(task), json, 65537, BYTES("[\"ask\"]"), &p));
    p.json_bytes = 65537;
    hbc_Preparation prep = hb_prepare_task_with_profile(BYTES(task), BYTES("[\"ask\"]"), &p);
    CHECK(prep.program && !prep.failure);
    p = hb_default_profile();
    CHECK(!hb_start_prepared(prep.program, json, 65538));
    h = hb_start_prepared(prep.program, json, 65537);
    CHECK(h && hb_effective_limits(h).data_bytes == 9216);
    hbc_Event e = hb_next(h, name, sizeof name, data, sizeof data);
    CHECK(e.kind == hbc_Kind_Call && e.name_len == 3 && !memcmp(name, "ask", 3));
    CHECK(e.data_len == 9220 && data[0] == '[' && !memcmp(data + 1, json, 9218) && data[9219] == ']');
    CHECK(!hb_reply(h, e.call, false, json, 65538));
    CHECK(hb_reply(h, e.call, false, json, 65537));
    e = hb_next(h, NULL, 0, data, sizeof data);
    CHECK(e.kind == hbc_Kind_Done && e.data_len == 9218 && !memcmp(data, json, 9218));
    CHECK(hb_release(h));
    CHECK(hb_release_program(prep.program));
}

static void profile_authority(void) {
    const char task[] = "{\"entry\":\"a\",\"export\":\"run\",\"requires\":{\"steps\":100001},"
                        "\"modules\":{\"a\":\"await save(); export function run(){return 42}\"}}";
    hbc_Profile p = hb_default_profile();
    uint64_t h = hb_start_task_with_profile(BYTES(task), BYTES("0"), BYTES("[\"save\"]"), &p);
    expect(h, hbc_Kind_Failed, "requirements", "\"\"");
    CHECK(hb_release(h));
    p.options.limits.steps++;
    CHECK(!hb_start_task_with_options(BYTES(task), BYTES("0"), BYTES("[\"save\"]"), &p.options));
    h = hb_start_task_with_profile(BYTES(task), BYTES("0"), BYTES("[\"save\"]"), &p);
    CHECK(h && hb_effective_limits(h).steps == 100001);
    uint32_t id = expect(h, hbc_Kind_Call, "save", "[]");
    CHECK(hb_reply(h, id, false, BYTES("0")));
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));

    /* Neither an extra manifest field nor an input object grants a larger budget. */
    CHECK(!hb_start_task_with_profile(BYTES("{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"\"},"
                                             "\"profile\":{\"source_bytes\":262144}}"), BYTES("0"), BYTES("[]"), &p));
    h = hb_start_with_profile(BYTES("export default p=>{p.data_bytes=131072;return 'x'.repeat(9216)}"),
                              BYTES("{}"), BYTES("[]"), &p);
    expect(h, hbc_Kind_Failed, "script", "\"RangeError: data too large\"");
    CHECK(hb_release(h));
    /* Each iteration costs a step, so the default budget stops this loop and a larger one lets it finish. */
    const char loop[] = "export default ()=>{for(let i=0;i<100000;i++){} return 42}";
    h = hb_start(BYTES(loop), BYTES("0"), BYTES("[]"));
    expect(h, hbc_Kind_Failed, "steps", "\"\"");
    CHECK(hb_release(h));
    p.options.limits.steps = 200000;
    h = hb_start_with_profile(BYTES(loop), BYTES("0"), BYTES("[]"), &p);
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));
    p = hb_native_profile();
    h = hb_start_with_profile(BYTES("export default x=>x"), BYTES("42"), BYTES("[]"), &p);
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));
    hbc_RunContext ctx = {.epoch_ms = 1234, .seed = 7};
    h = hb_start_profile_with_context(BYTES("export default ()=>Date.now()"), BYTES("0"), BYTES("[]"), &p, &ctx);
    expect(h, hbc_Kind_Done, "", "1234");
    CHECK(hb_release(h));
    ctx.attempt = hb_new_attempt();
    CHECK(ctx.attempt && hb_interrupt(ctx.attempt));
    h = hb_start_task_profile_with_context(BYTES(task), BYTES("0"), BYTES("[\"save\"]"), &p, &ctx);
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    CHECK(hb_release(h));
    uint64_t *fields[] = {&p.source_bytes, &p.manifest_bytes, &p.json_bytes, &p.options.limits.max_calls,
                          &p.options.limits.pending_calls, &p.options.limits.steps, &p.options.limits.memory_bytes,
                          &p.options.limits.stack_slots, &p.options.limits.native_depth, &p.options.limits.data_bytes,
                          &p.options.limits.data_depth, &p.options.limits.data_nodes};
    for (size_t i = 0; i < sizeof fields / sizeof *fields; i++) {
        ++*fields[i];
        CHECK(!hb_start_with_profile(BYTES("export default x=>x"), BYTES("0"), BYTES("[]"), &p));
        --*fields[i];
    }
}

/* Data of 64 levels goes in, out and through a tool by default. */
static void deep_data(void) {
    char json[2][200];
    for (int i = 0; i < 2; i++) sprintf(json[i], "%.*s0%.*s", 64 + i, "[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[[", 64 + i,
                                        "]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]]");
    const char src[] = "export default async x => ask(...x)";
    hbc_Profile p = hb_default_profile();
    for (int i = 0; i < 2; i++) {
        uint64_t h = hb_start_with_profile(BYTES(src), (const uint8_t *)json[i], strlen(json[i]), BYTES("[\"ask\"]"), &p);
        if (i) expect(h, hbc_Kind_Failed, "script", "\"RangeError: data too deep\"");
        else {
            CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "ask", json[0]), false, (const uint8_t *)json[0], strlen(json[0])));
            expect(h, hbc_Kind_Done, "", json[0]);
        }
        CHECK(hb_release(h));
    }
    taskmap_RunPolicy limits = hb_default_policy();
    uint64_t h = hb_start_with_policy(BYTES(src), (const uint8_t *)json[0], strlen(json[0]), BYTES("[\"ask\"]"), &limits);
    expect(h, hbc_Kind_Call, "ask", json[0]);
    CHECK(hb_release(h));
}

/* What a host needs to run one script over many calls and one long list. */
static void raised_limits(void) {
    enum { CALLS = 1000, ROWS = 30000, TOOLS = 400 };
    static uint8_t json[2 << 20];
    static uint32_t calls[CALLS];
    char want[32];
    const char all[] = "export default async n => (await Promise.all(Array.from({length: n}, (_, i) => ask(i))))"
                       ".reduce((a, b) => a + b, 0)";
    hbc_Profile p = hb_default_profile();
    uint64_t h = hb_start_with_profile(BYTES(all), BYTES("9"), BYTES("[\"ask\"]"), &p);
    expect(h, hbc_Kind_Failed, "script", "\"RangeError: too many pending host calls\"");
    CHECK(hb_release(h));
    p.options.limits.max_calls = p.options.limits.pending_calls = CALLS;
    h = hb_start_with_profile(BYTES(all), BYTES("1000"), BYTES("[\"ask\"]"), &p);
    for (int i = 0; i < CALLS; i++) {
        snprintf(want, sizeof want, "[%d]", i);
        calls[i] = expect(h, hbc_Kind_Call, "ask", want);
    }
    for (int i = CALLS; i--;) {
        int n = snprintf(want, sizeof want, "%d", 2 * i);
        CHECK(hb_reply(h, calls[i], false, (const uint8_t *)want, n));
    }
    expect(h, hbc_Kind_Done, "", "999000");
    CHECK(hb_release(h));

    size_t n = 0;
    for (int i = 0; i < ROWS; i++)
        n += snprintf((char *)json + n, sizeof json - n, "%c{\"id\":%d,\"city\":\"Graz\",\"total\":%d.5}", i ? ',' : '[', i, i % 7);
    json[n++] = ']';
    CHECK(n > 1 << 20 && n < sizeof json);
    p.json_bytes = p.options.limits.data_bytes = sizeof json;
    p.options.limits.data_nodes = 4 * ROWS + 1;
    p.options.limits.steps = 10000000;
    p.options.limits.memory_bytes = 64 << 20;
    h = hb_start_with_profile(BYTES("export default async () => { const rows = await ask();"
                                    "return [rows.length, rows.filter(r => r.total > 6).length, rows.at(-1).id] }"),
                              BYTES("null"), BYTES("[\"ask\"]"), &p);
    CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "ask", "[]"), false, json, n));
    expect(h, hbc_Kind_Done, "", "[30000,4285,29999]");
    CHECK(hb_release(h));

    n = 0;
    for (int i = 0; i < TOOLS; i++) n += snprintf((char *)json + n, sizeof json - n, "%c\"customer_records_find_%d\"", i ? ',' : '[', i);
    json[n++] = ']';
    h = hb_start(BYTES("export default () => customer_records_find_399(1)"), BYTES("null"), json, n);
    uint32_t id = expect(h, hbc_Kind_Call, "customer_records_find_399", "[1]");
    CHECK(hb_reply(h, id, false, BYTES("2")));
    expect(h, hbc_Kind_Done, "", "2");
    CHECK(hb_release(h));
}

typedef struct { char log[256]; size_t len; } Ledger;

/* Tools by index: later, price, deny, find, refuse, broken, huge, crash. Only `later` waits for hb_next. */
static hbc_Answer answer(uint8_t *host, uint32_t tool, const uint8_t *args, size_t len, bool read) {
    (void)read;
    static uint8_t json[40]; /* Overwritten by each answer, so the library must have read the last one. */
    static uint8_t huge[65537];
    Ledger *ledger = (Ledger *)host;
    if (ledger) ledger->len += snprintf(ledger->log + ledger->len, sizeof ledger->log - ledger->len, "%u%.*s ", tool, (int)len, args);
    int n = snprintf((char *)json, sizeof json, "{\"tool\":%u,\"args\":%.*s}", tool, len < 9 ? (int)len : 4, len < 9 ? (const char *)args : "null");
    switch (tool) {
    case 1: return (hbc_Answer){hbc_AnswerKind_Return, json, n};
    case 2: return (hbc_Answer){hbc_AnswerKind_Throw, json, n};
    case 3: return (hbc_Answer){hbc_AnswerKind_Resolve, json, n};
    case 4: return (hbc_Answer){hbc_AnswerKind_Reject, json, n};
    case 5: return (hbc_Answer){hbc_AnswerKind_Return, json, 1};
    case 6: memset(huge, ' ', sizeof huge); huge[0] = '1'; return (hbc_Answer){hbc_AnswerKind_Return, huge, sizeof huge};
    case 7: return (hbc_Answer){hbc_AnswerKind_Fail, BYTES("out of \"stock\"")};
    default: return (hbc_Answer){hbc_AnswerKind_Later, NULL, 0};
    }
}

static void at_once(void) {
    const char tools[] = "[\"later\",\"price\",\"deny\",\"find\",\"refuse\",\"broken\",\"huge\",\"crash\"]";
    Ledger ledger = {0};
    hbc_Profile p = hb_default_profile();
    hbc_RunContext ctx = {.seed = 1, .answer = answer, .host = (uint8_t *)&ledger};

    /* A returned value needs no await and a thrown one no promise. Promises are real ones. */
    uint64_t h = hb_start_profile_with_context(BYTES("export default async () => { const a = price(1); let b; try { deny(2) } catch (e) { b = e }"
        "const c = find(3), d = refuse(4); return [a, b, c instanceof Promise, d instanceof Promise,"
        "await c.then(x => x.args), await d.catch(x => x.tool)] }"), BYTES("0"), BYTES(tools), &p, &ctx);
    expect(h, hbc_Kind_Done, "", "[{\"tool\":1,\"args\":[1]},{\"tool\":2,\"args\":[2]},true,true,[3],4]");
    CHECK(hb_release(h));
    CHECK(!strcmp(ledger.log, "1[1] 2[2] 3[3] 4[4] "));

    /* An answer at once overtakes a call in the queue. The function stays in place after a reply, for a prepared run too. */
    const char mixed[] = "export async function run(x) { const a = later(x), b = price(x + 1); const c = await a;"
                         "return [b.args, c, (await find(c)).args, await later(9)] }";
    uint8_t task[512];
    int n = snprintf((char *)task, sizeof task, "{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"%s\"}}", mixed);
    hbc_Preparation prep = hb_prepare_task(task, n, BYTES(tools));
    CHECK(prep.program);
    for (int prepared = 0; prepared < 2; prepared++) {
        memset(&ledger, 0, sizeof ledger);
        h = prepared ? hb_start_prepared_with_context(prep.program, BYTES("5"), &ctx)
                     : hb_start_task_with_context(task, n, BYTES("5"), BYTES(tools), &p.options, &ctx);
        CHECK(!strcmp(ledger.log, "0[5] 1[6] "));
        uint32_t call = expect(h, hbc_Kind_Call, "later", "[5]");
        expect(h, hbc_Kind_Waiting, "", "");
        CHECK(hb_reply(h, call, false, BYTES("7")));
        CHECK(!strcmp(ledger.log, "0[5] 1[6] 3[7] 0[9] "));
        call = expect(h, hbc_Kind_Call, "later", "[9]");
        CHECK(hb_reply(h, call, false, BYTES("8")));
        expect(h, hbc_Kind_Done, "", "[[6],7,[7],8]");
        CHECK(hb_release(h));
    }
    CHECK(hb_release_program(prep.program));

    /* No host pointer, bad JSON, and an answer that json_bytes does not allow. */
    ctx.host = NULL;
    const char bad[] = "export default () => [broken, huge].map(f => { try { return f() } catch (e) { return String(e) } })";
    h = hb_start_profile_with_context(BYTES(bad), BYTES("0"), BYTES(tools), &p, &ctx);
    expect(h, hbc_Kind_Done, "", "[\"TypeError: invalid tool answer\",\"TypeError: invalid tool answer\"]");
    CHECK(hb_release(h));
    h = hb_start_profile_with_context(BYTES("export default () => crash().catch(e => [e instanceof Error, e.message])"),
                                      BYTES("0"), BYTES(tools), &p, &ctx);
    expect(h, hbc_Kind_Done, "", "[true,\"out of \\\"stock\\\"\"]");
    CHECK(hb_release(h));
    p.json_bytes = 65537;
    h = hb_start_profile_with_context(BYTES("export default () => huge()"), BYTES("0"), BYTES(tools), &p, &ctx);
    expect(h, hbc_Kind_Done, "", "1");
    CHECK(hb_release(h));

    /* Answers count as calls, but none is ever pending. */
    p.options.limits.max_calls = 20;
    p.options.limits.pending_calls = 0;
    const char many[] = "export default n => Promise.all(Array.from({length: n}, (_, i) => find(i))).then(a => a.length)";
    h = hb_start_profile_with_context(BYTES(many), BYTES("20"), BYTES(tools), &p, &ctx);
    expect(h, hbc_Kind_Done, "", "20");
    CHECK(hb_release(h));
    h = hb_start_profile_with_context(BYTES(many), BYTES("21"), BYTES(tools), &p, &ctx);
    expect(h, hbc_Kind_Failed, "call_limit", "\"\"");
    CHECK(hb_release(h));
}

static hbc_Answer count_call(uint8_t *host, uint32_t tool, const uint8_t *args, size_t len, bool read) {
    (void)tool, (void)args, (void)len, (void)read;
    ++*host;
    return (hbc_Answer){hbc_AnswerKind_Later, NULL, 0};
}

/* Without a free handle no script starts, because nobody could take the answers of its tools. */
static void no_handle_left(void) {
    static uint64_t open[1 << 16];
    const char refused[] = "{\"entry\":\"a\",\"export\":\"run\",\"requires\":{\"steps\":100001},\"modules\":{\"a\":\"\"}}";
    const char task[] = "{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"export const run = () => go()\"}}";
    uint8_t count = 0;
    hbc_Profile p = hb_default_profile();
    hbc_RunContext ctx = {.seed = 1, .answer = count_call, .host = &count};
    hbc_Preparation prep = hb_prepare_task(BYTES(task), BYTES("[\"go\"]"));
    CHECK(prep.program);
    size_t n = 0;
    while ((open[n] = hb_start_task(BYTES(refused), BYTES("0"), BYTES("[]")))) CHECK(++n < 1 << 16);
    for (int prepared = 0; prepared < 2; prepared++) {
        uint64_t h = 0;
        for (int free = 0; free < 2; free++) {
            if (free) CHECK(hb_release(open[--n]));
            h = prepared ? hb_start_prepared_with_context(prep.program, BYTES("0"), &ctx)
                         : hb_start_profile_with_context(BYTES("export default () => go()"), BYTES("0"), BYTES("[\"go\"]"), &p, &ctx);
            CHECK(!h == !free && count == prepared + free);
        }
        CHECK(hb_release(h));
        CHECK((open[n++] = hb_start_task(BYTES(refused), BYTES("0"), BYTES("[]"))));
    }
    while (n) CHECK(hb_release(open[--n]));
    CHECK(hb_release_program(prep.program));
}

static hbc_Answer begin(uint8_t *host, uint32_t tool, const uint8_t *args, size_t len, bool read) {
    (void)args, (void)len, (void)read;
    uint64_t first = UINT64_C(1) << 31;
    if (tool == 0) return (hbc_Answer){hbc_AnswerKind_Started, NULL, first + (*host)++};
    if (tool == 1) return (hbc_Answer){hbc_AnswerKind_Later, NULL, 0};
    return (hbc_Answer){hbc_AnswerKind_Started, NULL, tool == 2 ? first - 1 : first * 2};
}

/* The host starts calls itself and replies to its own numbers, in any order and beside calls that it gets from hb_next. */
static void started(void) {
    uint8_t count = 0;
    hbc_Profile p = hb_default_profile();
    hbc_RunContext ctx = {.seed = 1, .answer = begin, .host = &count};
    uint64_t h = hb_start_profile_with_context(BYTES("export default async () => {"
        "const refused = [low, high].map(f => { try { f() } catch (e) { return String(e) } });"
        "const all = [go(1), queued(2), go(3)]; go(4);"
        "return [refused, (await Promise.allSettled(all)).map(r => r.value ?? r.reason.message)] }"),
        BYTES("0"), BYTES("[\"go\",\"queued\",\"low\",\"high\"]"), &p, &ctx);
    CHECK(count == 3);
    uint32_t call = expect(h, hbc_Kind_Call, "queued", "[2]");
    expect(h, hbc_Kind_Waiting, "", "");
    CHECK(!hb_reply(h, UINT32_C(0x80000003), false, BYTES("0")));
    CHECK(hb_fail(h, UINT32_C(0x80000001), BYTES("no")));
    CHECK(!hb_fail(h, UINT32_C(0x80000001), BYTES("twice")));
    CHECK(hb_reply(h, call, false, BYTES("\"b\"")));
    CHECK(hb_reply(h, UINT32_C(0x80000000), false, BYTES("\"a\"")));
    expect(h, hbc_Kind_Done, "", "[[\"TypeError: invalid tool answer\",\"TypeError: invalid tool answer\"],[\"a\",\"b\",\"no\"]]");
    /* The record still wants to know what became of a call that the script did not wait for. */
    CHECK(hb_reply(h, UINT32_C(0x80000002), false, BYTES("0")) && !hb_reply(h, UINT32_C(0x80000002), false, BYTES("0")));
    CHECK(hb_release(h));
}

typedef struct { char log[256]; size_t len; char stored[2048]; size_t stored_len; bool closed; uint64_t attempt; } Shop;

/* Tools by index: find (a read), buy, pay (needs an approval), later, price (a plain value). */
static hbc_Answer shop(uint8_t *host, uint32_t tool, const uint8_t *args, size_t len, bool read) {
    (void)read;
    Shop *s = (Shop *)host;
    s->len += snprintf(s->log + s->len, sizeof s->log - s->len, "%u%.*s ", tool, (int)len, args);
    if (tool == 3) return (hbc_Answer){hbc_AnswerKind_Later, NULL, 0};
    if (tool == 4) return len == 3 && args[1] == '0' ? (hbc_Answer){hbc_AnswerKind_Throw, BYTES("\"none\"")} : (hbc_Answer){hbc_AnswerKind_Return, BYTES("5")};
    if (len > 3 && !memcmp(args, "[\"", 2)) return (hbc_Answer){hbc_AnswerKind_Fail, BYTES("invalid id")};
    return (hbc_Answer){hbc_AnswerKind_Resolve, BYTES("{\"n\":1}")};
}

/* An order above 9 needs a person, and a call of "buy" with one argument 0 only reads. */
static uint32_t shop_mark(uint8_t *host, uint32_t tool, const uint8_t *args, size_t len) {
    (void)host;
    CHECK(tool == 1);
    return len == 3 && args[1] == '0' ? 1 : len > 3 && args[1] != '"' && args[2] != ',' ? 2 : 0;
}

static hbc_Answer queue_buy(uint8_t *host, uint32_t tool, const uint8_t *args, size_t len, bool read) {
    CHECK(tool == 1 && len == 3 && read == (args[1] == '0'));
    ++*host;
    return (hbc_Answer){.kind = hbc_AnswerKind_Later};
}

static void shop_store(uint8_t *host, const uint8_t *text, size_t len) {
    Shop *s = (Shop *)host;
    s->stored_len += snprintf(s->stored + s->stored_len, sizeof s->stored - s->stored_len, "%.*s", (int)len, text);
    if (s->attempt && strstr(s->stored, "\"step\":\"answer\",\"id\":1")) {
        CHECK(hb_interrupt(s->attempt));
        s->attempt = 0;
    }
}

static bool shop_closed(uint8_t *host) { return ((Shop *)host)->closed; }

static hbc_RunContext from(Shop *s, const char *checkpoint, const char *decisions) {
    memset(s, 0, sizeof *s);
    return (hbc_RunContext){.seed = 3, .epoch_ms = 1000, .answer = shop, .host = (uint8_t *)s, .checkpoint = (const uint8_t *)checkpoint,
        .checkpoint_len = strlen(checkpoint), .decisions = (const uint8_t *)decisions, .decisions_len = strlen(decisions)};
}

static uint64_t shopping(const char *source, const char *tools, const hbc_RunContext *ctx, size_t room) {
    hbc_Profile p = hb_default_profile();
    if (room) p.checkpoint_bytes = room;
    uint64_t h = hb_start_profile_with_context((const uint8_t *)source, strlen(source), BYTES("null"), (const uint8_t *)tools, strlen(tools), &p, ctx);
    CHECK(h != 0);
    return h;
}

static uint64_t recorded(Shop *s, const char *source, const char *checkpoint, const char *decisions) {
    hbc_RunContext ctx = from(s, checkpoint, decisions);
    return shopping(source, "[{\"name\":\"find\",\"read\":true},\"buy\",{\"name\":\"pay\",\"approve\":true},\"later\",\"price\"]", &ctx, 0);
}

static char *copy(uint64_t h, char *to, size_t room) {
    size_t n = hb_checkpoint(h, NULL, 0);
    CHECK(n && n < room && hb_checkpoint(h, (uint8_t *)to, room) == n);
    to[n] = 0;
    return to;
}

/* Release a run and keep its record. */
static void keep(uint64_t h, char *to, size_t room) {
    copy(h, to, room);
    CHECK(hb_release(h));
}

static const char *asked(const char *checkpoint) {
    static char text[512];
    size_t n = hb_pending((const uint8_t *)checkpoint, strlen(checkpoint), (uint8_t *)text, sizeof text - 1);
    CHECK(n < sizeof text);
    text[n] = 0;
    return text;
}

static void checkpoints(void) {
    Shop s;
    char first[2048], next[2048], decisions[128];
    const char *deploy = "export default () => deploy(1)", *keyed = "[{\"name\":\"deploy\",\"keyed\":true}]";
    hbc_RunContext context = {.run_id = (const uint8_t *)"abc", .run_id_len = 3};
    uint64_t job = shopping(deploy, keyed, &context, 0);
    uint32_t number = expect(job, hbc_Kind_Call, "deploy", "{\"key\":\"abc:1\",\"args\":[1]}");
    CHECK(!hb_job(job, number, BYTES("{")) && !hb_job(job, number + 1, BYTES("1")));
    CHECK(hb_job(job, number, BYTES("null")) && !hb_job(job, number, BYTES("2")));
    expect(job, hbc_Kind_Waiting, "", "");
    keep(job, first, sizeof first);
    CHECK(strstr(asked(first), "\"job\":null,\"reason\":\"running\""));
    context.checkpoint = (const uint8_t *)first;
    context.checkpoint_len = strlen(first);
    job = shopping(deploy, keyed, &context, 0);
    number = expect(job, hbc_Kind_Call, "deploy", "{\"key\":\"abc:1\",\"args\":[1],\"job\":null,\"retry\":true}");
    CHECK(!hb_job(job, number, BYTES("3")) && hb_reply(job, number, false, BYTES("4")));
    expect(job, hbc_Kind_Done, "", "4");
    CHECK(hb_release(job));

    uint64_t h = recorded(&s, "export default async () => { await find(1); await buy(2, Math.random()); throw 1 }", "", "");
    CHECK(!strncmp(s.log, "0[1] 1[2,0.", 11));
    expect(h, hbc_Kind_Failed, "script", "\"1\"");
    keep(h, first, sizeof first);
    static const char lines[] = "{\"step\":\"start\",\"version\":2,\"seed\":\"3\",\"now\":1000}\n"
        "{\"step\":\"call\",\"id\":1,\"read\":true,\"tool\":\"find\",\"args\":[1]}\n{\"step\":\"answer\",\"id\":1,\"way\":\"settled\",\"value\":{\"n\":1}}\n";
    CHECK(!strncmp(first, lines, sizeof lines - 1));

    /* The corrected script gets both answers and goes on. Another write stops, with the facts for the host. */
    h = recorded(&s, "export default async () => { await find(1); await buy(2, Math.random()); return buy(3) }", first, "");
    expect(h, hbc_Kind_Done, "", "{\"n\":1}");
    CHECK(!strcmp(s.log, "1[3] ") && hb_release(h));
    h = recorded(&s, "export default async () => { await find(1); try { await buy(4) } catch {} }", first, "");
    uint8_t name[32], data[2048];
    hbc_Event e = hb_next(h, name, sizeof name, data, sizeof data - 1);
    data[e.data_len] = 0;
    CHECK(e.kind == hbc_Kind_Failed && e.name_len == 15 && !memcmp(name, "different_write", 15) && e.line == 1 && e.column == 60);
    CHECK(strstr((char *)data, "\"tried\":{\"tool\":\"buy\",\"args\":[4]}") && strstr((char *)data, "\"made\":[{\"id\":\"2-") && !s.len);
    keep(h, next, sizeof next);
    CHECK(!strcmp(first, next));

    /* A person approves one exact call. */
    h = recorded(&s, "export default () => pay(9)", "", "");
    expect(h, hbc_Kind_Paused, "", "");
    keep(h, first, sizeof first);
    const char *ask = asked(first);
    CHECK(!s.len && !memcmp(ask, "[{\"id\":\"1-", 10) && !strcmp(ask + 19, ",\"tool\":\"pay\",\"args\":[9],\"reason\":\"approval\"}]"));
    snprintf(decisions, sizeof decisions, "{\"approve\":[%.*s]}", 12, ask + 7);
    h = recorded(&s, "export default () => pay(9)", first, decisions);
    expect(h, hbc_Kind_Done, "", "{\"n\":1}");
    CHECK(!strcmp(s.log, "2[9] ") && hb_release(h));

    /* The approval lasts until the host takes the call, also if its function leaves the call to hb_next. */
    first[0] = 0;
    for (int turn = 0; turn < 4; turn++) {
        hbc_RunContext agreed = from(&s, first, turn == 1 ? decisions : "");
        h = shopping("export default () => later(9)", "[\"find\",\"buy\",\"pay\",{\"name\":\"later\",\"approve\":true}]", &agreed, 0);
        if (turn == 2) expect(h, hbc_Kind_Call, "later", "[9]");
        CHECK(hb_cancel(h) == (turn == 1 || turn == 2));
        if (turn) expect(h, hbc_Kind_Failed, turn < 3 ? "cancelled" : "unknown_write", turn < 3 ? "\"\"" : NULL);
        else expect(h, hbc_Kind_Paused, "", "");
        keep(h, first, sizeof first);
        if (!turn) snprintf(decisions, sizeof decisions, "{\"approve\":[%.*s]}", 12, asked(first) + 7);
        if (turn == 1) CHECK(!strcmp(asked(first), "[]"));
        if (turn > 1) CHECK(strstr(asked(first), "\"reason\":\"unknown\"") != NULL);
    }

    /* A call for hb_next counts from the moment that the host takes it, and its answer after the end of the script. */
    h = recorded(&s, "export default async () => { const it = later(1); await later(3); await buy(\"x\").catch(() => later(2)); throw 1 }", "", "");
    CHECK(!strcmp(asked(copy(h, first, sizeof first)), "[]"));
    uint32_t a = expect(h, hbc_Kind_Call, "later", "[1]"), b = expect(h, hbc_Kind_Call, "later", "[3]");
    CHECK(!hb_reply(h, b, false, BYTES("{\"a\":")) && hb_reply(h, b, false, BYTES("7")));
    b = expect(h, hbc_Kind_Call, "later", "[2]");
    CHECK(hb_reply(h, b, false, BYTES("7")));
    expect(h, hbc_Kind_Failed, "script", "\"1\"");
    CHECK(strstr(asked(copy(h, first, sizeof first)), "\"args\":[1],\"reason\":\"unknown\""));
    CHECK(!hb_reply(h, a, false, BYTES("{")) && hb_reply(h, a, false, BYTES("8")) && !hb_reply(h, a, false, BYTES("8")));
    keep(h, first, sizeof first);
    CHECK(!strcmp(asked(first), "[]"));

    /* A call that no tool got never happened, and one that has started still gets its answer. */
    hbc_RunContext pulling = from(&s, "", "");
    pulling.answer = NULL;
    h = shopping("export default () => { later(1); null.x }", "[\"later\"]", &pulling, 0);
    expect(h, hbc_Kind_Failed, "script", NULL);
    keep(h, first, sizeof first);
    CHECK(!strcmp(asked(first), "[]") && strstr(first, "{\"step\":\"queued\",\"id\":1}\n"));
    /* The script has its value, but a second call still waits for room. */
    uint8_t sent = 0;
    hbc_RunContext sending = from(&s, first, "");
    sending.answer = begin, sending.host = &sent;
    hbc_Profile one = hb_default_profile();
    one.options.limits.pending_calls = 1;
    h = hb_start_profile_with_context(BYTES("export default () => { go(1); go(2); return 7 }"), BYTES("0"), BYTES("[\"go\"]"), &one, &sending);
    expect(h, hbc_Kind_Waiting, "", "");
    CHECK(sent == 1 && hb_cancel(h));
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    CHECK(hb_reply(h, UINT32_C(0x80000000), false, BYTES("1")) && sent == 1 && hb_release(h));

    /* An interrupt in the store of the first answer stops the next payment. */
    static const char three[] = "export default () => { pay(1); pay(2); pay(3); return 7 }";
    h = recorded(&s, three, "", "");
    expect(h, hbc_Kind_Paused, "", "");
    keep(h, next, sizeof next);
    ask = asked(next) + 7;
    const char *second = strstr(ask, "\"id\":") + 5, *third = strstr(second, "\"id\":") + 5;
    snprintf(decisions, sizeof decisions, "{\"approve\":[%.12s,%.12s,%.12s]}", ask, second, third);
    hbc_RunContext interrupt = from(&s, next, decisions);
    interrupt.attempt = s.attempt = hb_new_attempt();
    interrupt.store = shop_store;
    h = hb_start_profile_with_context(BYTES(three), BYTES("0"), BYTES("[{\"name\":\"pay\",\"approve\":true}]"), &one, &interrupt);
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    CHECK(!s.attempt && !strcmp(s.log, "0[1] ") && hb_release(h));
    strcat(next, s.stored);
    h = recorded(&s, three, next, "");
    expect(h, hbc_Kind_Done, "", "7");
    CHECK(!strcmp(s.log, "2[2] 2[3] ") && hb_release(h));

    sent = 0;
    h = hb_start_profile_with_context(BYTES("export default () => { go(1); go(2); return 7 }"), BYTES("0"), BYTES("[\"go\"]"), &one, &sending);
    expect(h, hbc_Kind_Waiting, "", "");
    CHECK(hb_unsend(h, UINT32_C(0x80000000)) && sent == 1);
    expect(h, hbc_Kind_Done, "", "7");
    CHECK(sent == 2 && hb_release(h));
    for (int again = 0; again < 2; again++) {
        uint8_t count = 0;
        hbc_RunContext starting = from(&s, again ? first : "", "");
        starting.answer = begin, starting.host = &count;
        h = shopping(again ? "export default () => { go(7) }" : "export default () => { go(7); null.x }", "[\"go\"]", &starting, 0);
        expect(h, again ? hbc_Kind_Done : hbc_Kind_Failed, again ? "" : "script", again ? "null" : NULL);
        CHECK(count == 1 && strstr(asked(copy(h, next, sizeof next)), "\"unknown\""));
        CHECK(hb_reply(h, UINT32_C(0x80000000), false, BYTES("7")));
        keep(h, next, sizeof next);
        CHECK(!strcmp(asked(next), "[]") && strstr(next, "\"value\":7}\n"));
    }

    /* Of two equal calls no tool got the first, and the second was made. Each keeps its place, and a made one never goes out again. */
    static const char side[] = "export default async () => { await Promise.all([later(1), later(1).then(() => later(3))]); return 4 }", grant[] = "[\"later\"]";
    hbc_RunContext beside = from(&s, "", "");
    beside.answer = NULL;
    h = shopping(side, grant, &beside, 0);
    a = expect(h, hbc_Kind_Call, "later", "[1]"), b = expect(h, hbc_Kind_Call, "later", "[1]");
    CHECK(hb_unsend(h, a) && !hb_reply(h, a, false, BYTES("6")) && hb_reply(h, b, false, BYTES("7")) && hb_reply(h, expect(h, hbc_Kind_Call, "later", "[3]"), false, BYTES("8")) && hb_cancel(h));
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    keep(h, first, sizeof first);
    static const struct { const char *source, *result; bool skip; const char *sends; } later_runs[] = {
        {side, "4", false, "[1]"},
        {"export default async () => [await later(1), await later(3)]", "[7,8]", false, NULL},
        {"export default () => { later(1); later(3); return 5 }", "5", false, NULL},
        {"export default async () => [await later(3), await later(2), await later(1)]", "[8,9,7]", true, "[2]"},
        {"export default () => Promise.all([later(1), later(3)])", "[7,8]", true, NULL},
        {"export default async () => [await later(3), await later(1), await later(1)]", "[8,7,9]", true, "[1]"},
    };
    for (size_t i = 0; i < sizeof later_runs / sizeof *later_runs; i++) {
        beside = from(&s, first, later_runs[i].skip ? "{\"skip\":[\"2-e4b2544e\"]}" : "");
        beside.answer = NULL;
        h = shopping(later_runs[i].source, grant, &beside, 0);
        if (later_runs[i].sends) CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "later", later_runs[i].sends), false, BYTES("9")));
        expect(h, hbc_Kind_Done, "", later_runs[i].result);
        CHECK(hb_release(h));
    }

    /* The first call waits until it gets the answer of the second one. The next run gives it that at once, so the read keeps its answer too. */
    static const char *ends[] = {"null.x }", "return 6 }"};
    for (int turn = 0; turn < 2; turn++) {
        char source[256];
        snprintf(source, sizeof source, "export default async () => { const one = later(1); await later(3); await later(2); await find(1); await one; %s", ends[turn]);
        beside = from(&s, first, "");
        beside.answer = NULL;
        h = shopping(source, "[\"later\",{\"name\":\"find\",\"read\":true}]", &beside, 0);
        if (!turn) CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "later", "[2]"), false, BYTES("9")) && hb_reply(h, expect(h, hbc_Kind_Call, "find", "[1]"), false, BYTES("0")));
        expect(h, turn ? hbc_Kind_Done : hbc_Kind_Failed, turn ? "" : "script", turn ? "6" : NULL);
        keep(h, first, sizeof first);
    }

    /* The end of a run comes before it reads an answer, which counts if it is JSON. */
    for (int good = 0; good < 2; good++) {
        hbc_RunContext closing = from(&s, "", "");
        closing.stop = shop_closed;
        h = shopping("export default () => later(1)", "[\"find\",\"buy\",\"pay\",\"later\"]", &closing, 0);
        a = expect(h, hbc_Kind_Call, "later", "[1]");
        s.closed = true;
        CHECK(good ? hb_reply(h, a, false, BYTES("7")) : !hb_reply(h, a, false, BYTES("{")) && hb_reply(h, a, false, BYTES("7")));
        expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
        keep(h, first, sizeof first);
        CHECK(!strcmp(asked(first), "[]") && strstr(first, "\"value\":7}\n"));
    }

    /* New writes wait for the old ones, also in a prepared run, and more than pending_calls may do so. */
    hbc_Profile few = hb_default_profile();
    few.options.limits.pending_calls = 2;
    static const char crowd[] = "{\"entry\":\"a\",\"export\":\"default\",\"modules\":{\"a\":"
        "\"export default async n => { const all = [buy(0)]; for (let i = 1; i <= n; i++) all.push(buy(i)); await Promise.all(all); if (n == 1) null.x; return n }\"}}";
    hbc_Preparation prep = hb_prepare_task_with_profile(BYTES(crowd), BYTES("[\"find\",\"buy\"]"), &few);
    hbc_RunContext many = from(&s, "", "");
    h = hb_start_prepared_with_context(prep.program, BYTES("1"), &many);
    expect(h, hbc_Kind_Failed, "script", NULL);
    keep(h, first, sizeof first);
    many = from(&s, first, "");
    h = hb_start_prepared_with_context(prep.program, BYTES("5"), &many);
    expect(h, hbc_Kind_Done, "", "5");
    CHECK(!strcmp(s.log, "1[2] 1[3] 1[4] 1[5] ") && hb_release(h));
    /* The limit still counts the calls that tools have. */
    many = from(&s, "", "");
    many.answer = NULL;
    h = hb_start_prepared_with_context(prep.program, BYTES("2"), &many);
    expect(h, hbc_Kind_Failed, "script", "\"RangeError: too many pending host calls\"");
    CHECK(hb_release(h) && hb_release_program(prep.program));
    /* A tool that has started above the limit still gives its answer, and nothing waits for it after that. */
    for (int asks = 0; asks < 2; asks++) {
        uint8_t count = 0;
        many = from(&s, "", "");
        many.answer = begin, many.host = &count;
        static const char above[] = "export default async () => { const all = [go(1), go(2)]; let e; try { go(3) } catch (x) { e = x.message } await Promise.all(all); await pay(9); return e }";
        const char *names = asks ? "[\"go\",{\"name\":\"pay\",\"approve\":true}]" : "[\"go\",\"pay\"]";
        h = hb_start_profile_with_context(BYTES(above), BYTES("null"), (const uint8_t *)names, strlen(names), &few, &many);
        for (int i = 0; i < 3; i++) CHECK(hb_reply(h, UINT32_C(0x80000000) + i, false, BYTES("7")));
        if (asks) expect(h, hbc_Kind_Paused, "", "");
        else {
            CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "pay", "[9]"), false, BYTES("7")));
            expect(h, hbc_Kind_Done, "", "\"too many pending host calls\"");
        }
        CHECK(!strstr(asked(copy(h, first, sizeof first)), "\"unknown\"") && hb_release(h));
    }

    /* A script that expects a plain value gets it again, and a new write of such a tool cannot wait for the others. */
    h = recorded(&s, "export default async () => { let e; try { price(0) } catch (x) { e = x } buy(1); return [e, price(1) + 1, null.x] }", "", "");
    expect(h, hbc_Kind_Failed, "script", NULL);
    keep(h, first, sizeof first);
    h = recorded(&s, "export default async () => { let e; try { price(0) } catch (x) { e = x } buy(1); return [e, price(1) + 1, price(2) + 1] }", first, "");
    expect(h, hbc_Kind_Done, "", "[\"none\",6,6]");
    CHECK(!strcmp(s.log, "4[2] ") && hb_release(h));
    h = recorded(&s, "export default () => { try { price(0) } catch {} return price(3) + 1 }", first, "");
    expect(h, hbc_Kind_Failed, "different_write", NULL);
    CHECK(!s.len && hb_release(h));

    /* The host can say for each call what it is, and take each line as it is written. */
    hbc_RunContext ctx = from(&s, "", "");
    ctx.mark = shop_mark, ctx.store = shop_store;
    static const char ask_buy[] = "[\"find\",{\"name\":\"buy\",\"ask\":true}]";
    uint8_t count = 0, tool[8], args[8];
    hbc_RunContext queued = {.mark = shop_mark, .answer = queue_buy, .host = &count};
    h = shopping("export default () => Promise.all([buy(0), buy(1)])", ask_buy, &queued, 0);
    CHECK(count == 2);
    for (int i = 0; i < 2; i++) {
        hbc_Event call = hb_next(h, tool, sizeof tool, args, sizeof args);
        CHECK(call.kind == hbc_Kind_Call && call.read == (i == 0) && args[1] == '0' + i);
    }
    CHECK(hb_release(h));
    h = shopping("export default async () => { await buy(0); await buy(1); await buy(10) }", ask_buy, &ctx, 0);
    expect(h, hbc_Kind_Paused, "", "");
    CHECK(!strcmp(s.log, "1[0] 1[1] ") && !hb_checkpoint(h, NULL, 0) && hb_release(h));
    strcpy(first, s.stored);
    CHECK(strstr(first, "\"id\":1,\"read\":true,\"tool\":\"buy\"") && strstr(first, "{\"step\":\"wait\",\"id\":3,\"tool\":\"buy\",\"args\":[10]}\n"));
    ctx = from(&s, first, "");
    ctx.mark = shop_mark, ctx.store = shop_store;
    h = shopping("export default async () => { await buy(1); await buy(2); null.x }", ask_buy, &ctx, 0);
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(!strcmp(s.log, "1[2] ") && !strncmp(s.stored, "{\"step\":\"run\",\"decisions\":{}}\n{\"step\":\"repeat\",\"id\":2}\n", 54) && hb_release(h));
    /* The limit is about what the library keeps. */
    ctx = from(&s, "", "");
    ctx.store = shop_store;
    h = shopping("export default async () => { await buy(1); await buy(2) }", ask_buy, &ctx, 50);
    expect(h, hbc_Kind_Done, "", "null");
    CHECK(strstr(s.stored, "{\"step\":\"call\",\"id\":2") && hb_release(h));

    /* A plan that finds nothing new still takes back the approvals from before it. */
    static const char dry[] = "[{\"name\":\"find\",\"read\":true},{\"name\":\"buy\",\"plan\":true}]", real[] = "[{\"name\":\"find\",\"read\":true},\"buy\"]";
    static const char buys[] = "export default async () => { await find(1); await buy(1) }", breaks[] = "export default async () => { await find(1); null.x }";
    first[0] = 0;
    for (int turn = 0; turn < 4; turn++) {
        ctx = from(&s, first, turn == 1 ? decisions : "");
        ctx.store = shop_store;
        h = shopping(turn % 3 ? breaks : buys, turn % 2 ? real : dry, &ctx, 0);
        expect(h, (hbc_Kind[]){hbc_Kind_Done, hbc_Kind_Failed, hbc_Kind_Failed, hbc_Kind_Paused}[turn], turn % 3 ? "script" : "", turn ? turn == 3 ? "" : NULL : "null");
        CHECK(!strcmp(s.log, turn ? "" : "0[1] 1[1] ") && hb_release(h));
        if (turn == 2) CHECK(!strcmp(s.stored, "{\"step\":\"run\",\"plan\":true,\"decisions\":{}}\n"));
        strcat(first, s.stored);
        if (!turn) snprintf(decisions, sizeof decisions, "{\"approve\":[%.*s]}", 12, asked(first) + 7);
    }

    /* Above its limit the run goes on, and no other can start from it. These calls take 1,179 bytes, and their answers 63. */
    ctx = from(&s, "", "");
    h = shopping("export default async () => { for (let i = 0; i < 9; i++) await buy(i); null.x }", "[\"find\",\"buy\"]", &ctx, 1200);
    expect(h, hbc_Kind_Failed, "script", NULL);
    keep(h, first, sizeof first);
    CHECK(!strcmp(first, "{\"step\":\"start\",\"version\":2,\"lost\":true}\n") && strstr(s.log, "1[8]"));
    h = recorded(&s, "export default () => 1", first, "");
    expect(h, hbc_Kind_Failed, "checkpoint", NULL);
    CHECK(hb_release(h));

    /* What cannot be used starts no script. */
    h = recorded(&s, "export default () => find(1)", "{\"step\":\"start\",\"version\":1}\n", "");
    expect(h, hbc_Kind_Failed, "checkpoint", "\"the checkpoint has version 1, but this library reads version 2\"");
    CHECK(!s.len && hb_release(h) && !hb_checkpoint(0, NULL, 0) && !hb_pending(BYTES("{}"), NULL, 0));
}

/* A state with its record, as a host keeps them while no process has the run. */
static struct { uint8_t bytes[32768]; size_t len; char record[4096]; } saved;

static hbc_SaveStatus state_of(uint64_t h) {
    hbc_Saving size = hb_save_state(h, NULL, 0), s = hb_save_state(h, saved.bytes, sizeof saved.bytes);
    CHECK(s.status == size.status && s.len == size.len && s.len < sizeof saved.bytes && (s.status == hbc_SaveStatus_Saved) == (s.len != 0));
    saved.len = s.len;
    return s.status;
}
static void sleep_now(uint64_t h) {
    CHECK(state_of(h) == hbc_SaveStatus_Saved);
    keep(h, saved.record, sizeof saved.record);
}

static const char SHOP[] = "[{\"name\":\"find\",\"read\":true},\"buy\",{\"name\":\"pay\",\"approve\":true},\"later\",\"price\"]";
static uint64_t wake_with(Shop *s, const char *tools, const char *decisions, hbc_Profile p, bool stored) {
    hbc_RunContext ctx = from(s, saved.record, decisions);
    ctx.epoch_ms = 5000;
    ctx.seed = 99;
    if (stored) ctx.store = shop_store;
    uint64_t h = hb_resume(saved.bytes, saved.len, (const uint8_t *)tools, strlen(tools), &p, &ctx);
    CHECK(h != 0);
    return h;
}
static uint64_t wake(Shop *s, const char *decisions) { return wake_with(s, SHOP, decisions, hb_default_profile(), false); }

/* Nothing of the script runs and nothing goes out. */
static void not_awake(Shop *s, uint64_t h, const char *reason) {
    uint8_t name[32], data[512];
    char start[64];
    hbc_Event e = hb_next(h, name, sizeof name, data, sizeof data);
    int n = snprintf(start, sizeof start, "{\"reason\":\"%s\",\"message\":\"", reason);
    CHECK(e.kind == hbc_Kind_Failed && e.name_len == 5 && !memcmp(name, "state", 5) && !memcmp(data, start, n));
    CHECK(!s->len && !hb_checkpoint(h, NULL, 0) && hb_save_state(h, NULL, 0).status == hbc_SaveStatus_Invalid && hb_release(h));
}
/* {"approve":[id]} or {"answers":{id:answer}} for the first call that needs the host. */
static const char *decide(const char *answer) {
    static char text[128];
    const char *id = asked(saved.record) + 7;
    snprintf(text, sizeof text, answer ? "{\"answers\":{%.*s:%s}}" : "{\"approve\":[%.*s]}", (int)strcspn(id, ","), id, answer);
    return text;
}

static void states(void) {
    Shop s;
    /* The host has one call of `later`, and the other waits in hb_next. An answer that came already is not lost. */
    uint64_t h = recorded(&s, "const seen = new Map(); export default async () => { const r = Math.random(), all = [1, 2, 3].map(n => later(n).then(v => { seen.set(n, v); return v }));"
        "await all[0]; const t = Date.now(); return [await Promise.all(all), [...seen.keys()], t, Date.now(), r === Math.random()] }", "", "");
    uint32_t call = expect(h, hbc_Kind_Call, "later", "[1]");
    CHECK(hb_reply(h, call, false, BYTES("\"a\"")));
    expect(h, hbc_Kind_Call, "later", "[2]");
    sleep_now(h);
    h = wake(&s, "");
    expect(h, hbc_Kind_Failed, "unknown_write", NULL);
    CHECK(!s.len && !strcmp(copy(h, saved.record + 2048, 2048), saved.record) && hb_release(h));
    h = wake(&s, decide("{\"value\":\"b\"}"));
    call = expect(h, hbc_Kind_Call, "later", "[3]");
    expect(h, hbc_Kind_Waiting, "", "");
    CHECK(hb_reply_at(h, call, false, BYTES("\"c\""), 6000));
    expect(h, hbc_Kind_Done, "", "[[\"a\",\"b\",\"c\"],[1,2,3],1000,6000,false]");
    CHECK(!strcmp(s.log, "3[3] ") && hb_release(h));
    /* Sent again, because the host says that nothing happened. */
    h = wake(&s, decide(NULL));
    CHECK(!strcmp(s.log, "3[2] 3[3] ") && hb_release(h));

    /* A call that waits for a person waits on, until somebody decides. */
    h = recorded(&s, "export default async () => { const a = await buy(1); const b = await pay(2); return [a, b, await buy(3), await pay(4)] }", "", "");
    expect(h, hbc_Kind_Paused, "", "");
    CHECK(!strcmp(s.log, "1[1] "));
    sleep_now(h);
    h = wake(&s, "");
    expect(h, hbc_Kind_Paused, "", "");
    CHECK(!s.len);
    sleep_now(h);
    h = wake(&s, decide(NULL));
    CHECK(!strcmp(s.log, "2[2] 1[3] "));
    expect(h, hbc_Kind_Paused, "", "");
    char older[4096];
    strcpy(older, saved.record);
    sleep_now(h);
    /* A corrected script starts from the same record, and what was made before and after the state is not made again. */
    h = recorded(&s, "export default async () => [await buy(1), await pay(2), await buy(3), 'new']", saved.record, "");
    expect(h, hbc_Kind_Done, "", "[{\"n\":1},{\"n\":1},{\"n\":1},\"new\"]");
    CHECK(!s.len && hb_release(h));
    h = wake(&s, decide("{\"error\":\"too much\"}"));
    expect(h, hbc_Kind_Failed, "script", "\"Error: too much\"");
    CHECK(!s.len && hb_release(h));

    /* The record has to be the one of that moment. */
    size_t len = strlen(saved.record);
    strcpy(saved.record + len, "{\"step\":\"resume\",\"decisions\":{}}\n");
    not_awake(&s, wake(&s, ""), "stale");
    strcpy(saved.record, older);
    not_awake(&s, wake(&s, ""), "checkpoint");
    not_awake(&s, wake(&s, "{\"approve\":[]}"), "checkpoint");

    /* With a store, the first line says that the run goes on, so that nobody else can go on from this state. */
    hbc_RunContext ctx = from(&s, "", "");
    ctx.store = shop_store;
    h = shopping("export default async () => { await buy(1); return pay(2) }", SHOP, &ctx, 0);
    expect(h, hbc_Kind_Paused, "", "");
    CHECK(state_of(h) == hbc_SaveStatus_Saved && hb_release(h));
    strcpy(saved.record, s.stored);
    h = wake_with(&s, SHOP, decide(NULL), hb_default_profile(), true);
    expect(h, hbc_Kind_Done, "", "{\"n\":1}");
    CHECK(!strcmp(s.log, "2[2] ") && !strncmp(s.stored, "{\"step\":\"resume\",\"decisions\":{\"approve\":[\"2-", 44) && hb_release(h));
    len = strlen(saved.record);
    strcpy(saved.record + len, s.stored);
    not_awake(&s, wake(&s, ""), "stale");
    h = recorded(&s, "export default async () => { await buy(1); return pay(2) }", saved.record, "");
    expect(h, hbc_Kind_Done, "", "{\"n\":1}");
    CHECK(!s.len && hb_release(h));
    saved.record[len] = 0;

    /* Other tools, damage and limits. */
    not_awake(&s, wake_with(&s, "[\"find\",\"buy\",\"pay\",\"price\",\"later\"]", "", hb_default_profile(), false), "tools");
    for (size_t i = 0; i < saved.len; i += 7) {
        saved.bytes[i] ^= 1;
        not_awake(&s, wake(&s, ""), "damaged");
        saved.bytes[i] ^= 1;
    }
    hbc_Profile p = hb_default_profile();
    p.options.limits.memory_bytes = 100000;
    not_awake(&s, wake_with(&s, SHOP, "", p, false), "limits");
    CHECK(!hb_resume(saved.bytes, saved.len, BYTES("[1]"), &p, &ctx));
    h = wake(&s, "{\"skip\":[\"1-00000000\"]}");
    expect(h, hbc_Kind_Failed, "checkpoint", "\"skip is for a run from the top\"");
    CHECK(!s.len && hb_release(h));

    /* Steps and calls that are used stay used, and a limit can only go down. */
    h = recorded(&s, "export default async () => { for (let i = 0; i < 9000; i++); await pay(1); for (let i = 0; i < 9000; i++); return buy(2) }", "", "");
    expect(h, hbc_Kind_Paused, "", "");
    sleep_now(h);
    p = hb_native_profile();
    h = wake_with(&s, SHOP, decide(NULL), p, false);
    expect(h, hbc_Kind_Done, "", "{\"n\":1}");
    CHECK(hb_release(h));
    p.options.limits.steps = 5000;
    not_awake(&s, wake_with(&s, SHOP, decide(NULL), p, false), "limits");
    p.options.limits.steps = 15000;
    h = wake_with(&s, SHOP, decide(NULL), p, false);
    expect(h, hbc_Kind_Failed, "steps", "\"\"");
    CHECK(!strcmp(s.log, "2[1] ") && hb_release(h));
    p = hb_default_profile();
    h = recorded(&s, "export default async () => { for (let i = 0; i < 31; i++) await buy(i); await pay(1); return buy(2) }", "", "");
    expect(h, hbc_Kind_Paused, "", "");
    sleep_now(h);
    h = wake_with(&s, SHOP, decide(NULL), hb_native_profile(), false);
    expect(h, hbc_Kind_Failed, "call_limit", "\"\"");
    CHECK(!strcmp(s.log, "2[1] ") && hb_release(h));

    /* Files that are imported later, from a prepared program. */
    hbc_Preparation made = hb_prepare_task(BYTES("{\"entry\":\"app/main\",\"export\":\"run\",\"modules\":{\"app/main\":"
        "\"import {n} from '../lib'; export async function run(x) { const y = await later(n + x); return (await import('./rate')).default * y }\","
        "\"lib\":\"export const n = 3\",\"app/rate\":\"export default 7\"}}"), BYTES(SHOP));
    CHECK(made.program);
    h = hb_start_prepared(made.program, BYTES("2"));
    sleep_now(h);
    CHECK(hb_release_program(made.program));
    h = wake(&s, "");
    call = expect(h, hbc_Kind_Call, "later", "[5]");
    CHECK(hb_reply(h, call, false, BYTES("6")));
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(state_of(h) == hbc_SaveStatus_Ended && hb_release(h));

    /* No tool got this call after all, so it goes out when the run goes on. */
    h = recorded(&s, "export default async () => await later(1) + await later(2)", "", "");
    call = expect(h, hbc_Kind_Call, "later", "[1]");
    CHECK(hb_unsend(h, call));
    sleep_now(h);
    h = wake(&s, "");
    call = expect(h, hbc_Kind_Call, "later", "[1]");
    CHECK(hb_reply(h, call, false, BYTES("4")));
    call = expect(h, hbc_Kind_Call, "later", "[2]");
    CHECK(hb_reply(h, call, false, BYTES("5")));
    expect(h, hbc_Kind_Done, "", "9");
    CHECK(hb_release(h));

    /* No state: a plain value that waits, writes to repeat, a record that is lost, and other handles. */
    h = recorded(&s, "export default () => price(1) + pay(2)", "", "");
    CHECK(state_of(h) == hbc_SaveStatus_Ended && hb_release(h));
    h = recorded(&s, "export default async () => { await buy(1); await buy(2); throw 1 }", "", "");
    keep(h, saved.record, sizeof saved.record);
    ctx = from(&s, saved.record, "");
    ctx.answer = NULL;
    h = shopping("export default async () => { await buy(1); await find(5); await buy(2) }", SHOP, &ctx, 0);
    CHECK(state_of(h) == hbc_SaveStatus_Repeating);
    call = expect(h, hbc_Kind_Call, "find", "[5]");
    CHECK(hb_reply(h, call, false, BYTES("1")));
    expect(h, hbc_Kind_Done, "", "null");
    CHECK(hb_release(h));
    ctx = from(&s, "", "");
    h = shopping("export default async () => { for (let i = 0; i < 9; i++) await buy(i); await later(1) }", SHOP, &ctx, 1200);
    CHECK(state_of(h) == hbc_SaveStatus_TooLarge && hb_release(h) && state_of(h) == hbc_SaveStatus_Invalid);
}

typedef struct { char text[128]; size_t len; int asked, limit; } Console;

static void write_line(uint8_t *host, uint32_t stream, const uint8_t *text, size_t len) {
    Console *c = (Console *)host;
    c->len += snprintf(c->text + c->len, sizeof c->text - c->len, "%u:%.*s", stream, (int)len, text);
}

static bool stop_at_limit(uint8_t *host) {
    Console *c = (Console *)host;
    return ++c->asked > c->limit;
}

static void output_and_stop(void) {
    Console c = {.limit = 1000000};
    taskmap_RunOptions opts = {.limits = hb_default_policy()};
    hbc_RunContext ctx = {.seed = 1, .write = write_line, .host = (uint8_t *)&c};
    uint64_t h = hb_start_with_context(BYTES("console.log('load'); export default async x => { print('a', {b: [x]});"
                                             "console.log('π', await ask()); console.warn('c'); console.info(4); return 1 }"), BYTES("2"), BYTES("[\"ask\"]"), &opts, &ctx);
    CHECK(!strcmp(c.text, "1:load\n1:a { b: [ 2 ] }\n"));
    CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "ask", "[]"), false, BYTES("3")));
    CHECK(!strcmp(c.text, "1:load\n1:a { b: [ 2 ] }\n1:π 3\n2:c\n1:4\n"));
    expect(h, hbc_Kind_Done, "", "1");
    CHECK(hb_release(h));

    /* No second thread: the VM asks at least every 1,024 steps while the script runs. A waiting run asks nothing. */
    ctx.write = NULL;
    ctx.stop = stop_at_limit;
    const char spin[] = "export default async n => { console.log(1); await ask(); for (let i = 0; i < n; i++) {} return 1 }";
    h = hb_start_with_context(BYTES(spin), BYTES("50000"), BYTES("[\"ask\"]"), &opts, &ctx);
    CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "ask", "[]"), false, BYTES("3")));
    expect(h, hbc_Kind_Done, "", "1");
    CHECK(hb_release(h) && c.asked > 40 && c.asked < 200);
    h = hb_start_with_context(BYTES(spin), BYTES("50000"), BYTES("[\"ask\"]"), &opts, &ctx);
    c.limit = c.asked + 20;
    CHECK(hb_reply(h, expect(h, hbc_Kind_Call, "ask", "[]"), false, BYTES("3")));
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    expect(h, hbc_Kind_Closed, "", "");
    CHECK(hb_release(h) && c.asked == c.limit + 1);
}

static void preparation(void) {
    const char task[] = "{\"entry\":\"a\",\"export\":\"run\",\"requires\":{\"max_calls\":1},\"modules\":{"
        "\"a\":\"let n=0; export function run(x) { return [++n,x] }\"}}";
    hbc_Preparation p = hb_prepare_task(BYTES("{}"), BYTES("[]"));
    CHECK(!p.program && !p.failure);
    p = hb_prepare_task(BYTES(task), BYTES("[\"ask\",\"ask\"]"));
    CHECK(!p.program && !p.failure);
    taskmap_RunPolicy limits = hb_default_policy();
    limits.steps = 0;
    p = hb_prepare_task_with_policy(BYTES(task), BYTES("[]"), &limits);
    CHECK(!p.program && !p.failure);

    limits = hb_default_policy();
    limits.max_calls = 0;
    p = hb_prepare_task_with_policy(BYTES(task), BYTES("[]"), &limits);
    CHECK(!p.program && p.failure);
    expect(p.failure, hbc_Kind_Failed, "requirements", "\"\"");
    expect(p.failure, hbc_Kind_Closed, "", "");
    CHECK(hb_release(p.failure));
    p = hb_prepare_task(BYTES("{\"entry\":\"a\",\"export\":\"run\",\"modules\":{"
                              "\"a\":\"import './missing'; export function run(){}\"}}"), BYTES("[]"));
    CHECK(!p.program && p.failure);
    expect(p.failure, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(p.failure));
    p = hb_prepare_task(BYTES("{\"entry\":\"a\",\"export\":\"run\",\"modules\":{\"a\":\"export const =\"}}"), BYTES("[]"));
    CHECK(!p.program && p.failure);
    expect(p.failure, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(p.failure));

    p = hb_prepare_task(BYTES(task), BYTES("[]"));
    CHECK(p.program && !p.failure);
    uint64_t old = p.program;
    CHECK(hb_release_program(old));
    p = hb_prepare_task(BYTES(task), BYTES("[]"));
    CHECK(p.program && p.program != old && !p.failure);
    CHECK(!hb_start_prepared(old, BYTES("0")));
    CHECK(!hb_release_program(old));
    for (int i = 0; i < 3; ++i) {
        uint64_t h = hb_start_prepared(p.program, BYTES("42"));
        CHECK(h);
        expect(h, hbc_Kind_Done, "", "[1,42]");
        CHECK(!hb_release_program(p.program));
        CHECK(hb_release(h));
    }
    CHECK(hb_release_program(p.program));
}

static void prepared_runs(void) {
    char task[] = "{\"entry\":\"app\",\"export\":\"run\",\"modules\":{"
        "\"init\":\"export const base = await ask('init')\","
        "\"app\":\"import {base} from './init'; export async function run(x) {"
        "if (Object.prototype.used) throw 'leak'; Object.prototype.used=true;"
        "const y=await ask(x+base); if (x<0) return ask(); globalThis.ask=null;"
        "return y * (await import('./rate')).default; }\",\"rate\":\"export default 7\"}}";
    char grants[] = "[\"ask\"]", input[] = "2";
    taskmap_RunPolicy limits = hb_default_policy();
    limits.max_calls = 2;
    hbc_Preparation p = hb_prepare_task_with_policy(BYTES(task), BYTES(grants), &limits);
    CHECK(p.program && !p.failure);
    memset(task, 0, sizeof task);
    memset(grants, 0, sizeof grants);
    limits.max_calls = 0;
    CHECK(hb_effective_limits(p.program).pending_calls == 2);
    pthread_t t;
    CHECK(!pthread_create(&t, NULL, other_thread, &p.program));
    CHECK(!pthread_join(t, NULL));
    expect(p.program, hbc_Kind_Invalid, "", "");
    CHECK(!hb_release(p.program));
    CHECK(!hb_start_prepared(p.program, BYTES("{")));

    /* While serving the first call, reenter the same program and finish B first. */
    uint64_t a = hb_start_prepared(p.program, BYTES(input));
    CHECK(a && hb_effective_limits(a).max_calls == 2);
    memset(input, 0, sizeof input);
    CHECK(!hb_start_prepared(a, BYTES("0")));
    CHECK(!hb_release_program(a));
    uint32_t ca = expect(a, hbc_Kind_Call, "ask", "[\"init\"]");
    uint64_t b = hb_start_prepared(p.program, BYTES("10"));
    CHECK(b && b != a);
    uint32_t cb = expect(b, hbc_Kind_Call, "ask", "[\"init\"]");
    CHECK(ca == cb && !hb_release_program(p.program));
    CHECK(hb_reply(b, cb, false, BYTES("4")));
    cb = expect(b, hbc_Kind_Call, "ask", "[14]");
    CHECK(hb_reply(b, cb, false, BYTES("9")));
    expect(b, hbc_Kind_Done, "", "63");
    CHECK(hb_release(b));
    CHECK(!hb_release_program(p.program));
    expect(a, hbc_Kind_Waiting, "", "");
    CHECK(hb_reply(a, ca, false, BYTES("3")));
    ca = expect(a, hbc_Kind_Call, "ask", "[5]");
    CHECK(hb_reply(a, ca, false, BYTES("6")));
    expect(a, hbc_Kind_Done, "", "42");
    CHECK(hb_release(a));

    a = hb_start_prepared(p.program, BYTES("1"));
    ca = expect(a, hbc_Kind_Call, "ask", "[\"init\"]");
    CHECK(hb_cancel(a));
    CHECK(hb_reply(a, ca, false, BYTES("1")) && !hb_reply(a, ca, false, BYTES("1")));
    expect(a, hbc_Kind_Failed, "cancelled", "\"\"");
    CHECK(hb_release(a));
    b = hb_start_prepared(p.program, BYTES("2"));
    CHECK(expect(b, hbc_Kind_Call, "ask", "[\"init\"]") == ca);
    CHECK(!hb_reply(a, ca, false, BYTES("1")));
    CHECK(hb_release(b));

    /* Neither an exhausted budget nor a modified global survives a start. */
    for (int i = 0; i < 2; ++i) {
        a = i ? hb_start_prepared(p.program, BYTES("2")) : hb_start_prepared(p.program, BYTES("-1"));
        ca = expect(a, hbc_Kind_Call, "ask", "[\"init\"]");
        CHECK(hb_reply(a, ca, false, BYTES("3")));
        ca = expect(a, hbc_Kind_Call, "ask", i ? "[5]" : "[2]");
        CHECK(hb_reply(a, ca, false, BYTES("6")));
        if (i) expect(a, hbc_Kind_Done, "", "42");
        else expect(a, hbc_Kind_Failed, "call_limit", "\"\"");
        CHECK(hb_release(a));
    }
    CHECK(hb_release_program(p.program));
    CHECK(!hb_release_program(p.program));
    CHECK(!hb_start_prepared(p.program, BYTES("0")));
    CHECK(!hb_effective_limits(p.program).steps);
}

static void exact_integers(void) {
    taskmap_RunOptions opts = {.limits = hb_default_policy(), .exact_integers = true};
    const char task[] = "{\"entry\":\"m\",\"export\":\"run\",\"modules\":{\"m\":"
        "\"export async function run(x){ const id=await lookup(x); return save(id) }\"}}";
    const char tools[] = "[\"lookup\",\"save\"]";
    /* Even module initialization must not dispatch before input validation. */
    uint64_t h = hb_start_with_options(BYTES("await save(1); export default x=>x"),
        BYTES("{\"ids\":[9.0071992547409911e15]}"), BYTES(tools), &opts);
    expect(h, hbc_Kind_Failed, "script", "\"RangeError: unsafe integer: use a decimal string\"");
    CHECK(hb_release(h));
    h = hb_start_task_with_options(BYTES(task), BYTES("-9007199254740992"), BYTES(tools), &opts);
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));
    h = hb_start_with_options(BYTES("export default () => save([Number.MAX_SAFE_INTEGER+1])"),
                              BYTES("0"), BYTES(tools), &opts);
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));
    h = hb_start_with_options(BYTES("export default () => ({id:-1e16})"), BYTES("0"), BYTES(tools), &opts);
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));

    hbc_Preparation p = hb_prepare_task_with_options(BYTES(task), BYTES(tools), &opts);
    CHECK(p.program && !p.failure);
    opts.exact_integers = false;
    h = hb_start_prepared(p.program, BYTES("9007199254740993"));
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));
    h = hb_start_prepared(p.program, BYTES("7"));
    uint32_t call = expect(h, hbc_Kind_Call, "lookup", "[7]");
    CHECK(hb_reply(h, call, false, BYTES("{\"id\":-90071992547409930E-1}")));
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));

    const char id[] = "\"9007199254740993\"";
    h = hb_start_prepared(p.program, BYTES(id));
    call = expect(h, hbc_Kind_Call, "lookup", "[\"9007199254740993\"]");
    CHECK(hb_reply(h, call, false, BYTES(id)));
    call = expect(h, hbc_Kind_Call, "save", "[\"9007199254740993\"]");
    CHECK(hb_reply(h, call, false, BYTES(id)));
    expect(h, hbc_Kind_Done, "", id);
    CHECK(hb_release(h));
    CHECK(hb_release_program(p.program));

    h = hb_start(BYTES("export default x=>x"), BYTES("9007199254740993"), BYTES("[]"));
    expect(h, hbc_Kind_Done, "", "9007199254740992");
    CHECK(hb_release(h));
}

static void cancelled(uint64_t h, uint64_t token) {
    CHECK(h && !hb_interrupt(token));
    CHECK(hb_attempt_polls(token) == -1);
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    expect(h, hbc_Kind_Closed, "", "");
    CHECK(hb_release(h));
}

static void run_context(void) {
    const int64_t limit = INT64_C(8640000000000000);
    const char tools[] = "[\"ask\"]";
    taskmap_RunOptions opts = {.limits = hb_default_policy(), .exact_integers = true};
    hbc_RunContext ctx = {.epoch_ms = -limit, .seed = UINT64_MAX};
    /* Delay the first random draw until after a host reply. */
    const char source[] = "export default async () => { await ask(new Date().toISOString());"
        "return [new Date().toISOString(), Math.floor(Math.random()*1e9)] }";
    uint64_t h = hb_start_with_context(BYTES(source), BYTES("0"), BYTES(tools), &opts, &ctx);
    CHECK(h);
    memset(&ctx, 0, sizeof ctx);
    uint32_t call = expect(h, hbc_Kind_Call, "ask", "[\"-271821-04-20T00:00:00.000Z\"]");
    CHECK(!hb_reply_at(h, call, false, BYTES("0"), limit + 1));
    CHECK(!hb_reply_at(h, call, false, BYTES("0"), -limit - 1));
    CHECK(hb_reply_at(h, call, false, BYTES("0"), limit));
    expect(h, hbc_Kind_Done, "", "[\"+275760-09-13T00:00:00.000Z\",973339670]");
    CHECK(hb_release(h));

    /* A zero-initialized C context has epoch 0 and seed 0, a legacy start epoch 0 and seed 1. */
    for (int i = 0; i < 2; ++i) {
        h = i ? hb_start_with_context(BYTES(source), BYTES("0"), BYTES(tools), &opts, &ctx)
              : hb_start(BYTES(source), BYTES("0"), BYTES(tools));
        CHECK(h);
        call = expect(h, hbc_Kind_Call, "ask", "[\"1970-01-01T00:00:00.000Z\"]");
        CHECK(hb_reply(h, call, false, BYTES("0")));
        expect(h, hbc_Kind_Done, "", i ? "[\"1970-01-01T00:00:00.000Z\",52790873]" : "[\"1970-01-01T00:00:00.000Z\",280835050]");
        CHECK(hb_release(h));
    }

    const char task[] = "{\"entry\":\"m\",\"export\":\"run\",\"modules\":{\"m\":"
        "\"function draw(){return Math.floor(Math.random()*1e9)}"
        "await ask(String(Date.now()),draw()); export async function run(){"
        "try { await ask(Temporal.Now.plainDateISO().toString(),draw()) }"
        "catch { return [new Date().toISOString(),draw()] } }\"}}";
    hbc_Preparation p = hb_prepare_task_with_options(BYTES(task), BYTES(tools), &opts);
    CHECK(p.program && !p.failure);
    ctx.epoch_ms = INT64_MIN;
    ctx.attempt = hb_new_attempt();
    CHECK(ctx.attempt);
    CHECK(!hb_start_with_context(BYTES(source), BYTES("0"), BYTES(tools), &opts, &ctx));
    CHECK(!hb_start_task_with_context(BYTES(task), BYTES("0"), BYTES(tools), &opts, &ctx));
    ctx.epoch_ms = limit + 1;
    CHECK(!hb_start_prepared_with_context(p.program, BYTES("0"), &ctx));
    CHECK(hb_interrupt(ctx.attempt));
    ctx.epoch_ms = 0;
    h = hb_start_prepared_with_context(p.program, BYTES("0"), &ctx);
    cancelled(h, ctx.attempt);

    /* Interleave two independent clocks, then replay the first on recycled storage
       and through the one-shot module-map entry. Draws follow QuickJS xorshift64*. */
    ctx = (hbc_RunContext){.epoch_ms = INT64_C(1709164800000), .seed = 42};
    for (int i = 0; i < 3; ++i) {
        h = i == 2 ? hb_start_task_with_context(BYTES(task), BYTES("0"), BYTES(tools), &opts, &ctx)
                   : hb_start_prepared_with_context(p.program, BYTES("0"), &ctx);
        CHECK(h);
        call = expect(h, hbc_Kind_Call, "ask", "[\"1709164800000\",339085264]");
        if (!i) {
            hbc_RunContext other = {.epoch_ms = -1, .seed = 2};
            uint64_t b = hb_start_prepared_with_context(p.program, BYTES("0"), &other);
            CHECK(b);
            uint32_t first = expect(b, hbc_Kind_Call, "ask", "[\"-1\",561670100]");
            CHECK(!hb_reply_at(b, first, false, BYTES("{"), 0));
            CHECK(!hb_reply_at(b, first + 1, false, BYTES("0"), 0));
            CHECK(hb_reply(b, first, false, BYTES("0")));
            uint32_t second = expect(b, hbc_Kind_Call, "ask", "[\"1969-12-31\",342274506]");
            CHECK(hb_reply_at(b, second, true, BYTES("0"), 1));
            expect(b, hbc_Kind_Done, "", "[\"1970-01-01T00:00:00.001Z\",462054608]");
            CHECK(hb_release(b));
        }
        CHECK(hb_reply_at(h, call, false, BYTES("0"), INT64_C(1709251200000)));
        uint32_t next = expect(h, hbc_Kind_Call, "ask", "[\"2024-03-01\",782255847]");
        CHECK(!hb_reply_at(h, call, true, BYTES("0"), -1));
        CHECK(hb_reply(h, next, true, BYTES("0")));
        expect(h, hbc_Kind_Done, "", "[\"2024-03-01T00:00:00.000Z\",790137045]");
        CHECK(hb_release(h));
    }
    CHECK(hb_release_program(p.program));
}

typedef struct { uint64_t token; bool accepted; } Signal;

static void *signal_attempt(void *arg) {
    Signal *s = arg;
    CHECK(!blood_thread_enter());
    s->accepted = hb_interrupt(s->token);
    CHECK(!blood_last_trap_code());
    blood_thread_leave();
    return NULL;
}

static void interruption(void) {
    taskmap_RunOptions opts = {.limits = hb_default_policy(), .exact_integers = true};
    const char task[] = "{\"entry\":\"m\",\"export\":\"run\",\"modules\":{\"m\":"
        "\"let n=0; export function run(wait){ ++n; return wait ? ask(n) : n }\"}}";
    const char tools[] = "[\"ask\"]";
    uint64_t token = hb_new_attempt();
    CHECK(token && hb_attempt_polls(token) == 0);
    CHECK(!hb_start_task_attempt(BYTES(task), BYTES("{"), BYTES(tools), &opts, token));
    CHECK(hb_release_attempt(token));
    CHECK(!hb_release_attempt(token));
    CHECK(!hb_interrupt(token));
    CHECK(!hb_interrupt(0));
    CHECK(!hb_interrupt(UINT64_MAX));
    CHECK(!hb_start_task_attempt(BYTES(task), BYTES("true"), BYTES(tools), &opts, token));

    /* A request before entry must win even over module initialization. */
    token = hb_new_attempt();
    CHECK(hb_interrupt(token));
    CHECK(!hb_interrupt(token));
    uint64_t h = hb_start_attempt(BYTES("await ask(1); export default x=>x"), BYTES("0"), BYTES(tools), &opts, token);
    cancelled(h, token);

    token = hb_new_attempt();
    h = hb_start_task_attempt(BYTES(task), BYTES("true"), BYTES(tools), &opts, token);
    CHECK(h && hb_attempt_polls(token) > 0);
    CHECK(!hb_release_attempt(token));
    CHECK(!hb_interrupt(h));
    CHECK(!hb_release(token));
    CHECK(!hb_start_task_attempt(BYTES(task), BYTES("true"), BYTES(tools), &opts, token));
    CHECK(hb_interrupt(token));
    /* No undispatched call escapes on the next read. */
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    CHECK(hb_release(h));

    hbc_Preparation p = hb_prepare_task_with_options(BYTES(task), BYTES(tools), &opts);
    CHECK(p.program && !p.failure);
    CHECK(!hb_start_prepared_attempt(p.program, BYTES("true"), 0));
    CHECK(!hb_start_prepared_attempt(p.program, BYTES("true"), p.program));
    token = hb_new_attempt();
    CHECK(hb_interrupt(token));
    h = hb_start_prepared_attempt(p.program, BYTES("true"), token);
    cancelled(h, token);

    token = hb_new_attempt();
    h = hb_start_prepared_attempt(p.program, BYTES("true"), token);
    uint32_t call = expect(h, hbc_Kind_Call, "ask", "[1]");
    CHECK(hb_interrupt(token));
    CHECK(hb_reply(h, call, false, BYTES("1")) && !hb_reply(h, call, false, BYTES("1")));
    cancelled(h, token);

    uint64_t old = token;
    token = hb_new_attempt();
    h = hb_start_prepared_attempt(p.program, BYTES("true"), token);
    CHECK(h && token != old && !hb_interrupt(old));
    call = expect(h, hbc_Kind_Call, "ask", "[1]");
    CHECK(hb_reply(h, call, false, BYTES("42")));
    CHECK(!hb_interrupt(token));
    expect(h, hbc_Kind_Done, "", "42");
    CHECK(hb_release(h));

    token = hb_new_attempt();
    h = hb_start_prepared_attempt(p.program, BYTES("true"), token);
    CHECK(hb_release(h));
    CHECK(!hb_interrupt(token));

    /* Each race has exactly one winner, regardless of thread scheduling. */
    for (int i = 0; i < 64; ++i) {
        Signal s = {.token = hb_new_attempt()};
        CHECK(s.token);
        pthread_t t;
        CHECK(!pthread_create(&t, NULL, signal_attempt, &s));
        h = hb_start_prepared_attempt(p.program, BYTES("false"), s.token);
        CHECK(h);
        CHECK(!pthread_join(t, NULL));
        if (s.accepted) cancelled(h, s.token);
        else {
            expect(h, hbc_Kind_Done, "", "1");
            expect(h, hbc_Kind_Closed, "", "");
            CHECK(hb_release(h));
        }
        CHECK(!hb_start_prepared_attempt(p.program, BYTES("false"), s.token));
    }
    CHECK(hb_release_program(p.program));
}

static void cell(uint64_t s, const char *source, hbc_Kind kind, const char *name, const char *json) {
    hbc_RunContext context = {.epoch_ms = 5, .seed = 1};
    CHECK(hb_run_cell(s, (const uint8_t *)source, strlen(source), &context));
    expect(s, kind, name, json);
}

static void repair_is(uint64_t s, const char *json) {
    uint8_t data[256];
    CHECK(hb_failure(s, data, sizeof data) == strlen(json) && !memcmp(data, json, strlen(json)));
}

static void sessions(void) {
    hbc_Profile p = hb_default_profile();
    hbc_RunContext context = {.epoch_ms = 5, .seed = 1};
    CHECK(!hb_open_session(BYTES("[\"\"]"), &p));
    uint64_t s = hb_open_session(BYTES("[\"ask\"]"), &p);
    CHECK(s != 0);
    CHECK(hb_effective_limits(s).steps == 100000);
    expect(s, hbc_Kind_Closed, "", "");
    CHECK(!hb_cancel(s));

    cell(s, "let n = 1; const next = () => ++n", hbc_Kind_Done, "undefined", "\"undefined\"");
    expect(s, hbc_Kind_Closed, "", "");
    cell(s, "next(); ({ n, now: Date.now() })", hbc_Kind_Done, "", "{\"n\":2,\"now\":5}");
    cell(s, "const n = 10; return next.name", hbc_Kind_Done, "", "\"next\"");
    cell(s, "next()", hbc_Kind_Done, "", "11");
    cell(s, "next", hbc_Kind_Done, "function", "\"[Function next]\"");
    cell(s, "({ n: 1n })", hbc_Kind_Done, "object", "\"{ n: 1n }\"");
    cell(s, "for (;;);", hbc_Kind_Failed, "steps", "\"\"");
    cell(s, "const all = []; for (;;) all.push(new Array(1000).fill(1))", hbc_Kind_Failed, "memory", "\"\"");
    cell(s, "all.length = 0; n", hbc_Kind_Done, "", "11");
    uint8_t name[8], data[256];
    const char *broken = "const read = x =>\n  x.y;\nlet lost = null.x";
    CHECK(hb_run_cell(s, (const uint8_t *)broken, strlen(broken), &context));
    hbc_Event e = hb_next(s, name, sizeof name, data, sizeof data);
    CHECK(e.kind == hbc_Kind_Failed && e.line == 3 && e.column == 16);
    /* A function of an older cell throws: the place is not in this source. */
    cell(s, "read(null)", hbc_Kind_Failed, "script", "\"TypeError: cannot read property 'y' of null (cell 10, line 2, column 4)\"");

    /* What the script may have meant can be a name of an earlier cell, also when a function of an earlier cell throws. */
    cell(s, "const customers = [1], pick = row => row.id.name", hbc_Kind_Done, "undefined", NULL);
    CHECK(hb_failure(s, data, sizeof data) == 0);
    cell(s, "customrs", hbc_Kind_Failed, "script", NULL);
    repair_is(s, "{\"kind\":\"ReferenceError\",\"suggestions\":[\"customers\"]}");
    cell(s, "pick({ idd: 1 })", hbc_Kind_Failed, "script", "\"TypeError: cannot read property 'name' of undefined (cell 12, line 1, column 44)\"");
    repair_is(s, "{\"kind\":\"TypeError\",\"suggestions\":[\"row.idd\"]}");
    cell(s, "1", hbc_Kind_Done, "", "1");
    CHECK(hb_failure(s, data, sizeof data) == 0);

    CHECK(hb_run_cell(s, BYTES("const late = ask(1); late.then(x => { n = x }); 'value'"), &context));
    uint32_t call = expect(s, hbc_Kind_Call, "ask", "[1]");
    expect(s, hbc_Kind_Waiting, "", "");
    CHECK(!hb_run_cell(s, BYTES("1"), &context));
    CHECK(!hb_reply(s, call, false, BYTES("{")));
    CHECK(hb_reply(s, call, false, BYTES("7")));
    expect(s, hbc_Kind_Done, "", "\"value\"");
    cell(s, "[n, await late]", hbc_Kind_Done, "", "[7,7]");

    CHECK(hb_run_cell(s, BYTES("n = 8; await ask(2); n = 9"), &context));
    call = expect(s, hbc_Kind_Call, "ask", "[2]");
    CHECK(hb_cancel(s));
    expect(s, hbc_Kind_Failed, "cancelled", "\"\"");
    /* Its record takes the answer, but the script does not go on. */
    CHECK(hb_reply(s, call, false, BYTES("0")));
    cell(s, "n", hbc_Kind_Done, "", "8");
    /* The value is there, and only a call that nothing needs is open. */
    CHECK(hb_run_cell(s, BYTES("ask(3); 'value'"), &context));
    call = expect(s, hbc_Kind_Call, "ask", "[3]");
    CHECK(hb_cancel(s));
    expect(s, hbc_Kind_Done, "", "\"value\"");

    /* The record of a cell that failed: a corrected cell goes on from it, and gets the recorded answer. */
    CHECK(hb_run_cell(s, BYTES("const paid = await ask(3); paid.x.y"), &context));
    CHECK(hb_reply(s, expect(s, hbc_Kind_Call, "ask", "[3]"), false, BYTES("30")));
    expect(s, hbc_Kind_Failed, "script", NULL);
    static uint8_t record[4096];
    context.checkpoint = record;
    context.checkpoint_len = hb_checkpoint(s, record, sizeof record);
    CHECK(context.checkpoint_len > 0 && context.checkpoint_len <= sizeof record);
    CHECK(hb_run_cell(s, BYTES("const paid = await ask(3); paid"), &context));
    expect(s, hbc_Kind_Done, "", "30");
    /* One that cannot be used runs nothing, and the session goes on. */
    context.checkpoint_len = 5;
    CHECK(hb_run_cell(s, BYTES("n = 0"), &context));
    expect(s, hbc_Kind_Failed, "checkpoint", NULL);
    repair_is(s, "{\"kind\":\"\",\"suggestions\":[]}");
    static const uint8_t lost[] = "{\"step\":\"start\",\"version\":2,\"seed\":\"1\",\"now\":5}\n"
        "{\"step\":\"queue\",\"id\":1,\"tool\":\"ask\",\"args\":[7]}\n{\"step\":\"sent\",\"id\":1}\n";
    context.checkpoint = lost;
    context.checkpoint_len = sizeof lost - 1;
    CHECK(hb_run_cell(s, BYTES("await ask(7)"), &context));
    expect(s, hbc_Kind_Failed, "unknown_write", NULL);
    repair_is(s, "{\"kind\":\"\",\"suggestions\":[]}");
    context.checkpoint_len = 0;
    cell(s, "n", hbc_Kind_Done, "", "8");
    CHECK(hb_failure(s, data, sizeof data) == 0);

    context.attempt = hb_new_attempt();
    CHECK(hb_interrupt(context.attempt));
    CHECK(hb_run_cell(s, BYTES("n = 10"), &context));
    expect(s, hbc_Kind_Failed, "cancelled", "\"\"");
    CHECK(!hb_run_cell(s, BYTES("n = 10"), &context));
    cell(s, "n", hbc_Kind_Done, "", "8");
    context.attempt = 0;
    context.epoch_ms = INT64_MAX;
    CHECK(!hb_run_cell(s, BYTES("1"), &context));
    static const uint8_t spaces[40000];
    context.epoch_ms = 0;
    CHECK(!hb_run_cell(s, spaces, sizeof spaces, &context));
    CHECK(!hb_run_cell(s, (const uint8_t *)"\"\xff\"", 3, &context));
    CHECK(hb_run_cell(s, BYTES("await ask(4)"), &context));
    CHECK(hb_release(s));
    CHECK(!hb_run_cell(s, BYTES("1"), &context));
    uint64_t run = start("export default () => 1");
    CHECK(!hb_run_cell(run, BYTES("1"), &context));
    CHECK(hb_save_session(run, NULL, 0).status == hbc_SaveStatus_Invalid);
    CHECK(hb_release(run));
}

static bool third_poll(uint8_t *host) { return ++*host == 3; }
static void drop_line(uint8_t *host, const uint8_t *text, size_t len) { (void)host, (void)text, (void)len; }

static hbc_Answer no_json(uint8_t *host, uint32_t tool, const uint8_t *args, size_t len, bool read) {
    (void)host, (void)tool, (void)args, (void)len, (void)read;
    return (hbc_Answer){.kind = hbc_AnswerKind_Resolve, .data = (const uint8_t *)"{", .data_len = 1};
}

static uint64_t restore(const uint8_t *text, size_t len, const char *tools, hbc_Profile p) {
    uint64_t s = hb_restore_session(text, len, (const uint8_t *)tools, strlen(tools), &p);
    CHECK(s != 0);
    return s;
}

static void session_states(void) {
    hbc_Profile p = hb_default_profile();
    const char *tools = "[{\"name\":\"pay\",\"approve\":true}]";
    uint64_t s = hb_open_session((const uint8_t *)tools, strlen(tools), &p);
    cell(s, "let n = 1; const next = () => ++n; n", hbc_Kind_Done, "", "1");
    CHECK(state_of(s) == hbc_SaveStatus_Saved && hb_release(s));
    s = hb_resume_session(saved.bytes, saved.len, (const uint8_t *)tools, strlen(tools), &p);
    expect(s, hbc_Kind_Closed, "", "");
    cell(s, "next() + await pay(n)", hbc_Kind_Paused, "", "");
    CHECK(state_of(s) == hbc_SaveStatus_Saved);
    copy(s, saved.record, sizeof saved.record);
    CHECK(hb_decline(s));
    cell(s, "n", hbc_Kind_Done, "", "2");
    CHECK(hb_release(s));
    hbc_RunContext ctx = {0};
    for (int drop = 0; drop < 2; drop++) {
        s = hb_resume_session(saved.bytes, saved.len, (const uint8_t *)tools, strlen(tools), &p);
        expect(s, hbc_Kind_Waiting, "", "");
        CHECK(!hb_run_cell(s, BYTES("next()"), &ctx) && !hb_check_cell(s, BYTES("n")));
        if (drop) CHECK(hb_cancel(s));
        else {
            const char *decision = decide("{\"value\":40}");
            ctx.checkpoint = (const uint8_t *)saved.record;
            ctx.checkpoint_len = strlen(saved.record);
            ctx.decisions = (const uint8_t *)decision;
            ctx.decisions_len = strlen(decision);
            CHECK(hb_resume_cell(s, &ctx));
            expect(s, hbc_Kind_Done, "", "42");
        }
        CHECK(!hb_resume_cell(s, &ctx));
        cell(s, "next()", hbc_Kind_Done, "", "3");
        CHECK(hb_save_session(s, NULL, 0).status == hbc_SaveStatus_Unrepeatable && hb_release(s));
    }
}

/* Save a session, and go on in another one. */
static void saved_sessions(void) {
    static uint8_t text[65536], again[65536], record[4096];
    hbc_Profile p = hb_default_profile();
    hbc_RunContext context = {.epoch_ms = 5, .seed = 1};
    uint64_t s = hb_open_session(BYTES("[\"ask\"]"), &p);
    CHECK(hb_save_session(s, text, sizeof text).status == hbc_SaveStatus_Saved);
    cell(s, "let n = 1; const next = () => ++n; const random = [Math.random()]", hbc_Kind_Done, "undefined", "\"undefined\"");
    CHECK(hb_run_cell(s, BYTES("const row = await ask(1); const lost = ask(2); row.id"), &context));
    CHECK(hb_save_session(s, text, sizeof text).status == hbc_SaveStatus_Running);
    CHECK(hb_reply(s, expect(s, hbc_Kind_Call, "ask", "[1]"), false, BYTES("{\"id\":7}")));
    expect(s, hbc_Kind_Call, "ask", "[2]");
    CHECK(hb_cancel(s));
    expect(s, hbc_Kind_Done, "", "7");
    /* The host's clock and the limit stop these two in the middle. */
    uint8_t polls = 0;
    context.stop = third_poll;
    context.host = &polls;
    CHECK(hb_run_cell(s, BYTES("for (;;) n++"), &context));
    expect(s, hbc_Kind_Failed, "cancelled", "\"\"");
    context.stop = NULL;
    cell(s, "for (;;) n++", hbc_Kind_Failed, "steps", "\"\"");

    CHECK(hb_run_cell(s, BYTES("const paid = await ask(3); paid.x.y"), &context));
    CHECK(hb_reply(s, expect(s, hbc_Kind_Call, "ask", "[3]"), false, BYTES("30")));
    expect(s, hbc_Kind_Failed, "script", NULL);
    context.checkpoint = record;
    context.checkpoint_len = hb_checkpoint(s, record, sizeof record);
    CHECK(hb_run_cell(s, BYTES("const paid = await ask(3); paid"), &context));
    expect(s, hbc_Kind_Done, "", "30");
    context.checkpoint_len = 5;
    CHECK(hb_run_cell(s, BYTES("n = 0"), &context));
    expect(s, hbc_Kind_Failed, "checkpoint", NULL);
    context.checkpoint_len = 0;

    hbc_Saving saved = hb_save_session(s, NULL, 0);
    CHECK(saved.status == hbc_SaveStatus_Saved && saved.len > 0 && saved.len <= sizeof text);
    CHECK(hb_save_session(s, text, sizeof text).len == saved.len);
    /* The limits of the new one are for its new cells only. */
    p.options.limits.steps = 5000;
    uint64_t t = restore(text, saved.len, "[\"other\",\"ask\"]", p);
    expect(t, hbc_Kind_Closed, "", "");
    CHECK(hb_save_session(t, again, sizeof again).len == saved.len && !memcmp(text, again, saved.len));
    const char *look = "[n, next(), row, paid, random, Math.random()]";
    static uint8_t name[8], one[1024], two[1024];
    CHECK(hb_run_cell(s, (const uint8_t *)look, strlen(look), &context) && hb_run_cell(t, (const uint8_t *)look, strlen(look), &context));
    hbc_Event a = hb_next(s, name, sizeof name, one, sizeof one), b = hb_next(t, name, sizeof name, two, sizeof two);
    CHECK(a.kind == hbc_Kind_Done && b.kind == hbc_Kind_Done && a.data_len == b.data_len && !memcmp(one, two, a.data_len));
    cell(t, "n > 1000", hbc_Kind_Done, "", "true");
    cell(t, "for (let i = 0; i < 20000; i++);", hbc_Kind_Failed, "steps", "\"\"");
    cell(t, "lost", hbc_Kind_Failed, "stalled", "\"\"");
    CHECK(hb_release(t));

    /* A cell that caught the error of a limit would go on where it did not. */
    p = hb_default_profile();
    t = hb_open_session(BYTES("[]"), &p);
    cell(t, "let full = false; try { const all = []; for (;;) all.push(new Array(1000).fill(1)) } catch { full = true } 1", hbc_Kind_Done, "", "1");
    size_t len = hb_save_session(t, again, sizeof again).len;
    CHECK(hb_release(t));
    t = restore(again, len, "[]", p);
    cell(t, "full", hbc_Kind_Done, "", "true");
    CHECK(hb_release(t));
    p = hb_native_profile();
    p.options.limits.memory_bytes = hb_default_profile().options.limits.memory_bytes / 4 * 5;
    t = restore(again, len, "[]", p);
    expect(t, hbc_Kind_Failed, "restore", "\"cell 1 does not do the same again: it reaches a limit in another place\"");
    CHECK(hb_release(t));

    /* So is what the script of the last cell may have meant. */
    p = hb_default_profile();
    t = hb_open_session(BYTES("[]"), &p);
    cell(t, "const customers = 1", hbc_Kind_Done, "undefined", NULL);
    cell(t, "customrs", hbc_Kind_Failed, "script", NULL);
    len = hb_save_session(t, again, sizeof again).len;
    CHECK(hb_release(t));
    t = restore(again, len, "[]", p);
    repair_is(t, "{\"kind\":\"ReferenceError\",\"suggestions\":[\"customers\"]}");
    CHECK(hb_release(t));

    /* Without the tool, the first cell that needs it ends in another way. */
    p = hb_default_profile();
    t = restore(text, saved.len, "[]", p);
    expect(t, hbc_Kind_Failed, "restore", "\"cell 2 does not do the same again: it ends with \\\"script\\\" instead of \\\"done \\\"\"");
    CHECK(!hb_run_cell(t, BYTES("1"), &context));
    CHECK(hb_save_session(t, again, sizeof again).status == hbc_SaveStatus_Invalid);
    CHECK(hb_release(t));
    for (len = 0; len < saved.len; len += 1 + len / 7) {
        t = restore(text, len, "[\"ask\"]", p);
        hb_next(t, name, sizeof name, one, sizeof one);
        CHECK(hb_release(t));
    }
    CHECK(hb_release(s));

    s = hb_open_session(BYTES("[]"), &p);
    cell(s, "Promise.reject(42);2", hbc_Kind_Done, "", "2");
    saved = hb_save_session(s, text, sizeof text);
    CHECK(saved.status == hbc_SaveStatus_Saved && saved.len < sizeof text && hb_release(s));
    t = restore(text, saved.len, "[]", p);
    expect(t, hbc_Kind_Closed, "", "");
    CHECK(!hb_unhandled(t, NULL, 0) && hb_release(t));

    text[saved.len] = 0;
    char *source = strstr((char *)text, "Promise.reject(42);2");
    CHECK(source);
    memcpy(source, "Promise.reject(43);3", sizeof "Promise.reject(43);3" - 1);
    t = restore(text, saved.len, "[]", p);
    expect(t, hbc_Kind_Failed, "restore", NULL);
    CHECK(!hb_unhandled(t, NULL, 0) && hb_release(t));

    p.checkpoint_bytes = 200;
    s = hb_open_session(BYTES("[\"ask\"]"), &p);
    CHECK(hb_save_session(s, text, sizeof text).status == hbc_SaveStatus_Saved);
    for (int i = 0; i < 3; i++) cell(s, "1", hbc_Kind_Done, "", "1");
    CHECK(hb_save_session(s, text, sizeof text).status == hbc_SaveStatus_TooLarge);
    cell(s, "2", hbc_Kind_Done, "", "2");
    CHECK(hb_release(s));
    p = hb_default_profile();
    s = hb_open_session(BYTES("[\"ask\"]"), &p);
    context.store = drop_line;
    CHECK(hb_run_cell(s, BYTES("ask(1); 5"), &context));
    CHECK(hb_reply(s, expect(s, hbc_Kind_Call, "ask", "[1]"), false, BYTES("1")));
    expect(s, hbc_Kind_Done, "", "5");
    CHECK(hb_save_session(s, text, sizeof text).status == hbc_SaveStatus_Stored);
    CHECK(hb_release(s));
    /* The script saw an error that the record does not have. */
    s = hb_open_session(BYTES("[\"ask\"]"), &p);
    context.store = NULL;
    context.answer = no_json;
    CHECK(hb_run_cell(s, BYTES("try { ask(1) } catch { 5 }"), &context));
    expect(s, hbc_Kind_Done, "", "5");
    CHECK(hb_save_session(s, text, sizeof text).status == hbc_SaveStatus_Unrepeatable);
    CHECK(hb_release(s));

    /* A person approved a call, but no tool got it: the host cancelled the cell before it took the call. */
    const char *pays = "[\"ask\",{\"name\":\"pay\",\"approve\":true}]", *bill = "let n = await ask(1); await pay(5); n = 'paid'";
    static uint8_t other[4096], decisions[128];
    s = hb_open_session((const uint8_t *)pays, strlen(pays), &p);
    context.answer = NULL;
    /* Nobody reads the value of a cell that stops for a person, not even that it is too long for JSON. */
    cell(s, "pay(6); new Array(5000).fill(1)", hbc_Kind_Paused, "", "");
    CHECK(hb_run_cell(s, (const uint8_t *)bill, strlen(bill), &context));
    CHECK(hb_reply(s, expect(s, hbc_Kind_Call, "ask", "[1]"), false, BYTES("7")));
    expect(s, hbc_Kind_Paused, "", "");
    context.checkpoint = record;
    context.checkpoint_len = hb_checkpoint(s, record, sizeof record);
    len = hb_pending(record, context.checkpoint_len, other, sizeof other);
    CHECK(len > 7 && len < sizeof other);
    other[len] = 0;
    context.decisions = decisions;
    context.decisions_len = (size_t)snprintf((char *)decisions, sizeof decisions, "{\"approve\":[%.*s]}", (int)strcspn((char *)other + 7, ","), (char *)other + 7);
    CHECK(hb_run_cell(s, (const uint8_t *)bill, strlen(bill), &context));
    CHECK(hb_cancel(s));
    expect(s, hbc_Kind_Failed, "cancelled", "\"\"");
    context = (hbc_RunContext){.epoch_ms = 5, .seed = 1};
    saved = hb_save_session(s, text, sizeof text);
    CHECK(saved.status == hbc_SaveStatus_Saved && saved.len <= sizeof text);
    t = restore(text, saved.len, pays, p);
    expect(t, hbc_Kind_Closed, "", "");
    CHECK(hb_save_session(t, again, sizeof again).len == saved.len && !memcmp(text, again, saved.len));
    /* Both have the same record of it for a corrected cell, which gets the answer to `ask` from there. */
    len = hb_checkpoint(s, record, sizeof record);
    CHECK(len <= sizeof record && hb_checkpoint(t, other, sizeof other) == len && !memcmp(record, other, len));
    cell(s, "n", hbc_Kind_Done, "", "7");
    cell(t, "n", hbc_Kind_Done, "", "7");
    CHECK(hb_release(s) && hb_release(t));

    for (int interrupt = 0; interrupt <= 1; interrupt++) for (int repeats = 0; repeats <= 3; repeats += 3) {
        s = hb_open_session(BYTES("[\"ask\"]"), &p);
        cell(s, "let done, n = 0; const p = new Promise(r => done = r); 1", hbc_Kind_Done, "", "1");
        context = (hbc_RunContext){.attempt = interrupt ? hb_new_attempt() : 0};
        CHECK(hb_run_cell(s, BYTES("p.then(() => n++); ask(); 1"), &context));
        expect(s, hbc_Kind_Call, "ask", "[]");
        if (interrupt) CHECK(hb_interrupt(context.attempt));
        CHECK(hb_cancel(s));
        if (interrupt) expect(s, hbc_Kind_Failed, "cancelled", "\"\"");
        else expect(s, hbc_Kind_Done, "", "1");
        for (int i = 0; i < repeats; i++) {
            saved = hb_save_session(s, text, sizeof text);
            CHECK(saved.status == hbc_SaveStatus_Saved && saved.len <= sizeof text && hb_release(s));
            s = restore(text, saved.len, "[\"ask\"]", p);
            expect(s, hbc_Kind_Closed, "", "");
        }
        cell(s, "done(); 2", hbc_Kind_Done, "", "2");
        cell(s, "n", hbc_Kind_Done, "", interrupt ? "0" : "1");
        CHECK(hb_release(s));
    }
}

/* One list of values as wire.blood has them. */
typedef struct { uint8_t bytes[512]; size_t len; } Values;
typedef struct { Values reply; uint32_t calls; bool wait, pause, failed; uint64_t vm; int stopped, paused, called; } Desk;

static bool vm_pause(uint8_t *host) { return ((Desk *)host)->pause; }
static bool vm_failed(uint8_t *host) { return ((Desk *)host)->failed; }

static void put_text(Values *v, bool tag, const char *text) {
    uint32_t n = (uint32_t)strlen(text);
    if (tag) v->bytes[v->len++] = 5;
    for (int i = 0; i < 4; i++) v->bytes[v->len++] = (uint8_t)(n >> 8 * i);
    memcpy(v->bytes + v->len, text, n);
    v->len += n;
}

static void put_number(Values *v, double n) {
    v->bytes[v->len++] = 4;
    memcpy(v->bytes + v->len, &n, 8);
    v->len += 8;
}

static double number(const uint8_t *data, size_t len) {
    double n;
    CHECK(len >= 9 && data[0] == 4);
    memcpy(&n, data + 1, 8);
    return n;
}

static bool vm_poll(uint8_t *host) {
    Desk *desk = (Desk *)host;
    CHECK(hb_vm_do(desk->vm, 23, 0, NULL, 0) == hbc_VmStatus_Value);
    int cell = (int)number(desk->reply.bytes, desk->reply.len);
    if (desk->stopped < 0) desk->stopped = cell;
    else desk->paused = cell;
    return false;
}

static void vm_write(uint8_t *host, uint32_t stream, const uint8_t *data, size_t len) {
    Desk *desk = (Desk *)host;
    if (stream) { desk->failed = true; return; }
    CHECK(len <= sizeof desk->reply.bytes);
    memcpy(desk->reply.bytes, data, len);
    desk->reply.len = len;
}

/* Function 7 doubles a number, and has the VM add one to it before it returns. */
static hbc_Answer vm_call(uint8_t *host, uint32_t id, const uint8_t *args, size_t len,
                          uint32_t (*again)(uint8_t *, uint32_t, uint64_t, const uint8_t *, uint64_t), uint8_t *vm) {
    static Values out;
    Desk *desk = (Desk *)host;
    if (id == 8) {
        CHECK(!len);
        out.len = 0;
        put_number(&out, 41);
        return (hbc_Answer){hbc_AnswerKind_Return, out.bytes, out.len};
    }
    if (id == 9) return (hbc_Answer){hbc_AnswerKind_Return, NULL, 0};
    if (id == 10) return (hbc_Answer){hbc_AnswerKind_Throw, NULL, 7};
    CHECK(id == 7);
    desk->calls++;
    if (desk->vm) {
        CHECK(again(vm, 23, 0, out.bytes, 0) == hbc_VmStatus_Value);
        desk->called = (int)number(desk->reply.bytes, desk->reply.len);
        CHECK(again(vm, 21, 0, out.bytes, 0) == hbc_VmStatus_Thrown);
        CHECK(again(vm, 22, 1, out.bytes, 0) == hbc_VmStatus_Thrown);
        CHECK(again(vm, 15, 0, out.bytes, 0) == hbc_VmStatus_Thrown);
        CHECK(!hb_vm_free(desk->vm) && hb_vm_save(desk->vm, NULL, 0).status == hbc_SaveStatus_Running);
    }
    if (desk->wait) {
        CHECK(again(vm, 20, 0, out.bytes, 0) == hbc_VmStatus_Value && desk->reply.bytes[0] == 3);
        return (hbc_Answer){hbc_AnswerKind_Started, NULL, 7};
    }
    double n = number(args, len);
    char source[64];
    Values program = {.len = 0};
    snprintf(source, sizeof source, "%g + 1", 2 * n);
    put_text(&program, false, source);
    put_text(&program, false, "again.js");
    CHECK(again(vm, 0, 0, program.bytes, program.len) == hbc_VmStatus_Value);
    out.len = 0;
    if (n < 0) { put_text(&out, true, "negative"); return (hbc_Answer){hbc_AnswerKind_Throw, out.bytes, out.len}; }
    put_number(&out, number(desk->reply.bytes, desk->reply.len));
    return (hbc_Answer){hbc_AnswerKind_Return, out.bytes, out.len};
}

static hbc_VmStatus vm_eval(uint64_t vm, const char *source) {
    Values program = {.len = 0};
    put_text(&program, false, source);
    put_text(&program, false, "vm.js");
    return hb_vm_do(vm, 0, 0, program.bytes, program.len);
}

static hbc_VmStatus vm_cell(uint64_t vm, const char *source) {
    Values program = {.len = 0};
    put_text(&program, false, source);
    put_text(&program, false, "cell.js");
    put_text(&program, false, "amount");
    put_number(&program, 20);
    return hb_vm_do(vm, 21, 0, program.bytes, program.len);
}

static double vm_now(uint8_t *host) { return ((Desk *)host)->calls; }

static void template_clock(void) {
    Desk desk = {.calls = 100};
    hbc_Profile p = hb_default_profile();
    p.web_globals = true;
    hbc_VmHost host = {.now = vm_now, .write = vm_write, .host = (uint8_t *)&desk};
    uint64_t vm = hb_vm_new(&p, &host), clock;
    CHECK(vm_eval(vm, "() => performance.now()") == hbc_VmStatus_Value);
    memcpy(&clock, desk.reply.bytes + 1, 8);
    static uint8_t state[1 << 16];
    hbc_Saving saved = hb_vm_save(vm, state, sizeof state);
    CHECK(saved.status == hbc_SaveStatus_Saved && saved.len <= sizeof state && hb_vm_free(vm));
    host.fresh = true;
    hbc_Loading load = hb_vm_load(state, saved.len, &p, &host);
    CHECK(load.status == hbc_LoadStatus_Loaded);
    const uint8_t receiver = 0; /* undefined */
    for (int i = 0; i < 2; i++) {
        desk.calls += 7;
        CHECK(hb_vm_do(load.vm, 3, clock, &receiver, 1) == hbc_VmStatus_Value);
        CHECK(number(desk.reply.bytes, desk.reply.len) == i * 7);
    }
    CHECK(hb_vm_free(load.vm));
}

static void interrupted_cell(void) {
    hbc_Profile p = hb_default_profile();
    for (int op = 0; op < 3; op++) {
        Desk desk = {0};
        hbc_VmHost host = {.write = vm_write, .stop = vm_failed, .pause = vm_pause, .host = (uint8_t *)&desk, .seed = 1};
        uint64_t vm = hb_vm_new(&p, &host);
        /* Put the cell's reaction first, so the ordinary job is still queued at interruption. */
        if (op == 1) CHECK(vm_cell(vm, "await 0; for (;;);") == hbc_VmStatus_Value);
        CHECK(vm_eval(vm, "let x=0; Promise.reject(9); Promise.resolve().then(()=>x++)") == hbc_VmStatus_Value);
        if (op == 2) {
            desk.pause = true;
            CHECK(vm_cell(vm, "for (;;);") == hbc_VmStatus_Parked);
            desk.pause = false;
        }
        desk.failed = true;
        if (op == 0) CHECK(vm_cell(vm, "for (;;);") == hbc_VmStatus_Stopped);
        if (op == 1) CHECK(hb_vm_do(vm, 6, 1, NULL, 0) == hbc_VmStatus_Stopped);
        if (op == 2) CHECK(hb_vm_do(vm, 18, 0, NULL, 0) == hbc_VmStatus_Stopped);
        desk.failed = false;
        CHECK(hb_vm_do(vm, 6, 1, NULL, 0) == hbc_VmStatus_Value);
        CHECK(vm_eval(vm, "x") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 1);
        CHECK(hb_vm_do(vm, 17, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 18);
        CHECK(number(desk.reply.bytes, 9) == 0 && number(desk.reply.bytes + 9, 9) == 9);
        CHECK(hb_vm_free(vm));
    }
}

static void interrupted_input(void) {
    Desk desk = {0};
    hbc_Profile p = hb_default_profile();
    hbc_VmHost host = {.write = vm_write, .stop = vm_failed, .host = (uint8_t *)&desk};
    uint64_t vm = hb_vm_new(&p, &host), global, resolver;
    CHECK(hb_vm_do(vm, 12, 0, NULL, 0) == hbc_VmStatus_Value);
    memcpy(&global, desk.reply.bytes + 1, 8);
    CHECK(hb_vm_do(vm, 13, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 20);
    memcpy(&resolver, desk.reply.bytes + 11, 8);
    Values gate = {0};
    put_text(&gate, true, "gate");
    memcpy(gate.bytes + gate.len, desk.reply.bytes, 9);
    CHECK(hb_vm_do(vm, 2, global, gate.bytes, gate.len + 9) == hbc_VmStatus_Value);
    CHECK(vm_eval(vm, "let hits=0; Promise.reject(9); Promise.resolve().then(()=>hits++)") == hbc_VmStatus_Value);
    CHECK(vm_cell(vm, "if (await gate) hits+=10") == hbc_VmStatus_Value);
    /* SETTLE(true, BigInt('9'.repeat(4096))). */
    uint8_t input[6 + 4096] = {3, 7, 0, 16};
    memset(input + 6, '9', 4096);
    desk.failed = true;
    CHECK(hb_vm_do(vm, 14, resolver, input, sizeof input) == hbc_VmStatus_Stopped);
    CHECK(desk.reply.len > 5 && desk.reply.bytes[desk.reply.len - 1] == 2);
    desk.failed = false;
    CHECK(hb_vm_do(vm, 14, resolver, input, sizeof input) == hbc_VmStatus_Value);
    CHECK(hb_vm_do(vm, 6, 10, NULL, 0) == hbc_VmStatus_Value);
    CHECK(vm_eval(vm, "hits") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 11);
    CHECK(hb_vm_do(vm, 17, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 18);
    CHECK(number(desk.reply.bytes + 9, 9) == 9);
    CHECK(hb_vm_free(vm));
}

static void bare_vm(void) {
    interrupted_cell();
    interrupted_input();
    Desk desk = {.calls = 0};
    hbc_Profile p = hb_default_profile();
    hbc_VmHost host = {.call = vm_call, .write = vm_write, .pause = vm_pause, .host = (uint8_t *)&desk, .seed = 1};
    uint64_t vm = hb_vm_new(&p, &host);
    CHECK(vm != 0);
    Values name = {.len = 0};
    put_text(&name, false, "twice");
    CHECK(hb_vm_do(vm, 5, 7, name.bytes, name.len) == hbc_VmStatus_Value && desk.reply.bytes[0] == 10);
    uint64_t twice, global;
    memcpy(&twice, desk.reply.bytes + 1, 8);
    CHECK(hb_vm_do(vm, 12, 0, NULL, 0) == hbc_VmStatus_Value);
    memcpy(&global, desk.reply.bytes + 1, 8);
    Values set = {.len = 0};
    put_text(&set, true, "twice");
    set.bytes[set.len++] = 10;
    memcpy(set.bytes + set.len, &twice, 8);
    CHECK(hb_vm_do(vm, 2, global, set.bytes, set.len + 8) == hbc_VmStatus_Value);
    CHECK(vm_eval(vm, "twice(20)") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 41);
    CHECK(vm_eval(vm, "try { twice(-1) } catch (e) { e === 'negative' ? 5 : 6 }") == hbc_VmStatus_Value);
    CHECK(number(desk.reply.bytes, desk.reply.len) == 5 && desk.calls == 2);
    CHECK(vm_eval(vm, "null.x") == hbc_VmStatus_Thrown && vm_eval(vm, "for (;;);") == hbc_VmStatus_Stopped);
    CHECK(hb_vm_do(vm, 7, twice, NULL, 0) == hbc_VmStatus_Value);
    CHECK(hb_vm_do(vm, 1, twice, set.bytes, set.len + 8) == hbc_VmStatus_Thrown);
    CHECK(vm_eval(vm, "1 + 1") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 2);
    /* The bytes hold the handles too, so the host keeps its numbers. */
    static uint8_t state[1 << 16];
    CHECK(vm_eval(vm, "let turns = 0; const turn = () => ++turns; turn()") == hbc_VmStatus_Value);
    CHECK(vm_eval(vm, "let pages='\\ud800', body={}; body") == hbc_VmStatus_Value);
    Values ref = desk.reply, page = {0};
    CHECK(hb_vm_do(vm, 30, 0, ref.bytes, 9) == hbc_VmStatus_Value && desk.reply.bytes[0] == 3);
    CHECK(vm_eval(vm, "body=null") == hbc_VmStatus_Value);
    CHECK(hb_vm_do(vm, 30, 0, ref.bytes, 9) == hbc_VmStatus_Value && desk.reply.bytes[0] == 2);
    put_text(&page, true, "pages");
    CHECK(hb_vm_do(vm, 26, 0, page.bytes, page.len) == hbc_VmStatus_Value);
    CHECK(desk.reply.len == 7 && desk.reply.bytes[0] == 6 && desk.reply.bytes[6] == 0xd8);
    memcpy(page.bytes + page.len, desk.reply.bytes, desk.reply.len);
    CHECK(hb_vm_do(vm, 28, 0, page.bytes, page.len + 7) == hbc_VmStatus_Value && desk.reply.bytes[0] == 3);
    hbc_Saving saving = hb_vm_save(vm, state, sizeof state);
    CHECK(saving.status == hbc_SaveStatus_Saved && saving.len > 100 && saving.len <= sizeof state);
    CHECK(hb_vm_save(vm, NULL, 0).len == saving.len && hb_vm_save(0, NULL, 0).status != hbc_SaveStatus_Saved);
    hbc_Loading loading = hb_vm_load(state, saving.len, &p, &host);
    CHECK(loading.status == hbc_LoadStatus_Loaded && loading.vm && loading.vm != vm);
    CHECK(hb_vm_do(loading.vm, 25, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 21 && desk.reply.bytes[19] == 3 && desk.reply.bytes[20] == 2);
    CHECK(hb_vm_do(loading.vm, 27, 0, page.bytes + 1, page.len - 1) == hbc_VmStatus_Value && desk.reply.len == page.len);
    CHECK(vm_cell(loading.vm, "pages") == hbc_VmStatus_Value);
    uint64_t refused_cell;
    memcpy(&refused_cell, desk.reply.bytes + 10, 8);
    CHECK(hb_vm_do(loading.vm, 10, refused_cell, NULL, 0) == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 3);
    CHECK(hb_vm_do(loading.vm, 29, 0, page.bytes, page.len + 7) == hbc_VmStatus_Value && desk.reply.bytes[0] == 3);
    CHECK(vm_eval(loading.vm, "pages.charCodeAt(0)") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 0xd800);
    CHECK(vm_eval(loading.vm, "globalThis.pages=pages") == hbc_VmStatus_Value);
    CHECK(hb_vm_do(loading.vm, 26, 1, page.bytes, page.len) == hbc_VmStatus_Value && desk.reply.len == 7 && desk.reply.bytes[6] == 0xd8);
    CHECK(hb_vm_do(loading.vm, 28, 1, page.bytes, page.len + 7) == hbc_VmStatus_Value && desk.reply.bytes[0] == 3);
    CHECK(hb_vm_do(loading.vm, 25, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 42 && desk.reply.bytes[40] == 3 && desk.reply.bytes[41] == 3);
    CHECK(hb_vm_do(loading.vm, 29, 1, page.bytes, page.len + 7) == hbc_VmStatus_Value && desk.reply.bytes[0] == 3);
    CHECK(vm_eval(loading.vm, "globalThis.pages.charCodeAt(0)") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 0xd800);
    CHECK(vm_eval(vm, "turn()") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 2);
    CHECK(vm_eval(loading.vm, "turn() + twice(1)") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 5);
    CHECK(hb_vm_do(loading.vm, 1, global, set.bytes, set.len - 1) == hbc_VmStatus_Value && desk.reply.bytes[0] == 10);
    CHECK(hb_vm_free(loading.vm));
    CHECK(hb_vm_load(state, saving.len - 1, &p, &host).status == hbc_LoadStatus_Damaged);
    state[200] ^= 1;
    CHECK(hb_vm_load(state, saving.len, &p, &host).status == hbc_LoadStatus_Damaged);
    desk.wait = true;
    CHECK(hb_vm_do(vm, 13, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 20);
    uint64_t deferred;
    memcpy(&deferred, desk.reply.bytes + 11, 8);
    Values gate = {0}, reply = {0};
    put_text(&gate, true, "gate");
    memcpy(gate.bytes + gate.len, desk.reply.bytes, 9);
    CHECK(hb_vm_do(vm, 2, global, gate.bytes, gate.len + 9) == hbc_VmStatus_Value);
    CHECK(vm_eval(vm, "var delta = 0; gate.then(n => delta = n); twice(20) + delta") == hbc_VmStatus_Parked);
    CHECK(desk.reply.len == 11 && !memcmp(desk.reply.bytes + 5, "answer", 6));
    const uint32_t refused[] = {0, 1, 2, 3, 4, 21};
    for (size_t i = 0; i < sizeof refused / sizeof *refused; i++)
        CHECK(hb_vm_do(vm, refused[i], 0, NULL, 0) == hbc_VmStatus_Parked);
    reply.bytes[reply.len++] = 3;
    put_number(&reply, 1);
    CHECK(hb_vm_do(vm, 14, deferred, reply.bytes, reply.len) == hbc_VmStatus_Value);
    CHECK(hb_vm_do(vm, 6, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.bytes[0] == 3);
    CHECK(hb_vm_do(vm, 6, 1, NULL, 0) == hbc_VmStatus_Value && desk.reply.bytes[0] == 2);
    CHECK(hb_vm_do(vm, 20, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 12);
    saving = hb_vm_save(vm, state, sizeof state);
    CHECK(saving.status == hbc_SaveStatus_Saved);
    loading = hb_vm_load(state, saving.len, &p, &host);
    CHECK(loading.status == hbc_LoadStatus_Loaded);
    CHECK(hb_vm_do(loading.vm, 20, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 12);
    CHECK(hb_vm_do(loading.vm, 18, UINT64_C(4294967304), NULL, 0) == hbc_VmStatus_Parked);
    CHECK(hb_vm_do(loading.vm, 18, 8, NULL, 0) == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 42);
    CHECK(hb_vm_free(loading.vm));
    CHECK(hb_vm_do(vm, 19, 0, NULL, 0) == hbc_VmStatus_Value);
    for (uint32_t id = 9; id <= 10; id++) {
        CHECK(vm_eval(vm, "twice(1)") == hbc_VmStatus_Parked);
        CHECK(hb_vm_do(vm, 18, id, NULL, 0) == hbc_VmStatus_Stopped && desk.reply.len > 5 && desk.reply.bytes[0] == 5);
        CHECK(vm_eval(vm, "42") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 42);
    }
    desk.pause = true;
    CHECK(vm_eval(vm, "for (;;);") == hbc_VmStatus_Parked);
    CHECK(desk.reply.len == 10 && !memcmp(desk.reply.bytes + 5, "pause", 5));
    CHECK(hb_vm_do(vm, 6, 1, NULL, 0) == hbc_VmStatus_Parked);
    CHECK(hb_vm_do(vm, 14, deferred, reply.bytes, reply.len) == hbc_VmStatus_Parked);
    desk.pause = false;
    CHECK(hb_vm_do(vm, 18, 0, NULL, 0) == hbc_VmStatus_Stopped);
    CHECK(vm_cell(vm, "let n = 0; await 0; n = twice(amount)") == hbc_VmStatus_Value);
    CHECK(number(desk.reply.bytes, desk.reply.len) == 1 && desk.reply.bytes[9] == 10);
    uint64_t first;
    memcpy(&first, desk.reply.bytes + 10, 8);
    CHECK(vm_cell(vm, "let n = 5") == hbc_VmStatus_Thrown);
    CHECK(vm_cell(vm, "await 0; throw amount") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 2);
    saving = hb_vm_save(vm, state, sizeof state);
    CHECK(saving.status == hbc_SaveStatus_Saved && saving.len <= sizeof state);
    host.stop = host.pause = vm_poll;
    desk.wait = false;
    loading = hb_vm_load(state, saving.len, &p, &host);
    CHECK(loading.status == hbc_LoadStatus_Loaded);
    desk.vm = loading.vm;
    CHECK(hb_vm_do(desk.vm, 24, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 18);
    desk.stopped = -1;
    CHECK(hb_vm_do(desk.vm, 6, 1, NULL, 0) == hbc_VmStatus_Value);
    CHECK(desk.called == 1 && desk.stopped == 1 && desk.paused == 1);
    CHECK(hb_vm_do(desk.vm, 10, first, NULL, 0) == hbc_VmStatus_Value && number(desk.reply.bytes + 9, desk.reply.len - 9) == 41);
    CHECK(hb_vm_do(desk.vm, 6, 1, NULL, 0) == hbc_VmStatus_Value);
    CHECK(hb_vm_do(desk.vm, 17, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 18);
    CHECK(number(desk.reply.bytes, 9) == 2 && number(desk.reply.bytes + 9, 9) == 20);
    CHECK(hb_vm_free(desk.vm));
    desk.vm = 0;
    CHECK(hb_vm_do(vm, 22, 2, NULL, 0) == hbc_VmStatus_Value);
    CHECK(vm_cell(vm, "while(true){}") == hbc_VmStatus_Stopped);
    CHECK(hb_vm_do(vm, 24, 0, NULL, 0) == hbc_VmStatus_Value && desk.reply.len == 9 && number(desk.reply.bytes, 9) == 1);
    desk.wait = true;
    CHECK(vm_cell(vm, "twice(amount)") == hbc_VmStatus_Parked && desk.reply.len == 20 && number(desk.reply.bytes + 11, 9) == 2);
    CHECK(hb_vm_do(vm, 18, 8, NULL, 0) == hbc_VmStatus_Value && desk.reply.bytes[0] == 10 && desk.reply.bytes[9] == 4);
    CHECK(hb_vm_free(vm) && !hb_vm_free(vm) && vm_eval(vm, "1") == hbc_VmStatus_Busy);
    p = hb_default_profile();
    p.options.limits.memory_bytes = 500000;
    host.stop = host.pause = NULL;
    host.failed = vm_failed;
    vm = hb_vm_new(&p, &host);
    CHECK(vm_cell(vm, "globalThis.x=0; console.log(1); x=42") == hbc_VmStatus_Stopped);
    desk.failed = false;
    CHECK(vm_eval(vm, "x") == hbc_VmStatus_Value && number(desk.reply.bytes, desk.reply.len) == 0);
    CHECK(vm_cell(vm, "x=1; Promise.resolve().then(()=>x=2); {let a=[]; for(;;) a.push({})}") == hbc_VmStatus_Value);
    CHECK(number(desk.reply.bytes, desk.reply.len) == 1 && desk.reply.bytes[9] == 10 && desk.reply.bytes[18] == 4);
    CHECK(hb_vm_free(vm));
    p.options.limits.steps = UINT64_MAX;
    CHECK(!hb_vm_new(&p, &host));
}

int main(void) {
    small_stack(); /* First, because a new thread can get the larger stack of one that ended. */
    CHECK(blood_thread_enter() == 0);
    CHECK(!hb_start(BYTES(""), BYTES("x"), BYTES("[]")));
    CHECK(!hb_start(BYTES(""), BYTES("0"), BYTES("[\"ask\",\"ask\"]")));
    expect(0, hbc_Kind_Invalid, "", "");
    expect(UINT64_MAX, hbc_Kind_Invalid, "", "");
    ownership();
    settle();
    json_rules();
    cancelled_and_stale();
    guest_diagnostics();
    failures();
    names();
    code_from_strings();
    details();
    typescript();
    out_of_memory();
    modules();
    required_tools();
    policy();
    profile_sources();
    profile_data();
    profile_authority();
    raised_limits();
    deep_data();
    at_once();
    no_handle_left();
    started();
    checkpoints();
    states();
    output_and_stop();
    preparation();
    prepared_runs();
    exact_integers();
    run_context();
    interruption();
    sessions();
    session_states();
    saved_sessions();
    bare_vm();
    template_clock();
    uint64_t h = start("export default () => { ask(); throw Error('no'); }");
    expect(h, hbc_Kind_Failed, "script", NULL);
    CHECK(hb_release(h));
    h = start("export default () => new Promise(() => {})");
    expect(h, hbc_Kind_Failed, "stalled", "\"\"");
    CHECK(hb_release(h));
    h = start("export default () => { while (true) {} }");
    expect(h, hbc_Kind_Failed, "steps", "\"\"");
    CHECK(hb_release(h));
    blood_thread_leave();
    puts("C session checks passed");
}
