for (let i = 0, initial = () => i; i < 2; ++i) {
    i += 1;
    print(initial(), i);
}
