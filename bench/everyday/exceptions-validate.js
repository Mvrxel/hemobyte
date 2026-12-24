// Validate nested input with checks that throw, collecting a path and message for every failure.
class Invalid extends TypeError {
    constructor(path, message) { super(`${path.join(".")}: ${message}`); this.path = path; }
}
const string = (value, path) => { if (typeof value !== "string") throw new Invalid(path, "expected a string"); return value; };
const number = (min, max) => (value, path) => {
    if (typeof value !== "number") throw new Invalid(path, "expected a number");
    if (value < min || value > max) throw new Invalid(path, `expected ${min} to ${max}`);
    return value;
};
const optional = check => (value, path) => value === undefined ? undefined : check(value, path);
const list = check => (value, path) => {
    if (!Array.isArray(value)) throw new Invalid(path, "expected a list");
    return value.map((item, i) => check(item, [...path, i]));
};
const object = fields => (value, path) => {
    const out = {}, errors = [];
    for (const [name, check] of Object.entries(fields)) {
        try {
            out[name] = check(value[name], [...path, name]);
        } catch (error) {
            if (!(error instanceof Invalid)) throw error;
            errors.push(error);
        }
    }
    if (errors.length) throw errors[0];
    return out;
};
const order = object({
    id: string, total: number(0, 1000), note: optional(string),
    lines: list(object({ sku: string, count: number(1, 9) }))
});
const reasons = {};
let valid = 0;
for (let i = 0; i < 6000; i++) {
    const input = {
        id: i % 7 ? "o" + i : i, total: i % 1200, note: i % 11 ? undefined : i % 2 ? "n" : null,
        lines: i % 13 ? [{ sku: "a", count: i % 10 }, { sku: "b", count: 3 }] : "none"
    };
    try {
        valid += order(input, ["order"]).lines.length;
    } catch (error) {
        reasons[error.message] = (reasons[error.message] || 0) + error.path.length;
    }
}
print(valid + " " + JSON.stringify(reasons));
