// Programs in which types look like expressions. test_prompt.py knows what Node prints for the JavaScript that TypeScript 5.9 makes of it.
let a = 1, b = 2, c = 3, d = 4, n: number = 2;
const id = <T,>(x: T): T => x, obj: any = { a: 1, f<T>(x: T): T { return x }, get<T>(k: T) { return k }, set<T>(k: T) { return k }, async<T>(k: T) { return k } };
const yes = true, no = false as boolean;
const out: unknown[] = [];

// Conditionals with arrow functions and parentheses.
out.push((yes ? (a) : (b)), (no ? (a): number => a : (b): number => b * 10)(5), (yes ? (a: number) => a + 1 : null)!(1), yes ? (a, b) : c);
out.push((yes ? (a) : (x: number) => x), yes ? no ? (a) : (b) : (c), (yes ? (x: number): number => x ? (1) : (2) : null)!(0));
out.push([yes ? (a) : (b)].length, { k: yes ? (a) : (b), l: (z: number): number => z }.l(4), yes ? { a: (b) }.a : (c));
const pick = (x: number) => x > 1 ? (y: number): string => `big ${y}` : (y: number): string => `small ${y}`;
out.push(pick(1)(2), pick(2)(3), ((x?: number) => x === undefined)(), ((x?) => x)(7), ((...x: number[]): number => x.length)(1, 2, 3));
switch (a) { case (1): out.push('case'); break; case (b): (c): number => d; default: out.push('never') }

// `<` that compares and `<` that opens type arguments.
out.push(a < b, a < b || c > (d), a < b && c > (d), id(a < b), [a < b, c > d].join(), a << b, id<number>(5), id<Array<number>>([1])[0], obj.f<string>('f'), obj?.f<string>('g'), obj.f?.<number>(3));
out.push(new Map<string, Array<number>>([['k', [1]]]).get('k')![0], new Set<number>().size, new Array<number>(3).length, (id<number>)(6));
out.push(n as number < 3, (n as number) < 3, n as number > 1 ? 'gt' : 'le', n! < 3, n!>1, (n satisfies number) + 1, -n!, !n!, typeof n!, n!==2, n! != 2, n! == 2);
const less = a<b, more = a>b, chain = a < b as boolean, f = id<string>, both = (a < c, b > d);
out.push(less, more, chain, f('s'), both);

// Heads of loops.
for (let i = 0 as number; i < (n as number); i++) out.push(i);
for (let i: number = 0, len = [1, 2].length as number; i < len; i += 1 as const) out.push(`l${i}`);
for (const x of [1, 2] as number[]) out.push(x);
for (const x of [3] satisfies number[]) out.push(x);
for (const k in { q: 1 } as Record<string, number>) out.push(k);
for (const [k, v] of Object.entries({ z: 26 }) as [string, number][]) out.push(k, v);
for (const g of [<T,>(l: T[]): T[] => l]) out.push(g<number>([9]).length);
let as = 1, satisfies = 2, type = 3, of = 4, is = 5, declare = 6, abstract = 7, namespace = 8, readonly = 9, keyof = 10, infer = 11, asserts = 12;
for (as of [13] as number[]) out.push(as as number);
for (var i2 = 0 as any as number; i2 as number < 1; i2++) out.push('i2');

// Words of TypeScript as names.
out.push(as as any as number, satisfies satisfies number, type + of + is, declare, abstract, namespace, readonly, keyof, infer, asserts, obj.get<number>(1), obj.set<number>(2), obj.async<number>(3));
type
= 4
declare
abstract
out.push(type)

// Statements without semicolons.
type A = number
;[1, 2].forEach((x): void => { out.push(x) })
interface B { a: 1 }
(function (): void { out.push('called') })()
let q = a as any
(function () { })
const r = b!
const s = `t${a as number}${(b satisfies number)}`
let u = { m: 1 as number, ['n' + 1]: 2 as const, o(this: any, p?: number, ...rest: number[]): number { return this.m + (p ?? 0) + rest.length }, get p(): number { return 5 }, async *g<T>(x: T): AsyncGenerator<T> { yield x } }
out.push(q === a, r, s, u.o(), u.o(1, 2, 3), u.p, (u as { ['n1']: number }).n1)
let v: number, w!: string, x1 = <const T extends string>(x: T) => x
v = 3 as number; (v as number) = 4; (v!)++; [v as number, (w as any)] = [v + 1, 'w']; ({ v: v as number } = { v: v! * 2 })
out.push(v, w, x1('x'))
const opt = ((o?: { p?: { q?: number }[] }) => o?.p?.[0]?.q)({ p: [{ q: 8 }] }), nn = obj!.a!, el = [[1]]![0]![0]!
out.push(opt, nn, el)
const later = async <T,>(x: T): Promise<T> => x, later2 = async (x?: number, ...r: number[]): Promise<number> => (x ?? 0) + r.length, later3 = async(1 as number, 2)
function async(this: unknown, x: number, y?: number): number { return x + (y ?? 0) }
out.push(await later<number>(1), await later2(1, 2), later3, (await later(2))!)
const y1 = async < b > (c)
out.push(y1)
let re = (a as number) / 2 / 1, re2 = a! / 2 / 1, re3 = (<T,>(x: T) => /x/g)(1).flags
out.push(re, re2, re3)
const t1 = yes ? async (x: number): Promise<number> => x : async (x: number): Promise<string> => 's', t2 = yes ? function (x: number): number { return x } : (x: number) => x
out.push(await t1(3), t2(4))
const nested = (x: number): ((y: number) => number) => (y: number): number => x + y, ret = (): { a: number } => ({ a: 1 }), gen = (): Array<() => void> => []
out.push(nested(1)(2), ret().a, gen().length)
console.log(JSON.stringify(out))
