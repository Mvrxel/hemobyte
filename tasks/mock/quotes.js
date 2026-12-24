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
