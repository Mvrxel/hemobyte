// Convert and clean identifiers and sentences: case, trimming, splitting, replacing and comparing.
const words = "parse HTTP response body Into typed records and Reject every malformed header line early".split(" ");
const camel = text => text.split("_").map((part, i) => i ? part[0].toUpperCase() + part.slice(1).toLowerCase() : part.toLowerCase()).join("");
const snake = text => {
    let out = "";
    for (const c of text) out += c >= "A" && c <= "Z" ? "_" + c.toLowerCase() : c;
    return out;
};
const title = text => text.toLowerCase().split(" ").map(word => word.charAt(0).toUpperCase() + word.substring(1)).join(" ");
const slug = text => text.trim().toLowerCase().replaceAll(" ", "-").replaceAll("--", "-");
const reverse = text => [...text].reverse().join("");
let same = 0, length = 0, last = "";
for (let i = 0; i < 9000; i++) {
    const a = words[i % words.length], b = words[i * 5 % words.length], c = words[i * 11 % words.length];
    const name = `${a}_${b}_${c}_${i % 100}`, sentence = `  ${a} ${b}  ${c} ${i} `;
    const camelled = camel(name);
    if (snake(camelled) === name.toLowerCase()) same++;
    if (sentence.includes("body") && !sentence.trimStart().startsWith("body")) same += 1000;
    if (a < b || sentence.endsWith("7 ")) same += 3;
    last = title(sentence.trim()) + slug(sentence) + reverse(camelled);
    length += last.length + sentence.lastIndexOf(a);
}
print(same + " " + length + " " + last);
