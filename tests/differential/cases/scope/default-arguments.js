function pair(a = 4, b = arguments[0]) {
    print(a, b, arguments.length);
}
pair();
pair(undefined);
pair(3);
