function update(x, x) {
    arguments[0] = 7;
    print(x);
    x = 8;
    print(arguments[0], arguments[1]);
}
update(1, 2);
update(1);
