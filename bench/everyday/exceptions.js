// Throw, catch, wrap and rethrow errors through several frames, with finally blocks and custom classes.
class ParseError extends Error {
    constructor(message, at) { super(message); this.name = "ParseError"; this.at = at; }
}
class RetryError extends Error {
    constructor(cause) { super("retry failed", { cause }); this.name = "RetryError"; }
}
let cleanups = 0;
function parse(text) {
    const value = Number(text);
    if (Number.isNaN(value)) throw new ParseError("bad number " + text, text.length);
    if (value < 0) throw new RangeError("negative");
    return value;
}
function nested(depth, text) {
    try {
        return depth ? nested(depth - 1, text) + 1 : parse(text);
    } finally {
        cleanups++;
    }
}
function retry(text) {
    for (let attempt = 0; ; attempt++) {
        try {
            return nested(3, attempt ? text.replace("x", "") : text);
        } catch (error) {
            if (!(error instanceof ParseError)) throw error;
            if (attempt === 1) throw new RetryError(error);
        }
    }
}
const seen = { ok: 0, RetryError: 0, RangeError: 0, TypeError: 0 };
let sum = 0;
for (let i = 0; i < 16000; i++) {
    try {
        sum += retry(["12", "x7", "xx3", "-5"][i % 4]);
        if (i % 6 === 0) null.field;
        seen.ok++;
    } catch (error) {
        seen[error.name]++;
        if (error.cause) sum += error.cause.at;
    }
}
let codes = 0;
for (let i = 0; i < 100000; i++) {
    try {
        if (i % 3 === 0) throw i;
        codes++;
    } catch (value) {
        codes += value & 1;
    }
}
print(JSON.stringify(seen) + " " + sum + " " + cleanups + " " + codes);
