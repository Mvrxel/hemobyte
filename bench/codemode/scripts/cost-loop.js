async () => {
  const ping = ({ n }) => ({ value: n * 3 });
  let sum = 0;
  for (let i = 0; i < 30; i++) {
    const { value } = ping({ n: i });
    sum += value;
  }
  return sum;
}
