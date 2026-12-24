using resource = { [Symbol.dispose]() { print("dispose", this === resource); } };
export default resource;
print("body");
