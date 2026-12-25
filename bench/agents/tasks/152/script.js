const { savedReplies } = await tools.listSavedReplies({});

// Staff typed the number by hand, so accept any punctuation or spaces: (612) 555-0182, 612.555.0182, 6125550182, 555-0182.
const findNumbers = (text) =>
  [...(text ?? "").matchAll(/(\d{3})?[^\da-z]{0,3}555[^\da-z]{0,3}0182(?!\d)/gi)].map((match) => ({
    areaCode: match[1] ?? null,
    typedAs: match[0].trim(),
  }));

const withOldNumber = [];
const onlyWithoutAreaCode = [];
const onlyOtherAreaCode = [];

for (const reply of savedReplies) {
  const numbers = [...findNumbers(reply.subject), ...findNumbers(reply.body)];
  if (numbers.length === 0) continue;
  const entry = { name: reply.name, folder: reply.folder, typedAs: [...new Set(numbers.map((n) => n.typedAs))] };
  if (numbers.some((n) => n.areaCode === "612")) withOldNumber.push(entry);
  else if (numbers.some((n) => n.areaCode === null)) onlyWithoutAreaCode.push(entry);
  else onlyOtherAreaCode.push(entry);
}

return {
  repliesChecked: savedReplies.length,
  withOldNumber,
  oldNumberWithoutAreaCode: onlyWithoutAreaCode,
  sameDigitsButOtherAreaCode: onlyOtherAreaCode,
};
