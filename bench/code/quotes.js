// tasks/quotes.js: two requests at once that settle out of order, then a booking.
runScripts(1700, i => `"use strict";
async function book() {
    const offers = await Promise.all([quote("rail", ${i % 9 + 1}), quote("road", ${i % 9 + 1})]);
    const cheapest = offers[0].cents < offers[1].cents ? offers[0] : offers[1];
    const booked = await reserve(cheapest);
    return {prices: offers.map(offer => offer.cents), booked};
}
const answer = book();
return answer;`, i => {
    const store = {};
    return {
        quote: (carrier, weight) => ({ carrier, cents: weight * (carrier === "rail" ? 45 : 40 + i % 10) }),
        reserve: offer => { store.shipment = offer; return store.shipment.carrier; }
    };
});
