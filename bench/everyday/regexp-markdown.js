// Render Markdown to HTML with replacement callbacks, backreferences, lookahead and split.
const escapes = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = text => text.replace(/[&<>"]/g, c => escapes[c]);
const inline = text => escape(text)
    .replace(/`([^`]+)`/g, (_, code) => `<code>${code}</code>`)
    .replace(/(\*\*|__)(?=\S)(.+?)\1/g, "<strong>$2</strong>")
    .replace(/(\*|_)(?=\S)(.+?)\1/g, "<em>$2</em>")
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => `<a href="${url}">${label}</a>`);
function render(source) {
    return source.split(/\n{2,}/).map(block => {
        const heading = /^(#{1,6})\s+(.*)$/.exec(block);
        if (heading) return `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
        if (/^(?:[-*]\s+.*(?:\n|$))+$/.test(block))
            return `<ul>${block.split("\n").map(line => `<li>${inline(line.replace(/^[-*]\s+/, ""))}</li>`).join("")}</ul>`;
        if (/^>/.test(block)) return `<blockquote>${inline(block.replace(/^>\s?/gm, ""))}</blockquote>`;
        return `<p>${inline(block).replace(/ {2,}\n/g, "<br>\n")}</p>`;
    }).join("\n");
}
const document = i => `# Release ${i} & *notes*

This **version** fixes \`parse("<a>")\` and __keeps__ _old_ links to [the guide](https://example.test/guide?v=${i}).  
See ![logo](logo-${i}.png) for a < b comparisons and 5 * 3 * 2 products.

- first \`item ${i}\` with **bold** text
- second item, [link](#section-${i})
* third item

> quoted text about ${i}
> on two lines

## Details

Plain paragraph without any markup, only words that the patterns have to skip over before they give up on it.`;
let length = 0, hash = 0, html = "";
for (let i = 0; i < 600; i++) {
    html = render(document(i));
    length += html.length;
    for (let at = i % 7; at < html.length; at += 61) hash = Math.imul(hash, 31) + html.charCodeAt(at) | 0;
}
print(length + " " + hash);
print(html);
