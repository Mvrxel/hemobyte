// Runs QuickJS's own microbench.js, which comes before this file in the same script.

// The later declaration wins, so the call at the end of microbench.js does nothing. Upstream's main
// repeats each test until its time settles, but every engine here must do the same work.
function main() {
}

// sort_bench draws random numbers and repeats each case until a second has passed. The seed fixes
// the numbers and the clock stops each case after two rounds.
var seed = 1, clock = 0;
Math.random = function () {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
};
get_clock = function () {
    return clock += 500;
};

function fingerprint(value) {
    var text = typeof value === "object" ? JSON.stringify(value) : String(value), hash = 0;
    if (text.length < 40)
        return text;
    for (var at = 0; at < text.length; at += 1 + (text.length >> 12))
        hash = Math.imul(hash, 31) + text.charCodeAt(at) | 0;
    return text.length + ":" + hash;
}

// Takes pairs of a test and its count, and prints what each test returned and left behind.
function runTests(tests) {
    for (var at = 0; at < tests.length; at += 2) {
        global_res = undefined;
        print(tests[at].name + " " + tests[at](tests[at + 1]) + " " + fingerprint(global_res));
    }
}
