function Box(result) {
    this.value = 4;
    return result;
}
let other = { value: 9 };
print(new Box(7).value, new Box(null).value, new Box(other) === other);
