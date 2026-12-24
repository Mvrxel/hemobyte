const reads = [];
const df = new Intl.DateTimeFormat('en-u-ca-iso8601-hc-h24', new Proxy({
    hour12: false, hour: 'numeric', hourCycle: 'h11', timeZone: 'UTC', calendar: 'unknown'
}, {get(o, k) { reads.push(k); return o[k]; }}));
print(reads.join(','), JSON.stringify(df.resolvedOptions()));
for (const options of [{timeZone: '+25:30'}, {calendar: 'a'}, {dateStyle: 'long', day: 'numeric'}, {fractionalSecondDigits: 3.1}]) {
    try { Intl.DateTimeFormat('en', options); } catch (e) { print(e.name); }
}
