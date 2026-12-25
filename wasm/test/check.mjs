// Nothing here may need Node.

export function same(actual, expected, what = '') {
    const [a, b] = [actual, expected].map(value => JSON.stringify(value) ?? 'undefined');
    if (a !== b) throw new Error(`${what} gave ${a} instead of ${b}`);
}

export async function fails(promise, expected, what = '') {
    let error;
    try {
        const value = await promise;
        error = `no error, but ${JSON.stringify(value)}`;
    } catch (thrown) {
        error = thrown;
    }
    check(error, expected, what);
}

function check(error, expected, what) {
    for (const [key, value] of Object.entries(expected)) {
        const found = error[key];
        if (key === 'cause') check(found, value, `${what} cause`);
        else if (value instanceof RegExp ? !value.test(found) : found !== value) throw new Error(`${what} failed with ${key} ${found} instead of ${value} (${error})`);
    }
}

export const sleep = (ms, value) => new Promise(resolve => setTimeout(resolve, ms, value));
