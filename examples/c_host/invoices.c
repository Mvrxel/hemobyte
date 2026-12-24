/* Trusted C embedder. Only the host has access to the in-memory report store. */
#include "hemobyte.h"
#include <sqlite3.h>
#include <stdio.h>
#include <string.h>

#define LITERAL(s) (const uint8_t *)(s), sizeof(s) - 1
#define EQUAL(p, n, s) ((n) == sizeof(s) - 1 && !memcmp(p, s, n))

static const char tools[] = "[\"exportInvoices\",\"saveReport\"]";

/* exportInvoices returns a JSON string, which the guest parses. */
static const struct Month { char name[8]; const char *invoices; } months[] = {
    {"2026-11",
     "\"[{\\\"team\\\":\\\"west\\\",\\\"paid\\\":true,\\\"cents\\\":4200,\\\"refund\\\":700},"
     "{\\\"team\\\":\\\"east\\\",\\\"paid\\\":false,\\\"cents\\\":12500,\\\"refund\\\":0},"
     "{\\\"team\\\":\\\"west\\\",\\\"paid\\\":true,\\\"cents\\\":525,\\\"refund\\\":0},"
     "{\\\"team\\\":\\\"east\\\",\\\"paid\\\":true,\\\"cents\\\":2400,\\\"refund\\\":400}]\""},
    {"2026-12", "\"[{\\\"team\\\":\\\"east\\\",\\\"paid\\\":true,\\\"cents\\\":900,\\\"refund\\\":50}]\""},
};

/* Authorize one month and bind the owned JSON as data, never as SQL. */
static int save_report(sqlite3 *db, const char *month, const uint8_t *args, int len) {
    const char *sql = "INSERT INTO reports SELECT 'reports/' || ?2, ?1 -> 1 "
                      "WHERE json_array_length(?1) = 2 AND ?1 -> 0 = json_quote(?2) "
                      "AND json_type(?1, '$[1]') = 'array' "
                      "RETURNING path, rows, json_array_length(rows)";
    sqlite3_stmt *stmt = NULL;
    int count = -1;
    if (sqlite3_prepare_v2(db, sql, -1, &stmt, NULL) == SQLITE_OK &&
        sqlite3_bind_text(stmt, 1, (const char *)args, len, SQLITE_STATIC) == SQLITE_OK &&
        sqlite3_bind_text(stmt, 2, month, -1, SQLITE_STATIC) == SQLITE_OK &&
        sqlite3_step(stmt) == SQLITE_ROW) {
        printf("[\"write\",\"%s\",%s]\n", sqlite3_column_text(stmt, 0), sqlite3_column_text(stmt, 1));
        count = sqlite3_column_int(stmt, 2);
    }
    return sqlite3_finalize(stmt) == SQLITE_OK ? count : -1;
}

static bool drive(sqlite3 *db, uint64_t run, const struct Month *month) {
    char expected[sizeof "[\"YYYY-MM\"]"];
    snprintf(expected, sizeof expected, "[\"%s\"]", month->name);
    uint8_t name[64], data[65536];
    for (;;) {
        hbc_Event e = hb_next(run, name, sizeof name, data, sizeof data);
        if (blood_last_trap_code() || e.name_len > sizeof name || e.data_len > sizeof data) return false;
        if (e.kind == hbc_Kind_Done) {
            printf("[\"done\",%.*s]\n", (int)e.data_len, data);
            return true;
        }
        if (e.kind == hbc_Kind_Failed) {
            fprintf(stderr, "%.*s: %.*s\n", (int)e.name_len, name, (int)e.data_len, data);
            return false;
        }
        if (e.kind != hbc_Kind_Call) return false;
        printf("[\"call\",\"%.*s\",%.*s]\n", (int)e.name_len, name, (int)e.data_len, data);
        bool accepted;
        if (EQUAL(name, e.name_len, "exportInvoices") && EQUAL(data, e.data_len, expected)) {
            accepted = hb_reply(run, e.call, false, (const uint8_t *)month->invoices, strlen(month->invoices));
        } else if (EQUAL(name, e.name_len, "saveReport")) {
            int saved = save_report(db, month->name, data, (int)e.data_len);
            if (saved < 0) return false;
            char count[16];
            int len = snprintf(count, sizeof count, "%d", saved);
            accepted = hb_reply(run, e.call, false, (const uint8_t *)count, len);
        } else return false;
        if (blood_last_trap_code() || !accepted) return false;
    }
}

static bool finish(sqlite3 *db, uint64_t run, const struct Month *month) {
    if (blood_last_trap_code() || !run) return false;
    bool ok = drive(db, run, month);
    bool released = hb_release(run);
    return !blood_last_trap_code() && released && ok;
}

static bool prepared(sqlite3 *db, const uint8_t *source, size_t n) {
    hbc_Preparation p = hb_prepare_task(source, n, LITERAL(tools));
    if (blood_last_trap_code()) return false;
    if (!p.program) return finish(db, p.failure, &months[0]);
    bool ok = true;
    for (size_t i = 0; ok && i < sizeof months / sizeof months[0]; ++i) {
        char input[sizeof "\"YYYY-MM\""];
        snprintf(input, sizeof input, "\"%s\"", months[i].name);
        uint64_t run = hb_start_prepared(p.program, LITERAL(input));
        ok = finish(db, run, &months[i]);
    }
    bool released = hb_release_program(p.program);
    return !blood_last_trap_code() && released && ok;
}

int main(int argc, char **argv) {
    bool bundled = argc == 2 && !strcmp(argv[1], "--task");
    bool reuse = argc == 2 && !strcmp(argv[1], "--prepared");
    if (argc != 1 && !bundled && !reuse) return 2;
    uint8_t source[65537];
    size_t n = fread(source, 1, sizeof source, stdin);
    if (ferror(stdin) || n == sizeof source || blood_thread_enter() != 0) return 1;
    sqlite3 *db = NULL;
    bool ok = false;
    if (sqlite3_open(":memory:", &db) == SQLITE_OK &&
        sqlite3_exec(db, "CREATE TABLE reports(path TEXT PRIMARY KEY, rows TEXT)", NULL, NULL, NULL) == SQLITE_OK) {
        if (reuse) ok = prepared(db, source, n);
        else {
            uint64_t run = bundled
                ? hb_start_task(source, n, LITERAL("\"2026-11\""), LITERAL(tools))
                : hb_start(source, n, LITERAL("{\"month\":\"2026-11\"}"), LITERAL(tools));
            ok = finish(db, run, &months[0]);
        }
    }
    sqlite3_close(db);
    blood_thread_leave();
    return ok ? 0 : 1;
}
