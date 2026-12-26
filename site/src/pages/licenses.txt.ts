import { readFileSync, readdirSync } from 'node:fs';

export function GET() {
    const files = ['../LICENSE',
        ...readdirSync('../docs').filter(f => f.endsWith('-license.txt')).map(f => `../docs/${f}`),
        ...readdirSync('public/assets').filter(f => f.endsWith('.txt')).map(f => `public/assets/${f}`),
    ];
    return new Response(files.map(file => `==> ${file} <==\n\n${readFileSync(file, 'utf8')}`).join('\n\n'));
}
