// A stack machine: assemble a small program with labels, then run it in a loop around one switch.
const names = ["push", "load", "store", "add", "mul", "mod", "less", "jump", "zero", "halt"];
const [PUSH, LOAD, STORE, ADD, MUL, MOD, LESS, JUMP, ZERO, HALT] = names.keys();
function assemble(text) {
    const code = [], labels = {}, uses = [];
    for (const word of text.trim().split(/\s+/)) {
        if (word.endsWith(":")) labels[word.slice(0, -1)] = code.length;
        else if (word.startsWith("@")) uses.push([code.push(0) - 1, word.slice(1)]);
        else code.push(names.includes(word) ? names.indexOf(word) : Number(word));
    }
    for (const [at, label] of uses) code[at] = labels[label];
    return code;
}
// Slot 0 is the candidate, slot 1 the divisor and slot 2 the count of primes below 900.
const program = assemble(`
    push 2 store 0
    next: load 0 push 900 less zero @done
    push 2 store 1
    try: load 1 load 1 mul load 0 push 1 add less zero @prime
    load 0 load 1 mod zero @composite
    load 1 push 1 add store 1 jump @try
    prime: load 2 push 1 add store 2
    composite: load 0 push 1 add store 0 jump @next
    done: halt`);
function run(code) {
    const stack = [], slots = [0, 0, 0];
    for (let pc = 0, steps = 1; ; steps++) {
        switch (code[pc++]) {
        case PUSH: stack.push(code[pc++]); break;
        case LOAD: stack.push(slots[code[pc++]]); break;
        case STORE: slots[code[pc++]] = stack.pop(); break;
        case ADD: { const b = stack.pop(); stack.push(stack.pop() + b); break; }
        case MUL: { const b = stack.pop(); stack.push(stack.pop() * b); break; }
        case MOD: { const b = stack.pop(); stack.push(stack.pop() % b); break; }
        case LESS: { const b = stack.pop(); stack.push(stack.pop() < b ? 1 : 0); break; }
        case JUMP: pc = code[pc]; break;
        case ZERO: { const to = code[pc++]; if (stack.pop() === 0) pc = to; break; }
        case HALT: return `${slots[2]} primes in ${steps} steps`;
        default: throw new Error("bad opcode at " + (pc - 1));
        }
    }
}
for (let i = 0; i < 6; i++) print(run(program));
