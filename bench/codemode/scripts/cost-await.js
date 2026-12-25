async () => {
  let sum = 0;
  for (let i = 0; i < 30; i++) {
    const { value } = await ping({ n: i });
    sum += value;
  }
  return sum;
}
