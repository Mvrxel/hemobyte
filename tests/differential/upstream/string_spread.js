// quickjs-ng drops the characters of a string spread into an object.
print(JSON.stringify({ ..."ab" }), JSON.stringify(Object.assign({}, "ab")));
