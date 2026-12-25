// The C host calls back through a table that holds only functions of the module. These are imported from the JavaScript
// program around it, with the signatures that hbc_RunContext has in WebAssembly: a struct is returned through `out`.
#include <stddef.h>
#include <stdint.h>

#define FROM_HOST(name) __attribute__((import_module("host"), import_name(name)))
FROM_HOST("answer") void answer(void *out, uint32_t run, uint32_t tool, const uint8_t *args, size_t len);
FROM_HOST("write") void write_line(uint32_t run, uint32_t stream, const uint8_t *text, size_t len);
FROM_HOST("stop") int stop(uint32_t run);
FROM_HOST("mark") uint32_t mark(uint32_t run, uint32_t tool, const uint8_t *args, size_t len);
FROM_HOST("store") void store(uint32_t run, const uint8_t *text, size_t len);

__attribute__((export_name("hb_callback"))) void *callback(int which) {
    static void *const all[] = {(void *)answer, (void *)write_line, (void *)stop, (void *)mark, (void *)store};
    return all[which];
}
