const DELIVERY_DATE = "2026-03-14"; // tomorrow

const orders = (await tools.listDeliveries({ deliveryDate: DELIVERY_DATE })).filter(
  (order) => order.status === "confirmed"
);

const GAP = "[\\s().\\-\\u2010-\\u2015/]{0,3}";
const UK_PREFIX = `(?:(?:\\+|00)?\\s?44${GAP}0?${GAP}|0${GAP})`;
const MOBILE = new RegExp(`(?<!\\d)${UK_PREFIX}(7(?:${GAP}\\d){9})(?!\\d)`, "g");
const MOBILE_WITHOUT_ZERO = /(?<!\d)(7\d{3}[\s-]?\d{3}[\s-]?\d{3})(?!\d)/g;
const LANDLINE = new RegExp(`(?<!\\d)${UK_PREFIX}([123](?:${GAP}\\d){8,9})(?!\\d)`, "g");
const FOREIGN = /(?:\+|(?<!\d)00)(?!\s?44)\s?[1-9](?:[\s().-]{0,3}\d){7,13}(?!\d)/g;

const unique = (values) => [...new Set(values)];

function findNumbers(raw) {
  const text = (raw ?? "")
    // Invisible characters that come along when a number is copied from a phone's address book
    .replace(/[​-‏‪-‮⁠-⁩﻿]/g, "")
    // Letter O typed instead of zero
    .replace(/(?<![A-Za-z])[oO](?=7\d)|(?<=\d)[oO](?=\d)/g, "0");

  const digits = (pattern) => [...text.matchAll(pattern)].map((match) => `0${match[1].replace(/\D/g, "")}`);
  let mobiles = digits(MOBILE);
  if (mobiles.length === 0) mobiles = digits(MOBILE_WITHOUT_ZERO);
  return {
    mobiles: unique(mobiles).map((number) => `${number.slice(0, 5)} ${number.slice(5)}`),
    others: unique([...digits(LANDLINE), ...[...text.matchAll(FOREIGN)].map((match) => match[0].trim())]),
  };
}

const list = [];
const noNumber = [];
for (const order of orders) {
  const phoneField = order.phone?.trim() ?? "";
  const phone = findNumbers(phoneField);
  const remarks = findNumbers(order.remarks);
  const row = { orderNumber: order.orderNumber, name: order.customerName };
  const notes = [];

  if (phone.mobiles.length > 0) {
    row.mobile = phone.mobiles[0];
    if (phone.mobiles.length > 1) notes.push(`the phone field also has ${phone.mobiles.slice(1).join(", ")}`);
  } else if (phone.others.length > 0) {
    row.mobile = phone.others[0];
    notes.push("the number in the phone field is not a UK mobile number");
    if (remarks.mobiles.length > 0) notes.push(`mobile number in the remarks: ${remarks.mobiles.join(", ")}`);
  } else if (remarks.mobiles.length > 0 || remarks.others.length > 0) {
    if (phoneField) notes.push(`the phone field has no usable number: "${phoneField}"`);
    if (remarks.mobiles.length > 0) {
      row.mobile = remarks.mobiles[0];
      if (remarks.mobiles.length > 1) notes.push(`several mobile numbers in the remarks: "${order.remarks}"`);
    } else {
      row.mobile = remarks.others[0];
      notes.push(`only a number that is not a UK mobile number, in the remarks: "${order.remarks}"`);
    }
  } else {
    // Something typed that is no complete number is shown, so that a typing mistake can be told from no number at all.
    if (phoneField) row.phoneField = phoneField;
    if (/\d(?:\D{0,3}\d){5,}/.test(order.remarks ?? "")) row.remarks = order.remarks;
    noNumber.push({ order, row });
    continue;
  }

  if (notes.length > 0) row.note = notes.join("; ");
  list.push(row);
}

// Somebody with two orders may have left the number only on the other one.
const customerKey = (order) => `${order.customerName}|${order.postcode}`.toLowerCase().replace(/\s+/g, "");
const orderByNumber = new Map(orders.map((order) => [order.orderNumber, order]));
for (const { order, row } of noNumber) {
  const other = list.find((entry) => customerKey(orderByNumber.get(entry.orderNumber)) === customerKey(order));
  if (other) row.numberOnOtherOrder = { orderNumber: other.orderNumber, mobile: other.mobile };
}

return {
  deliveryDate: DELIVERY_DATE,
  cakeOrders: orders.length,
  list,
  noNumber: noNumber.map(({ row }) => row),
};
