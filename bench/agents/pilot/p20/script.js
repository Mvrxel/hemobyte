const { products } = await tools.searchProducts({ query: "linden desk lamp" });

// The search also finds accessories and bundles that have the lamp in their title. Those are not refunded, only reported.
const isLamp = (product) => {
  const title = product.title.replace(/\bwith\b.*/i, "");
  return (
    /\blinden\b/i.test(title) &&
    /\bdesk\s+lamps?\b/i.test(title) &&
    !/\b(?:for|replacement|spare|parts?|(?:lamp)?shades?|bulbs?|cables?|cords?|adapters?|switch(?:es)?|covers?|kit|set|bundle)\b|[+&]/i.test(title) &&
    !/\blamps?\s+(?:base|stand|clamp|mount|bracket|holder|arm)\b/i.test(title)
  );
};
const lamps = products.filter(isLamp);
const similarProducts = products.filter((product) => !isLamp(product));
if (lamps.length === 0) {
  return {
    problem: "No product found that is clearly the Linden desk lamp. Nothing was refunded or sent.",
    similarProducts: similarProducts.map((product) => product.title),
  };
}
const lampIds = new Set(lamps.map((product) => product.id));

// Keyed by id: an order that comes in while we read moves others onto the next page, and nobody may be refunded twice.
const orders = new Map();
let page = 1;
while (page !== null) {
  const result = await tools.listOrders({ placedFrom: "2026-10-01", page });
  for (const order of result.orders) orders.set(order.id, order);
  page = result.nextPage;
}
// Cancelled orders were never sent and are fully refunded.
const validOrders = [...orders.values()].filter((order) => order.status !== "cancelled");

// One entry per person, who may have several orders.
const customers = new Map();
const alreadyRefundedOrders = [];
for (const order of validOrders) {
  const lampLines = order.lineItems.filter((line) => lampIds.has(line.productId));
  if (lampLines.length === 0) continue;
  const lines = lampLines
    .map((line) => ({ lineItemId: line.id, quantity: line.quantity - line.refundedQuantity }))
    .filter((line) => line.quantity > 0);
  if (lines.length === 0) {
    alreadyRefundedOrders.push(order.number);
    continue;
  }
  const key = order.customer.email.trim().toLowerCase();
  if (!customers.has(key)) {
    customers.set(key, { name: order.customer.name, email: order.customer.email.trim(), orders: [] });
  }
  customers.get(key).orders.push({ id: order.id, number: order.number, status: order.status, lines });
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Only the 503 error is safe to repeat: nothing was refunded then.
const refund = async (order) => {
  const maxAttempts = 6;
  for (let attempt = 1; ; attempt++) {
    try {
      return await tools.createRefund({
        orderId: order.id,
        lines: order.lines,
        reason: "Linden desk lamp: switch can overheat (supplier warning)",
      });
    } catch (error) {
      if (attempt === maxAttempts || !error.message.startsWith("503")) throw error;
      await wait(500 * 2 ** (attempt - 1));
    }
  }
};

const emailBody = (customer) => {
  const pieces = customer.orders.flatMap((order) => order.lines).reduce((sum, line) => sum + line.quantity, 0);
  const lamp = pieces > 1 ? "lamps" : "lamp";
  const it = pieces > 1 ? "them" : "it";
  const numbers = customer.orders.map((order) => order.number).join(", ");
  return `Hello ${customer.name},

Our supplier has told us that the switch in the Linden desk ${lamp} you ordered from us (${numbers}) can overheat. Please stop using the ${lamp} and unplug ${it}. If your order has not arrived yet, please do not use the ${lamp} when it does.

You do not need to send ${it} back. Your refund for the ${lamp} is on its way to the payment method you used for the order.

We are sorry for the trouble.`;
};

let refundedCents = 0;
const refundedPeople = [];
const refundFailed = [];
const emailNotSent = [];

const handleCustomer = async (customer) => {
  let refundedOrders = 0;
  for (const order of customer.orders) {
    try {
      const result = await refund(order);
      refundedCents += Math.round(result.amount * 100);
      refundedOrders += 1;
    } catch (error) {
      refundFailed.push({ name: customer.name, email: customer.email, order: order.number, error: error.message });
    }
  }
  if (refundedOrders > 0) refundedPeople.push(customer.name);

  // The email promises the refund, so it only goes out once all of it has been made.
  if (refundedOrders < customer.orders.length) {
    emailNotSent.push({ name: customer.name, email: customer.email, reason: "refund failed" });
    return;
  }
  try {
    await tools.sendEmail({
      to: customer.email,
      subject: "Please stop using your Linden desk lamp",
      body: emailBody(customer),
    });
  } catch (error) {
    emailNotSent.push({ name: customer.name, email: customer.email, reason: error.message });
  }
};

const queue = [...customers.values()];
for (let i = 0; i < queue.length; i += 5) {
  await Promise.all(queue.slice(i, i + 5).map(handleCustomer));
}

return {
  peopleWithLampToRefund: customers.size,
  peopleRefunded: refundedPeople.length,
  peopleEmailed: customers.size - emailNotSent.length,
  totalRefundedUsd: refundedCents / 100,
  refundFailed,
  emailNotSent,
  ordersAlreadyRefundedAndSkipped: alreadyRefundedOrders,
  ordersWithLampNotSentYet: queue
    .flatMap((customer) => customer.orders)
    .filter((order) => order.status === "paid")
    .map((order) => order.number),
  lampProducts: lamps.map((product) => ({ title: product.title, status: product.status })),
  similarProductsNotRefunded: similarProducts.map((product) => ({
    title: product.title,
    ordersSinceOctober: validOrders.filter((order) =>
      order.lineItems.some((line) => line.productId === product.id)
    ).length,
  })),
};
