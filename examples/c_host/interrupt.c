/* A supervisor interrupts synchronous entry and a job resumed by hb_reply.
   Only the single-use attempt token crosses threads. */
#include "hemobyte.h"
#include <pthread.h>
#include <sched.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define BYTES(s) (const uint8_t *)(s), sizeof(s) - 1
#define CHECK(expr) do { if (!(expr) || blood_last_trap_code()) { \
    fprintf(stderr, "line %d: %s, trap %d\n", __LINE__, #expr, blood_last_trap_code()); \
    exit(1); \
} } while (0)

typedef struct { uint64_t token; atomic_bool ready; } Supervisor;

static void *interrupt(void *arg) {
    Supervisor *s = arg;
    CHECK(!blood_thread_enter());
    /* In an application, wait for a disconnect or shutdown instead. Here we
       wait for fresh VM checkpoints so we know the guest is already busy. */
    int64_t before = hb_attempt_polls(s->token);
    CHECK(before >= 0);
    atomic_store(&s->ready, true);
    for (;;) {
        int64_t polls = hb_attempt_polls(s->token);
        CHECK(polls >= 0);
        if (polls >= before + 16) break;
        sched_yield();
    }
    CHECK(hb_interrupt(s->token));
    blood_thread_leave();
    return NULL;
}

static void run(uint64_t program, bool after_reply) {
    Supervisor s = {.token = hb_new_attempt(), .ready = false};
    CHECK(s.token);
    uint64_t h = 0;
    uint8_t name[64], data[128];
    hbc_Event e = {0};
    if (after_reply) {
        h = hb_start_prepared_attempt(program, BYTES("true"), s.token);
        CHECK(h);
        e = hb_next(h, name, sizeof name, data, sizeof data);
        CHECK(e.kind == hbc_Kind_Call && e.name_len == 3 && !memcmp(name, "ask", 3));
    }
    pthread_t t;
    CHECK(!pthread_create(&t, NULL, interrupt, &s));
    while (!atomic_load(&s.ready)) sched_yield();
    if (after_reply) {
        CHECK(hb_reply(h, e.call, false, BYTES("42")));
    } else {
        h = hb_start_prepared_attempt(program, BYTES("false"), s.token);
        CHECK(h);
    }
    CHECK(!pthread_join(t, NULL));
    e = hb_next(h, name, sizeof name, data, sizeof data);
    CHECK(e.kind == hbc_Kind_Failed && e.name_len == 9 && !memcmp(name, "cancelled", 9));
    CHECK(e.data_len == 2 && !memcmp(data, "\"\"", 2));
    CHECK(hb_next(h, NULL, 0, NULL, 0).kind == hbc_Kind_Closed);
    CHECK(hb_release(h));
    puts(after_reply ? "reply: cancelled" : "entry: cancelled");
}

int main(void) {
    CHECK(!blood_thread_enter());
    const char task[] = "{\"entry\":\"app\",\"export\":\"run\",\"modules\":{\"app\":"
        "\"export async function run(wait) { if (wait) await ask();"
        "try { for (;;) JSON.stringify({id:42}) } finally { await ask() } }\"}}";
    hbc_Preparation p = hb_prepare_task(BYTES(task), BYTES("[\"ask\"]"));
    CHECK(p.program && !p.failure);
    run(p.program, false);
    run(p.program, true);
    CHECK(hb_release_program(p.program));
    blood_thread_leave();
}
