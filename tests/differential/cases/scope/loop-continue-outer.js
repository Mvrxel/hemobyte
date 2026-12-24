// QuickJS 6daaa0f: 3:0 3:0 3:0. ForBodyEvaluation requires 0:0 1:0 2:0.
let read = [];
outer: for (let i = 0; i < 3; ++i) {
    for (let j = 0; j < 2; ++j) {
        if (j === 1) continue outer;
        read[i] = () => i + ":" + j;
    }
}
print(read[0](), read[1](), read[2]());
