const { invoices } = await tools.listInvoices({ status: "waiting_for_approval" });
invoices.sort((a, b) => a.invoiceDate.localeCompare(b.invoiceDate));

const round = (value, digits = 2) => Math.round(value * 10 ** digits) / 10 ** digits;
const message = (error) => String(error?.message ?? error);

const orders = new Map();
const orderNumbers = [...new Set(invoices.map((i) => i.purchaseOrderNumber).filter(Boolean))];
await Promise.all(
  orderNumbers.map(async (number) => {
    const [order, goods] = await Promise.allSettled([
      tools.getPurchaseOrder({ number }),
      tools.listGoodsReceipts({ purchaseOrderNumber: number }),
    ]);
    if (order.status === "rejected") {
      orders.set(number, { error: `purchase order could not be found: ${message(order.reason)}` });
      return;
    }
    if (goods.status === "rejected") {
      orders.set(number, { error: `goods receipts could not be read: ${message(goods.reason)}` });
      return;
    }
    const received = new Map();
    for (const receipt of goods.value.receipts) {
      received.set(receipt.purchaseOrderLine, (received.get(receipt.purchaseOrderLine) ?? 0) + receipt.quantity);
    }
    orders.set(number, { lines: new Map(order.value.lines.map((l) => [l.line, l])), received });
  }),
);

// Quantities on waiting invoices that came earlier. The purchase order does not count them yet.
const waitingBefore = new Map();

const hold = [];
const release = [];
for (const invoice of invoices) {
  const reasons = [];
  const order = invoice.purchaseOrderNumber ? orders.get(invoice.purchaseOrderNumber) : null;

  if (!order) {
    reasons.push({ problem: "no purchase order" });
  } else if (order.error) {
    reasons.push({ problem: "could not be checked", detail: order.error });
  } else {
    const billed = new Map(); // purchase order line -> quantity on this invoice
    for (const line of invoice.lines) {
      const orderLine = order.lines.get(line.purchaseOrderLine);
      if (!orderLine) {
        reasons.push({
          problem: "billed item is not on the purchase order",
          item: line.description,
          quantity: line.quantity,
          amount: line.amount,
        });
        continue;
      }
      billed.set(orderLine.line, (billed.get(orderLine.line) ?? 0) + line.quantity);

      if (line.unitPrice > orderLine.unitPrice * 1.02 + 1e-6) {
        const difference = line.unitPrice - orderLine.unitPrice;
        reasons.push({
          problem: "unit price more than 2% above the order",
          item: orderLine.description,
          sku: orderLine.sku,
          orderedUnitPrice: orderLine.unitPrice,
          invoicedUnitPrice: line.unitPrice,
          differencePerUnit: round(difference, 4),
          differencePercent: orderLine.unitPrice > 0 ? round((difference / orderLine.unitPrice) * 100) : null,
          differenceForQuantity: round(difference * line.quantity),
        });
      }
    }

    for (const [lineNumber, quantity] of billed) {
      const orderLine = order.lines.get(lineNumber);
      const key = `${invoice.purchaseOrderNumber}|${lineNumber}`;
      const earlier = waitingBefore.get(key) ?? { quantity: 0, invoices: [] };
      const received = order.received.get(lineNumber) ?? 0;
      const excess = orderLine.invoicedQuantity + earlier.quantity + quantity - received;
      if (quantity > 0 && excess > 1e-6) {
        reasons.push({
          problem: "billed for more than was received",
          item: orderLine.description,
          sku: orderLine.sku,
          unit: orderLine.unit,
          received: round(received, 4),
          alreadyApprovedOrPaid: orderLine.invoicedQuantity,
          onEarlierWaitingInvoices: round(earlier.quantity, 4),
          earlierWaitingInvoices: earlier.invoices,
          onThisInvoice: round(quantity, 4),
          billedTooMany: round(excess, 4),
        });
      }
      waitingBefore.set(key, {
        quantity: earlier.quantity + quantity,
        invoices: [...earlier.invoices, invoice.supplierInvoiceNumber],
      });
    }
  }

  const entry = {
    supplier: invoice.supplierName,
    invoiceNumber: invoice.supplierInvoiceNumber,
    purchaseOrder: invoice.purchaseOrderNumber,
    invoiceDate: invoice.invoiceDate,
    dueDate: invoice.dueDate,
    total: invoice.total,
  };
  if (reasons.length > 0) hold.push({ ...entry, reasons });
  else release.push(entry);
}

return { checked: invoices.length, currency: "USD", hold, release };
