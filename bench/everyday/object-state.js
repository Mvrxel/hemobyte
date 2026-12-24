// A reducer that never mutates: every action copies the objects and arrays on its path with spread.
const initial = { user: { name: "Lee", prefs: { theme: "dark", size: 12 } }, items: {}, order: [], undo: 0, status: "idle" };
function reduce(state, action) {
    switch (action.type) {
    case "add":
        return { ...state, items: { ...state.items, [action.id]: { id: action.id, text: action.text, done: false, tags: [] } }, order: [...state.order, action.id] };
    case "toggle":
        return { ...state, items: { ...state.items, [action.id]: { ...state.items[action.id], done: !state.items[action.id].done } } };
    case "tag": {
        const item = state.items[action.id];
        return { ...state, items: { ...state.items, [action.id]: { ...item, tags: [...item.tags, action.tag].slice(-3) } } };
    }
    case "remove": {
        const { [action.id]: gone, ...items } = state.items;
        return { ...state, items, order: state.order.filter(id => id !== action.id), undo: state.undo + (gone.done ? 1 : 0) };
    }
    case "theme":
        return { ...state, user: { ...state.user, prefs: { ...state.user.prefs, theme: action.theme } } };
    default:
        return state;
    }
}
let state = initial, changes = 0;
function dispatch(action) {
    const next = reduce(state, action);
    if (next !== state) changes++;
    state = next;
}
for (let i = 0; i < 2600; i++) {
    dispatch({ type: "add", id: "n" + i, text: "note " + i });
    dispatch({ type: "toggle", id: "n" + (i - i % 3) });
    dispatch({ type: "tag", id: "n" + i, tag: "t" + i % 7 });
    dispatch({ type: "theme", theme: i % 2 ? "dark" : "light" });
    dispatch({ type: "none" });
    if (state.order.length > 40) dispatch({ type: "remove", id: state.order[i % 20] });
}
print(changes + " " + state.undo + " " + state.order.length + " " + initial.order.length);
print(JSON.stringify(state).slice(0, 400));
