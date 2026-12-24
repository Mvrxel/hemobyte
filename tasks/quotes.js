const quote = tool("quote", async (carrier, weight) => {
    // The second request finishes first, without clocks or timers.
    if (carrier === "rail") await Promise.resolve();
    await Promise.resolve();
    emit(["ready", carrier]);
    return {carrier, cents: weight * (carrier === "rail" ? 45 : 60)};
});
const reserve = tool("reserve", async offer => {
    await Promise.resolve();
    write("shipment", offer);
    return offer.carrier;
});

async function book() {
    const offers = await Promise.all([quote("rail", 7), quote("road", 7)]);
    const cheapest = offers[0].cents < offers[1].cents ? offers[0] : offers[1];
    const booked = await reserve(cheapest);
    return {prices: offers.map(offer => offer.cents), booked};
}
book().then(complete);
