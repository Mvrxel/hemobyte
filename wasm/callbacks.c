// The C host calls back through a table that holds only functions of the module. These are imported from the JavaScript
// program around it, with the signatures that hbc_RunContext has in WebAssembly: a struct is returned through `out`.
#include <stddef.h>
#include <stdint.h>

#define FROM_HOST(name) __attribute__((import_module("host"), import_name(name)))
FROM_HOST("answer") void answer(void *out, uint32_t run, uint32_t tool, const uint8_t *args, size_t len, int read);
FROM_HOST("write") void write_line(uint32_t run, uint32_t stream, const uint8_t *text, size_t len);
FROM_HOST("stop") int stop(uint32_t run);
FROM_HOST("mark") uint32_t mark(uint32_t run, uint32_t tool, const uint8_t *args, size_t len);
FROM_HOST("store") void store(uint32_t run, const uint8_t *text, size_t len);
// For hbc_VmHost, which also takes write_line and stop.
typedef uint32_t again(void *vm, uint32_t op, uint64_t id, const uint8_t *data, uint64_t len);
// What `again` does, for a host that cannot call a function by its address.
__attribute__((export_name("hb_again"))) uint32_t enter(again *again, void *vm, uint32_t op, uint64_t id, const uint8_t *data, uint64_t len) {
    return again(vm, op, id, data, len);
}
FROM_HOST("call") void call(void *out, uint32_t host, uint32_t id, const uint8_t *args, size_t len, again *again, void *vm);
FROM_HOST("now") double now(uint32_t host);
FROM_HOST("zoneOffset") double zone_offset(uint32_t host, double epoch_ms);
FROM_HOST("pause") int pause_vm(uint32_t host);

// One Vm per module instance. Only the failing callback has to cross back into the module.
static int failed;
__attribute__((export_name("hb_callback_failed"))) void callback_failed(void) { failed = 1; }
static int take_failure(uint32_t host) {
    (void)host;
    int result = failed;
    failed = 0;
    return result;
}

__attribute__((export_name("hb_callback"))) void *callback(int which) {
    static void *const all[] = {(void *)answer, (void *)write_line, (void *)stop, (void *)mark, (void *)store, (void *)call, (void *)now, (void *)zone_offset, (void *)pause_vm, (void *)take_failure};
    return all[which];
}
