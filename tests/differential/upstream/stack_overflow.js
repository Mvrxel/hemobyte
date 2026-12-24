// InternalError in qjs, RangeError in quickjs-ng.
function recurse() { recurse(); }
recurse();
