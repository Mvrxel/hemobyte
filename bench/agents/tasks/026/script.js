const invoice = await tools.getFreightInvoice({ invoiceNumber: "HS-2026-0388" });
const { carrierId } = invoice;
const { percent: fuelPercent } = await tools.getFuelSurcharge({ carrierId, month: invoice.serviceMonth });

// All sums are done in whole cents. The tiny addition makes exact halves round up despite binary fractions.
const roundCents = (value) => Math.round(value + 1e-6);
const toCents = (euros) => roundCents(euros * 100);
const toEuros = (cents) => cents / 100;
const show = (cents) => toEuros(cents).toFixed(2);

const rateCards = new Map();
function getRateCardFor(day) {
  if (!rateCards.has(day)) rateCards.set(day, tools.getRateCard({ carrierId, validOn: day }));
  return rateCards.get(day);
}

async function priceShipment(shipmentId) {
  try {
    const shipment = await tools.getShipment({ shipmentId });
    const card = await getRateCardFor(shipment.shippedOn);
    const zone = card.zones.find((z) => z.zone === shipment.zone);
    const band = zone?.bands.find(
      (b) => shipment.pallets >= b.fromPallets && (b.toPallets === null || shipment.pallets <= b.toPallets)
    );
    if (!band) throw new Error(`The rate card has no price for zone ${shipment.zone} with ${shipment.pallets} pallets`);

    const byPallet = toCents(shipment.pallets * band.pricePerPallet);
    const minimum = toCents(zone.minimumFreight);
    const freight = Math.max(byPallet, minimum);
    const fuelSurcharge = roundCents((freight * fuelPercent) / 100);
    const tailLift = shipment.tailLiftOrdered ? toCents(card.tailLiftFee) : 0;
    return {
      freight,
      fuelSurcharge,
      tailLift,
      total: freight + fuelSurcharge + tailLift,
      tailLiftOrdered: shipment.tailLiftOrdered,
      basis:
        `${shipment.destinationCity}, zone ${shipment.zone}, ${shipment.pallets} pallets at ${band.pricePerPallet.toFixed(2)}` +
        (minimum > byPallet ? `, minimum freight ${show(minimum)} applies` : ""),
    };
  } catch (error) {
    return { error: error.message };
  }
}

const lines = [...invoice.lines].sort((a, b) => a.lineNo - b.lineNo);
const shipmentIds = [...new Set(lines.map((line) => line.shipmentId))];
const prices = new Map(
  await Promise.all(shipmentIds.map(async (id) => [id, await priceShipment(id)]))
);

const firstLineOf = new Map();
const wrongLines = [];
const uncheckedLines = [];
let correctNet = 0;
let sumOfLines = 0;

for (const line of lines) {
  const billed = {
    freight: toCents(line.freight),
    fuelSurcharge: toCents(line.fuelSurcharge),
    tailLift: toCents(line.tailLift),
    total: toCents(line.lineTotal),
  };
  sumOfLines += billed.total;

  const price = prices.get(line.shipmentId);
  const problems = [];
  let correct = 0;

  if (firstLineOf.has(line.shipmentId)) {
    problems.push(`shipment already billed on line ${firstLineOf.get(line.shipmentId)}`);
  } else {
    firstLineOf.set(line.shipmentId, line.lineNo);
    if (price.error) {
      uncheckedLines.push({
        lineNo: line.lineNo,
        shipmentId: line.shipmentId,
        description: line.description,
        billed: toEuros(billed.total),
        reason: price.error,
      });
      continue;
    }
    correct = price.total;
    if (billed.freight !== price.freight) {
      problems.push(`freight ${show(billed.freight)} instead of ${show(price.freight)}`);
    }
    if (billed.fuelSurcharge !== price.fuelSurcharge) {
      problems.push(`fuel surcharge ${show(billed.fuelSurcharge)} instead of ${show(price.fuelSurcharge)}`);
    }
    if (billed.tailLift !== price.tailLift) {
      problems.push(
        `tail lift ${show(billed.tailLift)} instead of ${show(price.tailLift)} (${price.tailLiftOrdered ? "ordered" : "not ordered"})`
      );
    }
    const sumOfParts = billed.freight + billed.fuelSurcharge + billed.tailLift;
    if (billed.total !== sumOfParts) {
      problems.push(`line total ${show(billed.total)}, but its parts add up to ${show(sumOfParts)}`);
    }
  }

  correctNet += correct;
  if (problems.length > 0) {
    wrongLines.push({
      lineNo: line.lineNo,
      shipmentId: line.shipmentId,
      description: line.description,
      billed: toEuros(billed.total),
      correct: toEuros(correct),
      overbilledBy: toEuros(billed.total - correct),
      problems,
      basis: price.basis ?? null,
    });
  }
}

const withVat = (net) => net + roundCents((net * invoice.vatPercent) / 100);
const billedNet = toCents(invoice.netTotal);
const billedGross = toCents(invoice.grossTotal);
const correctGross = withVat(correctNet);

return {
  invoice: {
    invoiceNumber: invoice.invoiceNumber,
    carrierName: invoice.carrierName,
    serviceMonth: invoice.serviceMonth,
    status: invoice.status,
    dueDate: invoice.dueDate,
    lineCount: lines.length,
    vatPercent: invoice.vatPercent,
    fuelPercent,
  },
  wrongLines,
  // These lines could not be compared and are NOT part of the correct totals below.
  uncheckedLines,
  totals: {
    billed: { net: toEuros(billedNet), gross: toEuros(billedGross) },
    correct: { net: toEuros(correctNet), vat: toEuros(correctGross - correctNet), gross: toEuros(correctGross) },
    overbilled: { net: toEuros(billedNet - correctNet), gross: toEuros(billedGross - correctGross) },
  },
  invoiceArithmetic: {
    sumOfLineTotals: toEuros(sumOfLines),
    netTotalMatchesLines: sumOfLines === billedNet,
    grossTotalMatchesNet: withVat(billedNet) === billedGross,
  },
};
