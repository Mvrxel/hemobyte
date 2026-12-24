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
    CHECK(!hb_reply(h, call, false, BYTES("1")));
    expect(h, hbc_Kind_Failed, "cancelled", "\"\"");
    expect(h, hbc_Kind_Closed, "", "");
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

int main(void) {
    CHECK(blood_thread_enter() == 0);
    CHECK(!hb_start(BYTES(""), BYTES("x"), BYTES("[]")));
    CHECK(!hb_start(BYTES(""), BYTES("0"), BYTES("[\"ask\",\"ask\"]")));
    expect(0, hbc_Kind_Invalid, "", "");
    expect(UINT64_MAX, hbc_Kind_Invalid, "", "");
    ownership();
    settle();
    cancelled_and_stale();
    modules();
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
