let log = "";
function* values() {
    try {
        for (let n = 0; n < 8; n++) {
            log += n;
            yield n;
        }
    } finally { log += "!"; }
}
const pipeline = Iterator.from(values()).drop(1.8).filter((x, i) => i % 2 === 0)
    .map((x, i) => x + i).flatMap(x => [x, -x]).take(3);
print(Object.prototype.toString.call(pipeline), log);
print(pipeline.next().value, log);
print(pipeline.toArray().join("/"), log, pipeline.next().done);

const xs = [1, 2, 3, 4, 5];
const pair = Iterator.concat([], xs, [6]).windows(2);
pair.next().value[1] = 0;
print(JSON.stringify(pair.toArray()));
print(JSON.stringify(xs.values().chunks(2).toArray()));
print(JSON.stringify(xs.values().windows(6, "allow-partial").toArray()));
print(Iterator.from("a💫z").join(":"), [null, 2, undefined].values().join());
print(xs.values().every(n => n < 5), xs.values().some(n => n > 4), xs.values().find(n => n > 3));
print([0, NaN].values().includes(NaN, 1), [0].values().includes(-0, 1));
print(xs.values().reduce((a, n, i) => a + i * n), [].values().reduce(() => 1, undefined));
let sum = 0;
print(xs.values().forEach((x, i) => sum += x - i), sum);
