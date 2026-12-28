import { readFileSync } from 'node:fs';
import { scripts } from '../measurements.js';

export function GET() {
    return Response.json(Object.fromEntries(scripts.map(({ id }) => {
        const dir = `../bench/agents/tasks/${id}`;
        const { request } = JSON.parse(readFileSync(`${dir}/task.json`, 'utf8'));
        return [id, { request, code: readFileSync(`${dir}/script.js`, 'utf8') }];
    })));
}
