// Growth, indexed reads and indexed writes: a sieve of Eratosthenes.
function run(n) {
    var composite = [], count = 0, i, j;
    for (i = 0; i < n; i++)
        composite[i] = false;
    for (i = 2; i < n; i++) {
        if (composite[i])
            continue;
        count++;
        for (j = i * i; j < n; j += i)
            composite[j] = true;
    }
    return count;
}
print(run(1000000));
