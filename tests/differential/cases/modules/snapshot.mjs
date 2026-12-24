export let count = 4;
export default count;
export {count as live, count as "2", count as "10"};
export function advance() { count += 2; }
advance();
