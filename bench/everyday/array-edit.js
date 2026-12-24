// Arrays that change length: stacks, queues, splices, concatenation, reversal, fill and joins.
let hash = 0;
function add(value) {
    hash = Math.imul(hash, 31) + value | 0;
}
const stack = [], queue = [];
for (let i = 0; i < 100000; i++) {
    stack.push(i, i * 2);
    add(stack.pop());
    if (i % 3 === 0) add(stack.pop());
    queue.push(i);
    if (queue.length > 50) add(queue.shift());
}
const list = Array.from({ length: 200 }, (_, i) => i);
for (let i = 0; i < 20000; i++) {
    const [moved] = list.splice(i * 7 % list.length, 1);
    list.splice(i * 13 % list.length, 0, moved);
    if (i % 4 === 0) list.unshift(list.pop());
    if (i % 100 === 0) list.reverse();
    add(list[i % 200]);
}
for (let i = 0; i < 3000; i++) {
    const copy = list.slice(i % 50, 150).concat(i, [i + 1, i + 2], list.slice(0, 10));
    copy.fill(7, 3, 6);
    copy.copyWithin(20, 0, 10);
    copy.length -= 2;
    add(copy.length + copy.at(-1) + copy.lastIndexOf(7) + copy.indexOf(i));
    if (i % 100 === 0) add(copy.join("").length);
}
print(stack.length + " " + queue.length + " " + list.slice(0, 8).join() + " " + hash);
