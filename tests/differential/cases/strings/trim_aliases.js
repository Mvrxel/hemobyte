const p = String.prototype;
print(p.trimLeft === p.trimStart, p.trimRight === p.trimEnd, p.trimLeft !== p.trimRight);
print(p.trimLeft.name, p.trimRight.name, p.trimLeft.length, p.trimRight.length);
for (const name of ["trimStart", "trimLeft", "trimEnd", "trimRight"]) {
    const d = Object.getOwnPropertyDescriptor(p, name);
    print(name, d.writable, d.enumerable, d.configurable, d.value.call(" a ").charCodeAt(0));
}
