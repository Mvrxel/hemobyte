// A setter that defines the property on its receiver must run for every object. Needs: Object.defineProperty, accessors.
const base = { set x(v) { Object.defineProperty(this, "x", { value: v * 2, writable: true, enumerable: true, configurable: true }); } };
function store(o, v) { o.x = v; return o.x; }
print("setter that adds the property", store(Object.create(base), 1), store(Object.create(base), 2), store(Object.create(base), 3));
