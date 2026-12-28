# Native tier

`native.main` is the hemobyte shell with a baseline compiler to x86-64 machine code. Whatever it cannot compile runs in the interpreter, so scripts give the same results, count the same steps and obey the same limits.

```sh
python3 tools/release.py --entry native.main -o build/hemobyte-jit
blood build --release --lto full native.main -o build/hemobyte-jit   # faster to build, slower to run
```

`shell.main` stays the build without machine code. Choose it where a process must not map executable memory. An embedder chooses the same way: its `Host` layer implements `window` with `jit.window`, or keeps the interpreter's.

## Limits

- It needs x86-64 and Linux. Without the right to map executable memory, it interprets.
- All code of a process shares 64 MiB that are never reused. A unit takes at least one 4 KiB page, so there is room for at most 16,384 units. When it is full, new functions stay in the interpreter. A process that keeps evaluating new source that runs long can get there.
- The empty objects in the stock do not count toward the memory limit. There can be about as many as the program used up between two collections.
- A collection can come earlier or later than in the interpreter, because the engine checks whether one is due only at the instructions it finishes itself. Scripts can see that through `WeakRef` and `FinalizationRegistry`. Close to the memory limit, a different allocation can be the one that fails.

## Tests

```sh
blood test jit --release
```

This runs programs in the interpreter and with machine code. It compares the result to the bit, the error text with its stack trace, the steps left and the memory in use after a collection.

Add `--seeds 0:3000` and `-k random` for new random programs. They change prototypes, freeze objects, replace built-ins and drop a class halfway, to break what the caches rely on. `--fuzz` cannot run these tests, because it has no machine code.

## What gets compiled

The interpreter runs a function first. The tier compiles it once one of these counts is reached:

| What it counts | Count |
|---|---|
| Steps (loop laps and calls) that the interpreter takes without stopping | more than 511 |
| The same, if the interpreter then stands at a call: the function that it calls | more than 511 |
| Calls from machine code to a function that has none | 16 |
| Times the engine goes on at one instruction, after it has started or resumed the function 64 times | 64, or half the number of instructions in a function with more than 256 |

`Patience` in [tier.blood](../jit/src/tier.blood) holds these numbers.

Code evaluated at run time, with `eval`, `Function` or a second script, has to run longer, because it is often gone after one use. The first few units of such code compile as soon as any other code. From the 32nd on, a function first has to stop 64 times plus 32 times per instruction, where 16 steps without a stop count as one, and machine code has to call it 16 times plus 32 times per instruction.

Until then the interpreter runs such functions and mostly does not ask for machine code, since asking costs as much as a short stop.

What gets compiled is a **unit**: the code reachable from the instruction where the function is. A unit covers:

- arithmetic on numbers, jumps, globals, captured variables, properties, elements of arrays and typed arrays, and calls between compiled functions;
- for-of, for-in and patterns over arrays, Sets and generators, and entering and leaving generators;
- reading, comparing and joining strings, putting strings and int32s into template strings, and `push`, `pop`, `charCodeAt` and some `Math` functions without a call;
- making objects, arrays and closures, constructors and `super()`, getters, passing `arguments` on with `apply`, and `instanceof`, `in`, `super.name` and private names.

At any other instruction it leaves machine code and the engine finishes that instruction. The program then enters machine code again, unless the next instruction is one for the engine too. A round trip costs about 10 ns, about what the interpreter's own loop pays when it stops, so code with many such instructions gains little.

Each loop of a long function may start a unit of its own, which has code only for the loops it starts in. For another loop it jumps to an earlier unit's code if the types known there match. Otherwise the code would grow with the square of the number of loops.

A unit also ends before a call of a method that the function has never read, since nothing yet tells whether it is a built-in like `push`. Another unit starts there once the call has run a few times.

The compiler looks at the values the function's registers hold now, and at what the reads before an element access would find. It emits code for those types first, checks each type once and remembers the answer. A unit holds up to four versions of a block, for different knowledge on the way in, which moves a loop's type checks into its first lap; a value of another type goes to a slow path that starts over from memory.

## The rules it relies on

- **The interpreter can take over between any two instructions.** Every result is written to `vm.stack` at once. Machine registers only cache what is there.
- **Machine code calls no Blood code.** A trap below it could not be caught.
- **Machine code never grows a table and never starts a collection.** It appends to an array that has room, and takes a free entry for a joined string and counts its bytes. If there is no room or a collection is due, the engine runs the instruction.
- **New objects come from a stock.** The engine keeps lists of empty objects, arrays and closures, one per capacity, in [stock.blood](../engine/src/stock.blood). Machine code takes from them and charges what the engine would charge, and the engine adds 64 more when a list is empty. A collection puts dead objects back into the lists that had to be filled since the last one, and an object that outgrows its capacity swaps its buffer with one from the next list.
- **It measures where fields are.** Blood has no `offsetof`, so [layout.blood](../jit/src/layout.blood) finds each offset on real values at first use. If one is missing, the interpreter runs alone.
- **It uses the interpreter's property caches.** They hold object, shape and slot numbers that a collection can reuse, so a collection clears the shape of each and every reader checks the shape first. That goes for the compiler as well as for its code.
- **A page is writable or executable, never both.** It becomes executable once its code is complete and never changes again, because another thread may be running it.
