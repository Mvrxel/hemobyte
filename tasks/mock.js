"use strict";

// Serialize at the call boundary, before a tool or caller can mutate an argument.
function emit(event) {
    console.log(JSON.stringify(event));
}

function tool(name, action) {
    return (...args) => {
        emit(["call", name, args]);
        return action(...args);
    };
}

const store = {};
function write(key, value) {
    store[key] = value;
    emit(["write", key, store[key]]);
}

function complete(answer) {
    if (answer instanceof Promise) answer.then(complete);
    else emit(["done", answer]);
}
