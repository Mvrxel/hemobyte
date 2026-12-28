import { readFileSync } from 'node:fs';
import type { APIContext } from 'astro';

export function getStaticPaths() {
    return [
        { params: { guide: 'skill' }, props: { name: 'using-hemobyte' } },
        { params: { guide: 'code-mode' }, props: { name: 'adding-code-mode' } },
        { params: { guide: 'checkpoints' }, props: { name: 'resuming-hemobyte' } },
        { params: { guide: 'migrate' }, props: { name: 'migrating-hemobyte' } },
    ];
}

export function GET({ props }: APIContext) {
    return new Response(readFileSync(`../.agents/skills/${props.name}/SKILL.md`), {
        headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
}
