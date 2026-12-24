let x = 1;
{
    try {
        x = 2;
    } catch (e) {
        print(e.name);
    }
    let x = 3;
    print(x);
}
print(x);
