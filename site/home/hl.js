// Highlighting for the page's editors and samples. One tokenizer, with a keyword list per language.
const WORDS = {
    js: 'async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new null of return static switch this throw true false try typeof undefined var void while yield',
    py: 'and as async await def del elif else except False for from if import in is lambda None not or pass raise return True try while with',
    c: 'bool break const char else false for if int return sizeof static struct true uint8_t uint64_t void while',
    blood: 'else enum fails fn for if in layer let match mut provide pub struct try use while',
    sh: 'export',
};
const paintCode = (src, lang) => {
    const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]),
        kw = new Set(WORDS[lang].split(' ')),
        hash = lang === 'py' || lang === 'sh';
    const re = new RegExp(
        `(${hash ? '#[^\\n]*' : '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)'})|("(?:\\\\.|[^"\\\\\\n])*"?|'(?:\\\\.|[^'\\\\\\n])*'?${lang === 'js' ? '|`(?:\\\\.|[^`\\\\])*`?' : ''})|(\\b\\d[\\w.]*)|([A-Za-z_$][\\w$]*)(?=(\\s*\\()?)`,
        'g'
    );
    let out = '',
        at = 0;
    for (const m of src.matchAll(re)) {
        out += esc(src.slice(at, m.index));
        at = m.index + m[0].length;
        const k = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : kw.has(m[4]) ? 'k' : m[5] ? 'f' : '';
        out +=
            k === 's' && m[0][0] === '`'
                ? esc(m[0])
                      .replace(/\$\{[^}]*\}/g, (x) => `<i class="n">${x}</i>`)
                      .replace(/^/, '<i class="s">') + '</i>'
                : k
                  ? `<i class="${k}">${esc(m[0])}</i>`
                  : esc(m[0]);
    }
    return out + esc(src.slice(at));
};
export { paintCode };
// A textarea with its own text hidden over a coloured copy of it.
document.querySelectorAll('textarea:not([readonly])').forEach((t) => {
    const box = document.createElement('div'),
        pre = document.createElement('pre');
    box.className = 'ed';
    pre.setAttribute('aria-hidden', 'true');
    t.replaceWith(box);
    box.append(pre, t);
    const own = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value'),
        draw = () => {
            pre.innerHTML = paintCode(own.get.call(t), 'js') + '\n';
            sync();
        },
        sync = () => {
            pre.style.transform = `translate(${-t.scrollLeft}px,${-t.scrollTop}px)`;
        };
    Object.defineProperty(t, 'value', {
        get() {
            return own.get.call(t);
        },
        set(v) {
            own.set.call(t, v);
            draw();
        },
    });
    t.addEventListener('input', draw);
    t.addEventListener('scroll', sync);
});
