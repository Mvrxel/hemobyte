const LAST_SATURDAY = "2026-09-19";
const NEXT_SATURDAY = "2026-09-26";
const FOOD_DISCOUNT = 0.05;

const plain = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const cents = (euros) => Math.round(Number((euros * 100).toFixed(4)));
const euros = (c) => c / 100;

// 1. Find the booking. "Saturday" is most likely the one just gone; the coming one is the fallback.
const { bookings } = await tools.findBookings({ from: LAST_SATURDAY, to: NEXT_SATURDAY });
const brennans = bookings.filter((b) => plain(b.customerName).includes("brennan") && b.status !== "cancelled");
const niamhs = brennans.filter((b) => plain(b.customerName).includes("niamh"));
const hers = niamhs.length > 0 ? niamhs : brennans;
const weddings = hers.filter((b) => /wedding/i.test(b.occasion));
const pool = weddings.length > 0 ? weddings : hers;

const firm = pool.filter((b) => b.status !== "enquiry");
let chosen = [];
for (const group of [firm, pool]) {
  for (const day of [LAST_SATURDAY, NEXT_SATURDAY]) {
    if (chosen.length === 0) chosen = group.filter((b) => b.eventDate === day);
  }
}

if (chosen.length === 0) {
  const all = await tools.findBookings({ customer: "Brennan" });
  return { found: false, reason: "No booking for Niamh Brennan on Saturday 19 or 26 September.", otherBookings: all.bookings };
}

// 2. Work out the bill: 5% off the food, then VAT per rate on what is left.
function settle(booking) {
  const groups = {};
  const netByRate = new Map();
  for (const line of booking.lines) {
    const full = line.quantity * line.unitPrice;
    const net = line.group === "food" ? full * (1 - FOOD_DISCOUNT) : full;
    groups[line.group] = (groups[line.group] ?? 0) + full;
    netByRate.set(line.vatRate, (netByRate.get(line.vatRate) ?? 0) + net);
  }

  const vat = [...netByRate]
    .sort(([a], [b]) => a - b)
    .map(([rate, net]) => ({ rate, net: cents(net), vat: cents((net * rate) / 100) }));
  const netTotal = vat.reduce((sum, v) => sum + v.net, 0);
  const vatTotal = vat.reduce((sum, v) => sum + v.vat, 0);
  const total = netTotal + vatTotal;
  const paid = booking.payments.reduce((sum, p) => sum + cents(p.amount), 0);

  return {
    booking: {
      customer: booking.customerName,
      occasion: booking.occasion,
      date: booking.eventDate,
      venue: booking.venue,
      guests: booking.guests,
      status: booking.status,
      invoiceNumber: booking.invoiceNumber,
      notes: booking.notes,
    },
    beforeDiscountWithoutVat: Object.fromEntries(Object.entries(groups).map(([group, sum]) => [group, euros(cents(sum))])),
    foodDiscount: euros(cents((groups.food ?? 0) * FOOD_DISCOUNT)),
    netAfterDiscount: euros(netTotal),
    vat: vat.map((v) => ({ ratePercent: v.rate, net: euros(v.net), vat: euros(v.vat) })),
    totalWithVat: euros(total),
    payments: booking.payments.map((p) => ({ receivedOn: p.receivedOn, amount: p.amount, method: p.method, note: p.note })),
    paid: euros(paid),
    stillToPay: euros(total - paid),
  };
}

const details = await Promise.all(chosen.map((b) => tools.getBooking({ bookingId: b.id })));
return { found: true, currency: "EUR", results: details.map(settle) };
