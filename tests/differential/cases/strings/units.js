const s = String.fromCharCode(0x10041, 0xe9) + String.fromCodePoint(0x1f600, 0xd800);
print(String(), String(undefined), s.length, s.charCodeAt(0), s.charCodeAt(-1), s.charAt(99).length);
print(s.codePointAt(2), s.codePointAt(3), s.codePointAt(5), s.at(-1).charCodeAt(0), s.at(-6));
print(s.slice(-3, -1), s.substring(4, 2), s.substr(-3, 2), s.slice(4, 1).length);
print(s.indexOf("\ude00"), s.lastIndexOf("", NaN), s.includes("😀", 3), s.startsWith("é", 1), s.endsWith("😀", 4));
print(s.isWellFormed(), s.toWellFormed().charCodeAt(4), s.slice(0, 4).isWellFormed());
