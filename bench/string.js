// Appending, number formatting, searching, slicing and character reads.
function run(n) {
    var text = "", a = 1, b = 0, at = 0, found = 0, i;
    for (i = 0; i < n; i++)
        text += "item " + i + ";";
    while ((at = text.indexOf("7;", at)) >= 0) {
        if (text.slice(at - 1, at) === "7")
            found++;
        at++;
    }
    for (i = 0; i < text.length; i++) {
        a = (a + text.charCodeAt(i)) % 65521;
        b = (b + a) % 65521;
    }
    return text.length + " " + found + " " + a + " " + b;
}
print(run(100000));
