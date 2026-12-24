let x = "outer";
{
    print(typeof missing);
    try {
        print(typeof x);
    } catch (e) {
        print(e.name);
    }
    let x;
    print(typeof x);
}
print(x);
