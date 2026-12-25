// A paused run as bytes: the pages of its instance's memory that differ from a fresh instance, and what sandbox.js knows
// about the run. All numbers are little-endian.
//
//    0   4  "HBSS"
//    4   4  VERSION
//    8  32  the build of the module, see buildOf
//   40   8  size of the memory in bytes
//   48   4  number of pages
//   52   4  length of the state in bytes
//   56      gzip of these 56 bytes again, the numbers of the pages with 4 bytes each, the pages, and the state as JSON

const MAGIC = 0x53534248, VERSION = 2, HEADER = 56, PAGE = 4096, WORDS = PAGE / 4;

/** Why a save cannot be resumed: `other_build`, `damaged` or `too_large`. */
export class SaveError extends Error {
    name = 'SaveError';
    constructor(code, message) {
        super(message);
        this.code = code;
    }
}

/** `fresh` is an instance in which nothing ran. Copies the memory before it waits for anything. */
export async function pack(build, engine, fresh, state, most) {
    // The stack lies below everything else. Nothing reads it again between two calls, so it stays out of the save.
    const memory = engine.exports.memory.buffer, now = new Uint32Array(memory), old = new Uint32Array(fresh.exports.memory.buffer);
    const pages = [];
    for (let at = engine.exports.__stack_pointer.value / 4; at < now.length; at += WORDS) {
        let i = at;
        const end = at + WORDS;
        if (at < old.length) while (i < end && now[i] === old[i]) i++;
        else while (i < end && now[i] === 0) i++;
        if (i < end) pages.push(at / WORDS);
    }
    const text = new TextEncoder().encode(JSON.stringify(state)), size = plainSize(pages.length, text.length);
    if (size > most) throw new SaveError('too_large', `the run takes ${size} bytes to save, more than saveBytes`);
    const header = new Uint8Array(HEADER), view = new DataView(header.buffer);
    view.setUint32(0, MAGIC, true);
    view.setUint32(4, VERSION, true);
    header.set(build, 8);
    view.setBigUint64(40, BigInt(memory.byteLength), true);
    view.setUint32(48, pages.length, true);
    view.setUint32(52, text.length, true);
    const plain = new Uint8Array(size), content = HEADER + 4 * pages.length, numbers = new DataView(plain.buffer, HEADER);
    plain.set(header);
    pages.forEach((page, i) => {
        numbers.setUint32(4 * i, page, true);
        plain.set(new Uint8Array(memory, page * PAGE, PAGE), content + PAGE * i);
    });
    plain.set(text, content + PAGE * pages.length);
    return new Uint8Array(await new Blob([header, await new Response(through(plain, new CompressionStream('gzip'))).arrayBuffer()]).arrayBuffer());
}

/** Checks everything before it returns anything. */
export async function unpack(build, save, most) {
    const damaged = () => new SaveError('damaged', 'the save is damaged');
    if (!(save instanceof Uint8Array)) throw new TypeError('a save is a Uint8Array');
    const view = new DataView(save.buffer, save.byteOffset, save.byteLength);
    if (save.length < HEADER || view.getUint32(0, true) !== MAGIC) throw damaged();
    if (view.getUint32(4, true) !== VERSION || build.some((byte, i) => byte !== save[8 + i])) throw new SaveError('other_build', 'the save is from another build of hemobyte');
    const memory = Number(view.getBigUint64(40, true)), count = view.getUint32(48, true), size = plainSize(count, view.getUint32(52, true));
    if (memory % 65536 || memory > 2 ** 32 || count > memory / PAGE) throw damaged();
    if (size > most) throw new SaveError('too_large', `the save takes ${size} bytes, more than saveBytes`);

    const plain = new Uint8Array(size);
    let filled = 0;
    try {
        for await (const part of through(save.subarray(HEADER), new DecompressionStream('gzip'))) {
            plain.set(part, filled);            // Throws when there is more than the header says.
            filled += part.length;
        }
    } catch {
        throw damaged();
    }
    if (plain.subarray(0, HEADER).some((byte, i) => byte !== save[i])) throw damaged();
    const numbers = new DataView(plain.buffer, HEADER), content = HEADER + 4 * count;
    const pages = Array.from({ length: count }, (_, i) => [numbers.getUint32(4 * i, true) * PAGE, plain.subarray(content + PAGE * i, content + PAGE * (i + 1))]);
    if (pages.some(([at]) => at >= memory)) throw damaged();
    return { memory, pages, state: JSON.parse(new TextDecoder().decode(plain.subarray(content + PAGE * count))) };
}

const plainSize = (pages, state) => HEADER + (4 + PAGE) * pages + state;
const through = (bytes, transform) => new Blob([bytes]).stream().pipeThrough(transform);

/** The name that tools/wasm_split.py gives to the two modules of one build, in 32 bytes. */
export function buildOf(module) {
    const named = WebAssembly.Module.exports(module).find(({ name }) => name.startsWith('late '));
    if (!named) throw new TypeError('runs of this module cannot be saved, because it does not name its build');
    const build = new Uint8Array(32);
    new TextEncoder().encodeInto(named.name, build);
    return build;
}
