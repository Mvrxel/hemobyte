"use strict";
async function book() {
    const offers = await Promise.all([quote("rail", 7), quote("road", 7)]);
    const cheapest = offers[0].cents < offers[1].cents ? offers[0] : offers[1];
    const booked = await reserve(cheapest);
    return {prices: offers.map(offer => offer.cents), booked};
}
const answer = book();
answer;
