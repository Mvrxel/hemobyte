let read = [];
for (let i = 0; i < 3; ++i) {
    read[i] = () => i;
}
print(read[0](), read[1](), read[2]());
