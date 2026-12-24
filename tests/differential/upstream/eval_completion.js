// A catch block without a value completes the try statement with undefined, whatever the try block got to.
print(eval("1; try { 2; throw 0; } catch { }"));
print(eval("1; try { 2; throw 0; } catch { 3; }"));
