let read = [];
function descend(n) {
    let value = n * 2;
    read[n] = () => value;
    if (n > 0) descend(n - 1);
    value += 1;
}
descend(2);
print(read[0](), read[1](), read[2]());
