function inspect(a, b) {
    var local = 42;
    print(arguments.length, a, b, arguments[2], local);
}
inspect(1, 2, 3);
inspect(4);
inspect(5, undefined);
