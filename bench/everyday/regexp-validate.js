// Check form fields with test and match: anchored patterns, classes, counted repeats and failures.
const rules = {
    email: /^[\w.+-]+@(?:[a-z\d-]+\.)+[a-z]{2,}$/i,
    date: /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
    ip: /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?!$)|$)){4}$/,
    phone: /^\+?\d{1,3}[ -]?(?:\(\d{2,3}\)|\d{2,3})(?:[ -]?\d{2,4}){2,3}$/,
    color: /^#(?:[\da-f]{3}){1,2}$/i,
    uuid: /^[\da-f]{8}-[\da-f]{4}-[1-5][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/,
    url: /^https?:\/\/[^\s\/?#]+(?:\/[^\s?#]*)?(?:\?[^\s#]*)?(?:#\S*)?$/
};
const valid = Object.fromEntries(Object.keys(rules).map(name => [name, 0]));
let years = 0;
for (let i = 0; i < 8000; i++) {
    const hex = (i * 2654435761 % 4294967296).toString(16).padStart(8, "0");
    const fields = {
        email: i % 3 ? `user.${i}+tag@mail${i % 9}.example.test` : `user ${i}@example`,
        date: `${1990 + i % 40}-${String(i % 14).padStart(2, "0")}-${String(i % 33).padStart(2, "0")}`,
        ip: `${i % 300}.${i % 256}.${i % 7}.${i % 11}`,
        phone: i % 4 ? `+48 (22) ${100 + i % 900}-${1000 + i}` : "call " + i,
        color: "#" + hex.slice(0, i % 2 ? 6 : 5),
        uuid: `${hex}-${hex.slice(0, 4)}-4${hex.slice(1, 4)}-${"89abcdef"[i % 8]}${hex.slice(2, 5)}-${hex}${hex.slice(4)}`,
        url: i % 5 ? `https://example.test:${i}/a/b/${i}?q=${hex}#top` : `ftp://example.test/${i}`
    };
    for (const name in rules) if (rules[name].test(fields[name])) valid[name]++;
    const date = fields.date.match(rules.date);
    if (date) years += Number(date[1]) % 100 + Number(date[2]);
}
print(JSON.stringify(valid) + " " + years);
