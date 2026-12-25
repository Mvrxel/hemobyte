const MAX_ATTEMPTS = 8;

const errorCode = (error) => (error.message.match(/^\s*(?:Error:\s*)?(\d{3})\b/) || [])[1] ?? null;

// Only a 503 is safe to repeat: no label was bought then.
async function buyLabel(input) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.createLabel(input);
    } catch (error) {
      if (errorCode(error) !== "503" || attempt >= MAX_ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
}

// Read every page before changing anything, because shipping orders changes this list.
const orders = [];
let page = 1;
while (page) {
  const result = await tools.listOrders({ payment: "paid", fulfilment: "packed", page });
  orders.push(...result.orders);
  page = result.nextPage;
}

const shipped = [];
const addressRefused = [];
const labelButNotShipped = [];
const noLabel = [];

for (const order of orders) {
  const weightGrams = order.parcelWeightGrams;
  const about = { orderId: order.id, name: order.shippingAddress.name, weightGrams };

  if (!weightGrams) {
    noLabel.push({ ...about, reason: "No parcel weight is stored for this order." });
    continue;
  }
  if (weightGrams > 5000) {
    noLabel.push({ ...about, reason: "Heavier than 5 kg, the maximum for size M. It would need size L." });
    continue;
  }

  const size = weightGrams <= 2000 ? "S" : "M";
  let label;
  try {
    label = await buyLabel({ orderId: order.id, size, weightGrams, address: order.shippingAddress });
  } catch (error) {
    if (errorCode(error) === "422") {
      addressRefused.push({ ...about, address: order.shippingAddress, email: order.email, reason: error.message });
    } else {
      noLabel.push({ ...about, size, reason: error.message });
    }
    continue;
  }

  const bought = {
    ...about,
    size,
    labelId: label.labelId,
    trackingNumber: label.trackingNumber,
    priceCents: label.priceCents,
    pdfUrl: label.pdfUrl,
  };
  try {
    await tools.markShipped({ orderId: order.id, carrier: "PaketNord", trackingNumber: label.trackingNumber });
    shipped.push(bought);
  } catch (error) {
    labelButNotShipped.push({ ...bought, reason: error.message });
  }
}

return {
  paidAndPacked: orders.length,
  shippedCount: shipped.length,
  shipped,
  addressRefused,
  // The label is paid for, but the order is not marked as shipped. Do not buy a second one.
  labelButNotShipped,
  noLabel,
  labelCostCents: [...shipped, ...labelButNotShipped].reduce((sum, label) => sum + label.priceCents, 0),
};
