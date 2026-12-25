// Runs agent scripts in one engine and prints one JSON line with what it measured. See docs/benchmark.md.
#include "host.h"
#include <pthread.h>
#include <stdarg.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>

void host_die(const char *format, ...) {
    va_list args;
    va_start(args, format);
    fprintf(stderr, "%s: ", engine_name);
    vfprintf(stderr, format, args);
    fputc('\n', stderr);
    exit(1);
}

static uint64_t now(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return (uint64_t)t.tv_sec * 1000000000u + (uint64_t)t.tv_nsec;
}

// A task file is a list of numbers and of texts, each text with its length before it. bench/codemode/tasks.py writes it.
static char *cursor;
static size_t number(void) { size_t n = strtoull(cursor, &cursor, 10); cursor++; return n; }
static Text text(void) {
    size_t len = number();
    Text t = {cursor, len};
    cursor[len] = 0;
    cursor += len + 1;
    return t;
}

static Task load(const char *path) {
    FILE *file = fopen(path, "rb");
    if (!file) host_die("cannot open %s", path);
    fseek(file, 0, SEEK_END);
    size_t len = (size_t)ftell(file);
    rewind(file);
    char *data = malloc(len + 1);
    if (fread(data, 1, len, file) != len) host_die("cannot read %s", path);
    fclose(file);
    data[len] = 0;
    cursor = data;
    Task task = {.name = text()};
    task.source = text(); task.input = text(); task.answer = text();
    task.tools = calloc(task.tool_count = (uint32_t)number(), sizeof(Tool));
    for (uint32_t i = 0; i < task.tool_count; i++) { task.tools[i].sync = number(); task.tools[i].name = text(); }
    task.calls = calloc(task.call_count = (uint32_t)number(), sizeof(Reply));
    for (uint32_t i = 0; i < task.call_count; i++) {
        Reply *c = &task.calls[i];
        c->tool = (uint32_t)number(); c->reject = number(); c->args = text(); c->reply = text();
    }
    return task;
}

static Task task;
static uint32_t sync_calls;

static bool same(Text a, Text b) { return a.len == b.len && !memcmp(a.data, b.data, a.len); }

static const Reply *expect(uint32_t index, uint32_t tool, Text args) {
    if (index >= task.call_count) host_die("%s: more calls than expected", task.name.data);
    const Reply *c = &task.calls[index];
    if (c->tool != tool || !same(c->args, args))
        host_die("%s: call %u is %s(%.*s), expected %s(%.300s)", task.name.data, index, task.tools[tool].name.data,
                 (int)(args.len < 300 ? args.len : 300), args.data, task.tools[c->tool].name.data, c->args.data);
    return c;
}

Text host_sync(uint32_t tool, Text args, bool *reject) {
    const Reply *c = expect(sync_calls++, tool, args);
    *reject = c->reject;
    return c->reply;
}

// One run and its calls without an answer. The host answers them in a fixed order that is not the order of the calls.
typedef struct { uint32_t ticket, call; } Open;
typedef struct { Run *run; uint32_t made, waiting; Open *open; } Flight;

static void begin(Flight *f, Text source) {
    f->made = f->waiting = sync_calls = 0;
    if (!f->open) f->open = malloc((task.call_count + 1) * sizeof *f->open);
    f->run = run_start(&task, source);
}

// Take the run to where it waits, and return the event that says so.
static Event settle(Flight *f) {
    for (;;) {
        Event e = run_next(f->run);
        if (e.kind != EVENT_CALL) return e;
        expect(f->made, e.tool, e.text);
        f->open[f->waiting++] = (Open){e.ticket, f->made++};
    }
}

static void answer(Flight *f) {
    if (!f->waiting) host_die("%s: waits for nothing", task.name.data);
    uint32_t pick = (f->made * 7 + 3) % f->waiting;
    Open open = f->open[pick];
    f->open[pick] = f->open[--f->waiting];
    run_reply(f->run, open.ticket, task.calls[open.call].reject, task.calls[open.call].reply);
}

// One turn of the host. False when the run is over, and then its VM is gone too.
static bool step(Flight *f) {
    Event e = settle(f);
    if (e.kind == EVENT_WAITING) { answer(f); return true; }
    if (e.kind == EVENT_FAILED) host_die("%s: failed: %s: %.300s", task.name.data, e.failure, e.text.data);
    if (!same(e.text, task.answer)) host_die("%s: answer is %.500s", task.name.data, e.text.data);
    if (f->made + sync_calls != task.call_count) host_die("%s: %u calls", task.name.data, f->made + sync_calls);
    run_free(f->run);
    f->run = NULL;
    return false;
}

// Every run gets a text that no run before it had, as in code mode, where a script runs once.
static char *fresh;
static Text renumber(uint32_t n) {
    char digits[9];
    snprintf(digits, sizeof digits, "%08u", n);
    memcpy(fresh + task.source.len - 8, digits, 8);
    return (Text){fresh, task.source.len};
}

static uint32_t runs;
static uint64_t once(Flight *f) {
    Text source = renumber(runs++);
    uint64_t start = now();
    begin(f, source);
    while (step(f)) {}
    return now() - start;
}

static size_t resident(void) {
    size_t kib = 0;
    char line[256];
    FILE *file = fopen("/proc/self/smaps_rollup", "r");
    while (fgets(line, sizeof line, file)) if (sscanf(line, "Private_Dirty: %zu", &kib) == 1) break;
    fclose(file);
    return kib * 1024;
}

static void measure_time(uint32_t count) {
    Flight f = {0};
    uint64_t first = once(&f);      // It also pays for pages and tables that later runs share.
    for (uint32_t i = 0; i < count / 10 + 1; i++) once(&f);
    uint64_t total = 0;
    for (uint32_t i = 0; i < count; i++) total += once(&f);
    printf("{\"first_ns\":%lu,\"run_ns\":%.1f}\n", first, (double)total / count);
}

// Keep VMS open, either idle or at the last call of the script.
static void measure_live(uint32_t count, bool idle) {
    Flight warm = {0}, *f = calloc(count, sizeof *f);
    once(&warm);
    memset(f, 1, count * sizeof *f);
    memset(f, 0, count * sizeof *f);
    size_t before = resident();
    uint64_t start = now();
    for (uint32_t i = 0; i < count; i++) {
        if (idle) {
            if (!(f[i].run = run_idle(&task))) host_die("the API has no idle VM");
            continue;
        }
        begin(&f[i], renumber(runs++));
        Event e;
        while ((e = settle(&f[i])).kind == EVENT_WAITING && f[i].made < task.call_count) answer(&f[i]);
        if (e.kind != EVENT_WAITING) host_die("%s: does not wait: %s", task.name.data, e.text.data);
    }
    uint64_t took = now() - start;
    printf("{\"bytes\":%.1f,\"make_ns\":%.1f}\n", (double)(resident() - before) / count, (double)took / count);
    fflush(stdout);
    _exit(0);
}

// WIDTH runs are open at any time. Each turn of the host answers one call of the next run.
static void measure_flight(uint32_t count, uint32_t width) {
    Flight warm = {0}, *f = calloc(width, sizeof *f);
    once(&warm);
    uint32_t started = 0, done = 0;
    uint64_t start = now();
    while (done < count) for (uint32_t i = 0; i < width; i++) {
        if (!f[i].run) { if (started == count) continue; begin(&f[i], renumber(runs++)); started++; }
        if (!step(&f[i])) done++;
    }
    printf("{\"run_ns\":%.1f}\n", (double)(now() - start) / count);
}

static uint32_t delay_us;
static volatile uint64_t asked;
static void *interrupt(void *unused) {
    engine_enter();
    usleep(delay_us);
    asked = now();
    bool taken = run_interrupt();
    if (!taken) asked = 0;
    engine_leave();
    return unused;
}

static void print_text(const char *name, Text text) {
    printf("\"%s\":\"", name);
    for (size_t i = 0; i < text.len && i < 400; i++) {
        unsigned char c = (unsigned char)text.data[i];
        if (c == '"' || c == '\\') printf("\\%c", c); else if (c < 32) printf("\\u%04x", c); else putchar(c);
    }
    putchar('"');
}

// One script under limits. Reports what the host sees of its end, then whether the process still runs another script.
static void check(void) {
    Flight f = {0};
    pthread_t thread;
    if (delay_us) pthread_create(&thread, NULL, interrupt, NULL);
    uint64_t start = now();
    begin(&f, task.source);
    Event e;
    while ((e = settle(&f)).kind == EVENT_WAITING && f.waiting) answer(&f);
    uint64_t end = now();
    if (delay_us) pthread_join(thread, NULL);
    printf("{\"end\":\"%s\",", e.kind == EVENT_DONE ? "done" : e.kind == EVENT_FAILED ? "failed" : "waiting");
    if (e.failure) printf("\"failure\":\"%s\",", e.failure);
    print_text("text", e.text);
    printf(",\"line\":%u,\"column\":%u,\"ms\":%.3f", e.line, e.column, (double)(end - start) / 1e6);
    if (asked) printf(",\"act_us\":%.1f", ((double)end - (double)asked) / 1e3);
    run_free(f.run);
    f.run = NULL;
    task.source = (Text){"async () => typeof leak", 23};
    begin(&f, task.source);
    e = settle(&f);
    printf(",\"next\":%s}\n", e.kind == EVENT_DONE && !strcmp(e.text.data, "\"undefined\"") ? "true" : "false");
    run_free(f.run);
}

int main(int argc, char **argv) {
    Limits limits = {.memory = 16 << 20, .steps = 1000000000};
    int option;
    while ((option = getopt(argc, argv, "pm:s:i:")) != -1) switch (option) {
        case 'p': limits.prepared = true; break;
        case 'm': limits.memory = strtoull(optarg, NULL, 10); break;
        case 's': limits.steps = strtoull(optarg, NULL, 10); break;
        case 'i': delay_us = (uint32_t)atoi(optarg) * 1000; break;
        default: return 2;
    }
    argv += optind;
    if (argc - optind < 2) host_die("usage: host [-p] [-m BYTES] [-s STEPS] [-i MS] TASK check | time RUNS | idle VMS | waiting VMS | flight RUNS WIDTH");
    task = load(argv[0]);
    fresh = malloc(task.source.len + 1);
    memcpy(fresh, task.source.data, task.source.len + 1);
    engine_open(&task, &limits);
    const char *mode = argv[1];
    uint32_t count = argv[2] ? (uint32_t)atoi(argv[2]) : 0;
    if (!strcmp(mode, "check")) check();
    else if (!count) host_die("%s: needs a count", mode);
    else if (!strcmp(mode, "time")) measure_time(count);
    else if (!strcmp(mode, "idle")) measure_live(count, true);
    else if (!strcmp(mode, "waiting")) measure_live(count, false);
    else if (!strcmp(mode, "flight") && argv[3]) measure_flight(count, (uint32_t)atoi(argv[3]));
    else host_die("%s: no such mode", mode);
    engine_close();
    return 0;
}
