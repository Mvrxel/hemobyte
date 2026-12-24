// A script written with promise chains instead of await: then, catch, finally, race and any.
runScripts(640, i => `"use strict";
const log = [];
const step = name => value => { log.push(name); return value; };
const total = [3, 1, 2].reduce((chain, n) => chain.then(sum => load("part" + n).then(part => sum + part.size)), Promise.resolve(0));
return total
    .then(step("loaded"))
    .then(size => size > ${i % 50 + 60} ? compress(size) : {size, ratio: 1})
    .then(({size, ratio}) => Promise.all([size, ratio, load("missing").catch(error => error.message)]))
    .then(([size, ratio, missing]) => Promise.any([load("missing"), load("part4")]).then(({size: extra}) => ({size: size + extra, ratio, missing})))
    .finally(step("cleanup"))
    .then(result => Promise.race([load("part5"), result]).then(winner => ({...result, winner: winner.size, log})))
    .then(step("done"));`, i => ({
    load: name => {
        if (name === "missing") throw new Error("no such part");
        return { size: Number(name.slice(4)) * 10 + i % 7 };
    },
    compress: size => ({ size: size >> 1, ratio: 0.5 })
}));
