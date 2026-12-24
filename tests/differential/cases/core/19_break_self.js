let log = "";
outer: for (let i = 0; i < 3; i++) {
    try {
        a: b: break a;
        log += i;
        if (i === 1) c: break outer;
        d: break d;
        log += ".";
    } finally { log += "!"; }
}
print(log);
