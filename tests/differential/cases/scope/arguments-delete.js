function detach(x) {
    delete arguments[0];
    x = 2;
    print(arguments[0]);
    arguments[0] = 3;
    print(x, arguments[0]);
}
detach(1);
