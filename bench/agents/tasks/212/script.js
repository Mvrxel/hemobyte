const HOUR = 3600000;
const THIRTY_DAYS = 30 * 24 * HOUR;

const reviews = [];
let page = 1;
let totalPages = 1;
do {
  const result = await tools.listReviews({ from: "2026-09-01", to: "2026-09-30", page });
  reviews.push(...result.reviews);
  totalPages = result.totalPages;
  page += 1;
} while (page <= totalPages);

const badReviews = reviews
  .filter((r) => r.stars <= 2)
  .sort((a, b) => Date.parse(a.postedAt) - Date.parse(b.postedAt));

// The display name is freely chosen, so the customer is only known through the order
const checked = await Promise.all(badReviews.map(async (review) => {
  if (!review.orderNumber) return { review, unknownBecause: "no order number" };
  let order;
  try {
    order = await tools.getOrder({ orderNumber: review.orderNumber });
  } catch (error) {
    return { review, unknownBecause: `order ${review.orderNumber}: ${error.message}` };
  }
  const { tickets } = await tools.listTicketsByRequester({ email: order.customer.email });
  const postedAt = Date.parse(review.postedAt);
  const lastTicket = tickets
    .filter((t) => {
      const createdAt = Date.parse(t.createdAt);
      return createdAt < postedAt && createdAt >= postedAt - THIRTY_DAYS;
    })
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
  return { review, customer: order.customer, lastTicket };
}));

const withTicket = checked.filter((c) => c.lastTicket);
const list = withTicket.map(({ review, customer, lastTicket }) => {
  const answeredBeforeReview =
    lastTicket.firstReplyAt !== null && Date.parse(lastTicket.firstReplyAt) <= Date.parse(review.postedAt);
  return {
    customer: customer.name,
    stars: review.stars,
    ticketSubject: lastTicket.subject,
    hoursUntilFirstAnswer: answeredBeforeReview
      ? Math.round((Date.parse(lastTicket.firstReplyAt) - Date.parse(lastTicket.createdAt)) / HOUR)
      : "no answer",
    ticketCreatedAt: lastTicket.createdAt,
    reviewPostedAt: review.postedAt,
    product: review.product,
  };
});

const unknown = checked.filter((c) => c.unknownBecause);
return {
  badReviewsInSeptember: badReviews.length,
  wroteToSupportInThe30DaysBefore: list.length,
  differentCustomersAmongThem: new Set(withTicket.map((c) => c.customer.id)).size,
  didNotWriteToSupportInThe30DaysBefore: checked.length - list.length - unknown.length,
  customerUnknown: unknown.map((c) => ({
    displayName: c.review.displayName,
    stars: c.review.stars,
    title: c.review.title,
    postedAt: c.review.postedAt,
    reason: c.unknownBecause,
  })),
  list,
};
