// Loads between Octane's base.js and one of its programs, because crypto.js draws random numbers
// while it loads.
BenchmarkSuite.ResetRNG();

function add(a, b) {
    return a + b;
}

// Runs the loaded suite for fixed counts instead of a fixed time, so every engine does
// the same work. Each program throws on a wrong result. The fingerprint, taken before teardown,
// adds computed values to the output.
function runSuite(iterations, fingerprint) {
    var suite = BenchmarkSuite.suites[0], line = suite.name;
    for (var i = 0; i < suite.benchmarks.length; i++) {
        var benchmark = suite.benchmarks[i];
        benchmark.Setup();
        for (var j = 0; j < iterations[i]; j++)
            benchmark.run();
        line += " " + benchmark.name + "*" + iterations[i] + "=" + fingerprint();
        benchmark.TearDown();
    }
    print(line);
}
