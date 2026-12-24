function expose(x) {
    return { args: arguments, next: () => ++x };
}
let pair = expose(5);
pair.args[0] = 8;
print(pair.next(), pair.args[0]);
