(now) => {
    const fuel = value => ({ code: "fuel", label: "Fuel surcharge", basis: "percent_of_base", value, optional: false });
    const toll = value => ({ code: "toll", label: "Road toll", basis: "per_shipment", value, optional: false });
    const lift = (basis, value) => ({ code: "tail_lift", label: "Delivery with tail lift", basis, value, optional: true });
    const insurance = value => ({ code: "insurance", label: "Extra insurance up to € 10,000", basis: "per_shipment", value, optional: true });
    const booking = value => ({ code: "booking", label: "Administration", basis: "per_shipment", value, optional: false });
    const notice = value => ({ code: "phone_notice", label: "Call before delivery", basis: "per_shipment", value, optional: true });

    // start: euros per shipment, pallet: euros per pallet, kg: euros per kilogram
    const carriers = [
        { carrier: "Van Dalen Transport", service: "Groupage Benelux", start: 38, pallet: 41.5, kg: 0.062, days: 2, rating: 4.4, surcharges: [fuel(11.5), toll(9.8), lift("per_shipment", 32.5), insurance(18)] },
        { carrier: "PalletDirect", service: "Economy", start: 15, pallet: 38, kg: 0.055, days: 4, rating: 3.9, surcharges: [fuel(9), toll(8.5), lift("per_shipment", 25), notice(4.5)] },
        { carrier: "PalletDirect", service: "Standard", start: 22, pallet: 42, kg: 0.06, days: 2, rating: 3.9, surcharges: [fuel(9), toll(8.5), lift("per_pallet", 25), notice(4.5)] },
        { carrier: "Schelde Logistics", service: "Next Day", start: 60, pallet: 55, kg: 0.09, days: 1, rating: 4.7, surcharges: [fuel(12), toll(11), lift("per_shipment", 20), insurance(15)] },
        { carrier: "Hoekstra & Zn.", service: "Pallet NL-BE", start: 25, pallet: 39, kg: 0.05, days: 3, rating: 4.1, surcharges: [fuel(14), toll(12.4), booking(7.5), lift("per_shipment", 27.5)] },
        { carrier: "Eurolijn Cargo", service: "Standard", start: 10, pallet: 36, kg: 0.058, days: 2, rating: 3.4, surcharges: [fuel(10), toll(9.2), booking(12.5)] },
        { carrier: "Transport Maes", service: "Dagelijkse lijn", start: 30, pallet: 44, kg: 0.048, days: 2, rating: null, surcharges: [fuel(8.5), toll(10.6), lift("per_pallet", 14), insurance(22)] },
        { carrier: "Noordzee Freight", service: "Flex", start: 18, pallet: 47, kg: 0.052, days: 5, rating: 4.0, surcharges: [fuel(7), lift("per_shipment", 22), notice(6)] },
        { carrier: "GroenVracht", service: "Electric", start: 45, pallet: 48, kg: 0.05, days: 3, rating: 4.8, surcharges: [toll(6.9), lift("per_shipment", 18.5), insurance(16)] },
    ];
    const zone = { NL: 0.85, BE: 1, DE: 1.2 };
    let requests = 0;

    return {
        requestQuotes({ from, to, pallets, collectionDate }) {
            if (!zone[from.country] || !zone[to.country]) throw new Error("Country not served");
            if (!pallets.length) throw new Error("At least one pallet is required");
            if (!/^\d{4}-\d{2}-\d{2}$/.test(collectionDate)) throw new Error("collectionDate must be a date like 2026-01-31");
            let weight = 0;
            for (const p of pallets) {
                if (!(p.weightKg > 0) || p.weightKg > 1200) throw new Error("Pallet weight must be between 1 and 1200 kg");
                if (p.heightCm > 220) throw new Error("Pallet is too high, the limit is 220 cm");
                weight += p.weightKg;
            }
            const factor = Math.max(zone[from.country], zone[to.country]);
            requests++;
            return {
                requestId: "rq_" + (77410 + requests),
                quotes: carriers.map((c, i) => ({
                    id: "qt_" + (77410 + requests) + "_" + (i + 1),
                    carrier: c.carrier,
                    service: c.service,
                    basePrice: Math.round((c.start + c.pallet * pallets.length + c.kg * weight) * factor * 100) / 100,
                    surcharges: c.surcharges.map(s => ({ ...s })),
                    transitDays: c.days,
                    rating: c.rating,
                    validUntil: collectionDate,
                })),
            };
        },
    };
}
