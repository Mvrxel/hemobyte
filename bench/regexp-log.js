// Match named groups, replace with a callback and split generated log lines.
const pattern = /^(?<ip>\d+\.\d+\.\d+\.\d+) \[(?<day>\d{2})\/(?<month>[A-Z][a-z]{2})\] "(?<method>GET|POST) (?<path>[^" ?]*)(?:\?(?<query>[^"]*))?" (?<status>\d{3})$/;
const totals = {}, months = ["Jan", "Feb", "Mar"];
let parameters = 0, missed = 0, slugs = 0;
for (let i = 0; i < 12000; i++) {
    const line = `10.${i % 256}.${i >> 8}.1 [${10 + i % 20}/${months[i % 3]}] "${i % 4 ? "GET" : "POST"} /Item-${i % 90}/View_${i % 7}` +
        `${i % 5 ? `?a=${i}&bb=%2F${i % 11}` : ""}" ${i % 13 ? 200 : i % 2 ? 404 : "5xx"}`;
    const match = pattern.exec(line);
    if (match === null) {
        missed++;
        continue;
    }
    const { method, path, query = "", status, month } = match.groups;
    const slug = path.replace(/([A-Z])(\w+)[-_](\d+)/g, (_, first, rest, id) => first.toLowerCase() + rest + "." + id);
    slugs = (slugs * 31 + slug.length + slug.lastIndexOf(".")) % 1000003;
    for (const pair of query.split(/[&;]/))
        if (/^\w+=(?:%[0-9A-F]{2})?\d+$/i.test(pair)) parameters++;
    const key = method + month + status;
    totals[key] = (totals[key] || 0) + 1;
}
print(Object.keys(totals).sort().map(key => key + "=" + totals[key]).join(" "));
print(parameters + " " + missed + " " + slugs);
