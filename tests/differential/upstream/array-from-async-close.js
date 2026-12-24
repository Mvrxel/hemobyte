// A generator's finally runs only once even for duplicate return calls. Use a
// custom sync iterator so a second externally observable close cannot hide.
let closes = 0;
const iter = {
  [Symbol.iterator]() { return this; },
  next() { return { value: Promise.reject("yield") }; },
  return() { closes++; return { done: true }; }
};
Array.fromAsync(iter).catch(e => print(e, closes));
