const main = [
    { id: 71, name: 'parser.nestedImports', status: 'passed' },
    { id: 86, name: 'cache.parallelReads', status: 'failed' },
    { id: 94, name: 'parser.emptyExport', status: 'passed' },
    { id: 23, name: 'cli.watchMode', status: 'passed' },
];
const builds = {
    main,
    'pr/42': [
        { ...main[2], status: 'failed' },
        main[1],
        main[3],
        { ...main[0], status: 'failed' },
    ],
    'pr/42/fix': [main[2], main[1], main[3], main[0]],
};

export function results({ ref }) {
    return builds[ref];
}

const comments = [];
export function preview({ pr, body }) {
    const id = comments.length + 1;
    comments.push({ id, pr, body });
    return comments.at(-1);
}
