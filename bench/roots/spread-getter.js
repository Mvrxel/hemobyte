// The original spread case: a getter throws while `...` copies.
let n = 0;
for (let i = 0; i < 300000; i++) {
    try { ({ ...{ get x() { throw 1 }, pad: [1,2,3,4,5,6,7,8] } }) }
    catch (e) {
        if (e !== 1) throw e;
        n++;
    }
}
print(n);
