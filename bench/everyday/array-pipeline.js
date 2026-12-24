// Array methods with callbacks: map, filter, reduce, flatMap, find, some, every, entries and slices.
const people = Array.from({ length: 2500 }, (_, i) => ({ id: i, age: 18 + i * 7919 % 60, team: "T" + i % 12, skills: ["s" + i % 5, "s" + i % 8] }));
const out = [];
for (let round = 0; round < 24; round++) {
    const adults = people.filter(p => p.age > 20 + round).map(p => ({ ...p, score: p.age * 3 + round }));
    const total = adults.reduce((sum, p) => sum + p.score, 0);
    const skills = adults.flatMap(p => p.skills).filter((skill, i, all) => i < 200 ? all.indexOf(skill) === i : false);
    const oldest = adults.slice().sort((a, b) => b.age - a.age || a.id - b.id).slice(0, 3).map(p => p.id);
    const found = adults.find(p => p.age === 40 + round)?.id, at = adults.findIndex(p => p.team === "T11"), last = adults.findLastIndex(p => p.age < 30);
    const checks = [adults.some(p => p.age > 90), adults.every(p => p.age > 20), adults.map(p => p.id).includes(2499)];
    let odd = 0;
    adults.forEach((p, i) => { if ((p.id ^ i) & 1) odd++; });
    for (const [i, p] of adults.entries()) if (i % 3 === 0) odd += p.age & 1;
    out.push([adults.length, total, skills.join(""), oldest.join("/"), found, at, last, checks.map(Number).join(""), odd].join(" "));
}
print(out.join("\n"));
