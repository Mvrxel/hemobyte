import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

// One reading order and URL map for Starlight and repository Markdown.
const sections = {
    'Start here': [
        ['index', 'Overview', 'docs/README.md'], ['quickstart', 'Quick start'], ['approvals', 'Approve a write'],
        ['harness', 'Code mode'],
    ],
    'Embed the engine': [
        ['typescript', 'TypeScript'], ['vm', 'Vm'], ['workers', 'Workers'], ['python', 'Python'],
        ['c', 'C', 'examples/c_host/README.md'], ['c-reference', 'C reference'],
        ['blood', 'Blood', 'examples/embed/README.md'],
        ['async', 'Async tools', 'examples/async_host/README.md'],
        ['supervised', 'Process isolation', 'examples/supervised/README.md'],
    ],
    'Agent workflows': [
        ['checkpoint', 'Checkpoints'], ['agents', 'Agent tasks'], ['first-try', 'First-try results'],
    ],
    'Engine & testing': [
        ['engine', 'How it works'], ['conformance', 'Conformance'], ['benchmark', 'Benchmarks'], ['native-tier', 'Native tier'],
        ['release', 'Release builds'], ['profiling', 'Profiling'], ['speed', 'Speed experiments'],
        ['differential', 'Differential tests'], ['references', 'Reference engines'], ['oracles', 'Comparing results'],
    ],
    'Internationalization': [
        ['intl-subset', 'Smaller builds'], ['intl-number', 'Number formatting'], ['intl-collator', 'Collation'],
    ],
    'Project': [
        ['changelog', 'Release notes', 'CHANGELOG.md'], ['migrate', 'Migrate from 0.2.0'], ['contributing', 'Contributing', 'CONTRIBUTING.md'],
    ],
};

export const sidebar = Object.entries(sections).map(([label, pages]) => ({
    label, items: pages.map(([name, label]) => ({ label, slug: name === 'index' ? 'docs' : `docs/${name}` })),
}));

const sources = new Map(Object.values(sections).flat().map(([name, , file = `docs/${name}.md`]) => [file, name]));
const out = '.astro/guides/docs';
mkdirSync(out, { recursive: true });
for (const [file, name] of sources) {
    const [heading, ...lines] = readFileSync('../' + file, 'utf8').split('\n');
    writeFileSync(`${out}/${name}.md`, `---\ntitle: ${JSON.stringify(heading.slice(2))}\n---\n${lines.join('\n')}`);
}

// Rewrite Markdown links only. JS examples can contain the same punctuation.
export function guideLinks() {
    return (tree, file) => {
        const source = [...sources].find(([, name]) => name === basename(file.path, '.md'))?.[0];
        if (!source) return;
        function visit(node) {
            node.children?.forEach(visit);
            if (node.type === 'code' && node.lang === 'blood') node.lang = 'text';
            if (node.type !== 'link' || /^(?:https?:|#|\/)/.test(node.url)) return;
            const [path, hash = ''] = node.url.split(/(?=#)/);
            const target = join(dirname(source), path);
            const page = sources.get(target);
            if (page) node.url = `/docs/${page === 'index' ? '' : page + '/'}${hash}`;
            else {
                const type = statSync('../' + target).isDirectory() ? 'tree' : 'blob';
                node.url = `https://github.com/Mvrxel/hemobyte/${type}/main/${target}${hash}`;
            }
        }
        visit(tree);
    };
}
