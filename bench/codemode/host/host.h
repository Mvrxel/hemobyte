// The code mode host: one interface that each engine's embedding implements in its own way.
// A run owns one isolated VM. The host takes the tool calls that a script made, and answers each on a later turn.
#ifndef HOST_H
#define HOST_H
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

typedef struct { const char *data; size_t len; } Text;                  // Always followed by a zero byte.
typedef struct { Text name; bool sync; } Tool;                          // A sync tool returns its value at once.
typedef struct { uint32_t tool; bool reject; Text args, reply; } Reply; // A call that a script must make, and its answer.
typedef struct {
    Text name, source, input, answer;
    Tool *tools; uint32_t tool_count;
    Reply *calls; uint32_t call_count;
} Task;

typedef enum { EVENT_CALL, EVENT_WAITING, EVENT_DONE, EVENT_FAILED } EventKind;
// A call has its tool, a ticket and its argument as JSON. When done, the text is the answer as JSON. After a failure it is the
// message, with what the engine calls the failure and the place, if it says. Texts live until the next event.
typedef struct { EventKind kind; uint32_t tool, ticket; Text text; const char *failure; uint32_t line, column; } Event;

typedef struct { size_t memory; uint64_t steps; bool prepared; } Limits;
typedef struct Run Run;

// A sync tool asks the host for its answer while the script runs. No zero byte has to follow these arguments.
Text host_sync(uint32_t tool, Text args, bool *reject);
void host_die(const char *format, ...);

extern const char *engine_name;
void engine_open(const Task *task, const Limits *limits);   // Once for a process, before any run.
void engine_close(void);
void engine_enter(void);                                    // On another thread, before run_interrupt there.
void engine_leave(void);
Run *run_start(const Task *task, Text source);              // Make a VM, compile the script in it and call it.
Run *run_idle(const Task *task);                            // Only make the VM and its tools. NULL if the API cannot.
Event run_next(Run *run);
void run_reply(Run *run, uint32_t ticket, bool reject, Text json);
void run_free(Run *run);
bool run_interrupt(void);                                   // Stop the newest run, from another thread.
#endif
