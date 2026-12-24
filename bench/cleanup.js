// Clean an export of customer records: repair broken lines, unify keys, dates, numbers and text,
// redact secrets, report what's wrong, merge duplicates and write canonical JSON. Cleaning the
// result again must change nothing.
let seed = 5;
function random(limit) {
    seed = seed * 16807 % 2147483647;
    return seed % limit;
}
const pick = list => list[random(list.length)];
const pad = (value, width) => String(value).padStart(width, "0");

// Build the messy export.
const firstNames = ["Zoë", "zoe\u0308", " José", "María  José", "ANNA", "li", "O'Brien", "Żaneta", "J\u00fcrgen", "\ud835\udcd0da"];
const lastNames = ["Smith", "smith ", "Nowak", "García", "Garci\u0301a", "Lee", "d'Arc", "Müller-Lüdenscheidt", "李"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function messyDate() {
    const year = 2019 + random(7), month = random(12), day = 1 + random(31);
    switch (random(6)) {
    case 0: return `${year}-${pad(month + 1, 2)}-${pad(day, 2)}`;
    case 1: return `${pad(day, 2)}/${pad(month + 1, 2)}/${year}`;
    case 2: return `${months[month]} ${day}, ${year}`;
    case 3: return Date.UTC(year, month, day) / 1000;
    case 4: return `${year}-${pad(month + 1, 2)}-${pad(day, 2)}T${pad(random(24), 2)}:30:00+0${random(5)}:00`;
    default: return pick(["", "N/A", "soon", null]);
    }
}
function messyRecord(id) {
    const style = random(4), key = (...parts) => {
        switch (style) {
        case 0: return parts.join("_");
        case 1: return parts.map(part => part[0].toUpperCase() + part.slice(1)).join(" ");
        case 2: return parts.join("-").toUpperCase();
        default: return parts.map((part, i) => i ? part[0].toUpperCase() + part.slice(1) : part).join("");
        }
    };
    const person = random(260), amount = random(5000000) / 100;
    const record = {
        [key("id")]: random(2) ? id : String(id),
        [key("full", "name")]: pick(firstNames) + " " + pick(lastNames),
        [key("email", "address")]: pick([`User${person}@Example.com`, ` user${person}@example.com `, `user${person}@example.com`, `user${person}@example`]),
        [key("signed", "up")]: messyDate(),
        [key("total", "spent")]: pick([amount, amount.toFixed(2), "$" + amount.toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ","), "-", null]),
        [key("is", "active")]: pick([true, false, "yes", "No", "TRUE", 0, 1, "maybe"]),
        [key("tags")]: pick([["vip", "VIP ", "new"], "new, trial,,vip", [], null, ["trial", 7]]),
        [key("contact", "info")]: { [key("phone", "number")]: pick(["+48 601 222 333", "(601) 222-333", "n/a", 601222333]), [key("home", "city")]: pick(["Łódź", "lodz", "NEW YORK", " new   york", undefined]) }
    };
    if (random(3) === 0) record[key("support", "notes")] = pick([
        "Card 4111 1111 1111 1111 was declined\r\n\r\n\r\nTried again", "Uses key sk_live_4eC39HqLyjWDarjtT1zd in\u00a0prod",
        "<p>Called &amp; left a <b>message</b></p>", "Reference 1234 5678 9012 3456 isn't a card", "\u201cGreat\u201d \u2014 5\u2605 \ud83d\ude80"]);
    return record;
}
function damage(line) {
    switch (random(12)) {
    case 0: return line.replace(/}$/, ",}");
    case 1: return line.replace(/"([^"\\]*)":/g, "'$1':");
    case 2: return "\ufeff" + line + ",";
    case 3: return line.replace(/:null/g, random(2) ? ":NaN" : ":undefined");
    case 4: return line.slice(0, line.length - 1 - random(40));
    case 5: return line + " // exported twice";
    default: return line;
    }
}
const lines = [];
for (let i = 0; i < 700; i++) lines.push(damage(JSON.stringify(messyRecord(i))));
lines.splice(300, 0, "", "   ", "null", "[1, 2]");

// Clean it.
const issues = new Map();
const report = name => { issues.set(name, (issues.get(name) ?? 0) + 1); };

function parseLine(line) {
    try {
        return JSON.parse(line);
    } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
    }
    // Match strings first, so that repairs apply only outside them.
    const repaired = line.replace(/^\ufeff/, "").replace(/"(?:[^"\\]|\\.)*"|'((?:[^'\\]|\\.)*)'|\/\/.*$|\b(?:NaN|undefined)\b|,\s*(?=[}\]]|$)/g, (match, quoted) => {
        if (match[0] === '"') return match;
        if (quoted !== undefined) return JSON.stringify(quoted);
        return match === "NaN" || match === "undefined" ? "null" : "";
    });
    try {
        const value = JSON.parse(repaired);
        report("repaired line");
        return value;
    } catch {
        report("unreadable line");
        return null;
    }
}

const camelCase = key => /[\s_-]/.test(key) || key === key.toUpperCase()
    ? key.toLowerCase().replace(/[\s_-]+(.)/g, (_, letter) => letter.toUpperCase())
    : key[0].toLowerCase() + key.slice(1);
function unifyKeys(value) {
    if (Array.isArray(value)) return value.map(unifyKeys);
    if (value === null || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [camelCase(key), unifyKeys(inner)]));
}

const isMissing = value => value === undefined || value === null || typeof value === "string" && /^\s*(?:n\/a|null|none|-)?\s*$/i.test(value);
const text = value => String(value).normalize("NFC").replace(/[\u201c\u201d]/g, '"').replace(/\u2014/g, "-").replace(/[^\S\n]+/g, " ").trim();
const titleCase = value => text(value).toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());

function toNumber(value) {
    const number = typeof value === "number" ? value : Number(String(value).replace(/[$,\s]/g, ""));
    return Number.isFinite(number) ? Math.round(number * 100) / 100 : undefined;
}
function toBoolean(value) {
    const known = /^(?:(true|yes|y|1)|false|no|n|0)$/i.exec(String(value).trim());
    return known ? known[1] !== undefined : undefined;
}
function toDate(value) {
    let match, parts;
    if (typeof value === "number") return new Date(value * 1000).toISOString().slice(0, 10);
    if ((match = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d):(\d\d)([+-]\d\d):(\d\d))?$/.exec(value))) {
        const [, year, month, day, hour, , , offset] = match.map(Number);
        parts = [year, month - 1, day, match[4] === undefined ? 0 : hour - offset];
    } else if ((match = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(value))) {
        parts = [Number(match[3]), Number(match[2]) - 1, Number(match[1]), 0];
    } else if ((match = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(value))) {
        parts = [Number(match[3]), months.indexOf(match[1]), Number(match[2]), 0];
    } else {
        return undefined;
    }
    const [year, month, day, hour] = parts, midnight = new Date(Date.UTC(year, month, day));
    // February 30 would silently become March.
    if (midnight.getUTCMonth() !== month || midnight.getUTCDate() !== day) return undefined;
    return new Date(Date.UTC(year, month, day, hour)).toISOString().slice(0, 10);
}
function toTags(value) {
    const items = Array.isArray(value) ? value : String(value).split(",");
    return [...new Set(items.map(item => text(item).toLowerCase()).filter(Boolean))].sort();
}
function toEmail(value) {
    const email = text(value).toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email) ? email : undefined;
}
function toPhone(value) {
    const digits = String(value).replace(/\D/g, "");
    return digits.length === 9 ? "+48" + digits : digits.length === 11 ? "+" + digits : undefined;
}
function isCard(digits) {
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
        const digit = Number(digits[digits.length - 1 - i]) * (i % 2 + 1);
        sum += digit > 9 ? digit - 9 : digit;
    }
    return sum % 10 === 0;
}
function toNotes(value) {
    const entities = { amp: "&", lt: "<", gt: ">", quot: '"' };
    return text(String(value).replace(/<\/?[a-z][^>]*>/gi, "").replace(/&(\w+);/g, (match, name) => entities[name] ?? match))
        .replace(/\s*\n\s*/g, "\n")
        .replace(/\b(sk|pk)_(live|test)_\w{8,}/g, "$1_$2_[redacted]")
        .replace(/\b(?:\d[ -]?){15}\d\b/g, match => {
            const digits = match.replace(/\D/g, "");
            return isCard(digits) ? "[card " + digits.slice(-4) + "]" : match;
        });
}

const fields = {
    id: ["id", toNumber], fullName: ["name", titleCase], name: ["name", titleCase], emailAddress: ["email", toEmail], email: ["email", toEmail],
    signedUp: ["signedUp", toDate], totalSpent: ["totalSpent", toNumber], isActive: ["isActive", toBoolean], tags: ["tags", toTags],
    phoneNumber: ["phone", toPhone], phone: ["phone", toPhone], homeCity: ["city", titleCase], city: ["city", titleCase], supportNotes: ["notes", toNotes], notes: ["notes", toNotes]
};
function cleanRecord(raw) {
    const { contactInfo = {}, ...rest } = unifyKeys(raw), record = {};
    for (const [key, value] of Object.entries({ ...rest, ...contactInfo })) {
        if (isMissing(value)) continue;
        const [name, convert] = fields[key], cleaned = convert(value);
        if (cleaned === undefined) report("invalid " + name);
        else record[name] = cleaned;
    }
    return record;
}

function merge(older, newer) {
    const merged = { ...older, ...newer };
    if (older.tags && newer.tags) merged.tags = toTags([...older.tags, ...newer.tags]);
    if (older.notes && newer.notes && older.notes !== newer.notes) merged.notes = `${older.notes}\n${newer.notes}`;
    return merged;
}

const canonical = (key, value) => value !== null && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : 1)) : value;

function clean(source) {
    const byEmail = new Map();
    for (const line of source) {
        if (line.trim() === "") continue;
        const raw = parseLine(line);
        if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
            report("not a record");
            continue;
        }
        const record = cleanRecord(raw), older = byEmail.get(record.email);
        if (record.email === undefined) {
            report("rejected record");
        } else if (older) {
            report("merged record");
            byEmail.set(record.email, record.id > older.id ? merge(older, record) : merge(record, older));
        } else {
            byEmail.set(record.email, record);
        }
    }
    return [...byEmail.values()].sort((a, b) => a.id - b.id);
}

const records = clean(lines), counts = [...issues];
const result = JSON.stringify(records, canonical, 2);
issues.clear();
const again = JSON.stringify(clean(records.map(record => JSON.stringify(record))), canonical, 2);
if (again !== result || issues.size > 0) throw new Error("cleaning the result changed it");
let hash = 0;
for (let i = 0; i < result.length; i++) hash = Math.imul(hash, 31) + result.charCodeAt(i) | 0;
print(counts.map(([name, count]) => `${name}: ${count}`).join(", "));
print(`${records.length} records, ${toNumber(records.reduce((sum, { totalSpent = 0 }) => sum + totalSpent, 0))} spent, ${result.length} characters, ${hash}`);
print(JSON.stringify(records.find(({ notes }) => /card/.test(notes) && /redacted/.test(notes)), canonical));
