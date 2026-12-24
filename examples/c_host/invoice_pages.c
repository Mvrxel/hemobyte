/* Pipe the shared module into stdin. Only a complete, authorized report reaches stdout. */
#include "hemobyte.h"
#include <stdio.h>
#include <string.h>

#define MONTH "\"2026-11\""
#define LITERAL(s) (const uint8_t *)(s), sizeof(s) - 1
#define EQUAL(p, n, s) ((n) == strlen(s) && !memcmp(p, s, n))
enum { COUNT = 1000, PAGE_BYTES = 8192, PAGE_NODES = 512 };
enum Team { EAST, WEST };

/* The same four trusted invoices as the Python ledger, repeated 250 times. */
static const struct Invoice { enum Team team; bool paid; int cents, refund; } ledger[] = {
    {WEST, true, 4200, 700}, {EAST, false, 12500, 0}, {WEST, true, 525, 0}, {EAST, true, 2400, 400}
};

struct Report { int cursor, pages, east, west; };

static bool page(struct Report *r, char *out) {
    int start = r->cursor, used = snprintf(out, PAGE_BYTES + 1, "{\"rows\":[");
    /* Page, list and cursor cost three nodes. Each record plus four fields costs five. */
    for (int nodes = 3; nodes + 5 <= PAGE_NODES && r->cursor < COUNT; nodes += 5) {
        struct Invoice row = ledger[r->cursor % (sizeof ledger / sizeof *ledger)];
        int n = snprintf(out + used, PAGE_BYTES + 1 - used,
                         "%s{\"team\":\"%s\",\"paid\":%s,\"cents\":%d,\"refund\":%d}",
                         r->cursor == start ? "" : ",", row.team == EAST ? "east" : "west",
                         row.paid ? "true" : "false", row.cents, row.refund);
        /* Reserve the closing fields, including up to four digits or null. */
        if (n < 0) return false;
        if (used + n + strlen("],\"next\":null}") > PAGE_BYTES) break;
        used += n;
        r->cursor++;
        if (row.paid) {
            int *net = row.team == EAST ? &r->east : &r->west;
            *net += row.cents - row.refund;
        }
    }
    if (r->cursor == start) return false;
    if (r->cursor == COUNT) strcpy(out + used, "],\"next\":null}");
    else snprintf(out + used, PAGE_BYTES + 1 - used, "],\"next\":%d}", r->cursor);
    r->pages++;
    return true;
}

static bool drive(uint64_t run, char *report) {
    struct Report r = {0};
    bool staged = false;
    uint8_t name[64], args[PAGE_BYTES];
    char expected[192], reply[PAGE_BYTES + 1], rows[128], result[64];
    for (;;) {
        hbc_Event e = hb_next(run, name, sizeof name, args, sizeof args);
        if (blood_last_trap_code() || e.name_len > sizeof name || e.data_len > sizeof args) return false;
        if (e.kind == hbc_Kind_Done) {
            if (!staged || !EQUAL(args, e.data_len, result)) return false;
            snprintf(report, 256, "{\"pages\":%d,\"result\":%s,\"reports\":{" MONTH ":%s}}", r.pages, result, rows);
            return true;
        }
        if (e.kind != hbc_Kind_Call || staged) return false;
        if (EQUAL(name, e.name_len, "invoicePage")) {
            snprintf(expected, sizeof expected, "[" MONTH ",%d]", r.cursor);
            if (!EQUAL(args, e.data_len, expected) || !page(&r, reply)) return false;
        } else if (EQUAL(name, e.name_len, "saveReport")) {
            if (r.cursor != COUNT) return false;
            snprintf(rows, sizeof rows, "[{\"team\":\"east\",\"net\":%d},{\"team\":\"west\",\"net\":%d}]", r.east, r.west);
            snprintf(expected, sizeof expected, "[" MONTH ",%s]", rows);
            if (!EQUAL(args, e.data_len, expected)) return false;
            snprintf(result, sizeof result, "{\"saved\":2,\"net\":%d}", r.east + r.west);
            staged = true;
            strcpy(reply, "2");
        } else return false;
        bool ok = hb_reply(run, e.call, false, (const uint8_t *)reply, strlen(reply));
        if (blood_last_trap_code() || !ok) return false;
    }
}

int main(void) {
    uint8_t source[32769];
    size_t n = fread(source, 1, sizeof source, stdin);
    if (ferror(stdin) || n == sizeof source || blood_thread_enter() != 0) return 1;
    uint64_t run = hb_start(source, n, LITERAL(MONTH), LITERAL("[\"invoicePage\",\"saveReport\"]"));
    char report[256];
    bool ok = !blood_last_trap_code() && run && drive(run, report);
    if (run) {
        bool released = hb_release(run);
        if (blood_last_trap_code() || !released) ok = false;
    }
    blood_thread_leave();
    return ok && puts(report) >= 0 ? 0 : 1;
}
