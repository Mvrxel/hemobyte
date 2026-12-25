(now) => {
    const two = n => (n < 10 ? "0" + n : "" + n);
    const cents = n => Math.round(n * 100) / 100;

    const customers = [
        ["Daniel Whitcomb", "daniel.whitcomb@example.com"],
        ["Rosa Delgado", "rosa.delgado@example.com"],
        ["Kevin O'Rourke", "kevin.orourke@example.net"],
        ["Priscilla Tran", "ptran88@example.com"],
        ["Martin Hsu", "martin.hsu@example.org"],
        ["Abigail Stone", "abby.stone@example.com"],
        ["Terrence Boyd", "tboyd@example.net"],
        ["Yuki Nakamura", "yuki.nakamura@example.com"],
        ["Elena Petrova", "elena.petrova@example.org"],
        ["Grant Mueller", "grant.mueller@example.com"],
        ["Simone Carter", "simone.carter@example.com"],
        ["Victor Almeida", "victor.almeida@example.net"],
        ["Joyce Kimball", "joyce.kimball@example.com"],
        ["Omar Haddad", "omar.haddad@example.org"],
        ["Laura Benedetti", "laura.benedetti@example.com"],
        ["Nate Fischer", "nate.fischer@example.net"],
        ["Camille Dubois", "camille.dubois@example.com"],
        ["Wesley Pike", "wes.pike@example.com"],
        ["Ingrid Solberg", "ingrid.solberg@example.org"],
        ["Dolores Quinn", "dolores.quinn@example.com"],
    ].map(([name, email], i) => ({ id: "cus_" + (9001 + i * 13), name, email }));

    const lamp = {
        id: "prod_204",
        title: "Linden desk lamp",
        status: "draft",
        variants: [
            { id: "var_2041", title: "Black", sku: "LIN-DL-BLK", price: 48, inStock: 31 },
            { id: "var_2042", title: "Sage", sku: "LIN-DL-SGE", price: 48, inStock: 17 },
        ],
    };
    const others = [
        ["prod_201", "Stoneware mug, set of 4", "STW-MUG-4", 36, 58],
        ["prod_205", "Linden spare lamp shade", "LIN-SH-01", 14.5, 22],
        ["prod_211", "Linen tea towel", "LNN-TT-01", 12, 140],
        ["prod_214", "Oak serving board", "OAK-SB-01", 42, 19],
        ["prod_219", "Pebble table lamp", "PBL-TL-01", 64, 12],
        ["prod_223", "Wool throw, grey", "WOL-TH-GR", 79, 9],
        ["prod_226", "Beeswax candles, pair", "BEE-CN-2", 18.5, 76],
        ["prod_230", "Ceramic planter, medium", "CER-PL-M", 29, 33],
    ].map(([id, title, sku, price, inStock]) => ({
        id,
        title,
        status: "active",
        variants: [{ id: "var_" + id.slice(5) + "1", title: "Standard", sku, price, inStock }],
    }));
    const products = [lamp, ...others];

    // Orders with a lamp. Key: position of the order. lamps: [variant, quantity, already refunded]
    const lampOrders = {
        6: { customer: 1, code: null, more: false, lamps: [[0, 1, 0]] },
        17: { customer: 4, code: null, more: true, lamps: [[1, 1, 0]] },
        22: { customer: 3, code: null, more: false, lamps: [[0, 1, 0]] },
        25: { customer: 0, code: null, more: true, lamps: [[1, 2, 0]] },
        28: { customer: 5, code: null, more: true, lamps: [[0, 1, 1]] },
        33: { customer: 8, code: "OCTOBER15", more: false, lamps: [[1, 1, 0]] },
        34: { customer: 11, code: "OCTOBER15", more: true, lamps: [[0, 1, 0]] },
        36: { customer: 14, code: "OCTOBER15", more: true, lamps: [[1, 3, 0]] },
        41: { customer: 3, code: null, more: true, lamps: [[0, 1, 0]] },
        44: { customer: 2, code: null, more: false, lamps: [[0, 1, 0]] },
        47: { customer: 9, code: null, more: false, lamps: [[1, 1, 1]] },
        50: { customer: 17, code: null, more: true, lamps: [[0, 1, 0]] },
        55: { customer: 6, code: null, more: false, lamps: [[0, 1, 0], [1, 1, 0]] },
        57: { customer: 19, code: null, more: true, lamps: [[1, 1, 0]] },
        59: { customer: 12, code: null, more: false, lamps: [[0, 1, 0]] },
    };
    const cancelled = [13, 30, 47];

    // One order per day, from 10 September to 18 November 2026.
    const orders = [];
    for (let i = 0; i < 70; i++) {
        const day = i < 21 ? "2026-09-" + two(10 + i) : i < 52 ? "2026-10-" + two(i - 20) : "2026-11-" + two(i - 51);
        const sale = lampOrders[i];
        const code = sale ? sale.code : null;
        const isCancelled = cancelled.indexOf(i) >= 0;
        const lineItems = [];
        const add = (product, variant, quantity, refunded) => {
            lineItems.push({
                id: "li_" + (7400 + i) + "_" + (lineItems.length + 1),
                productId: product.id,
                variantId: variant.id,
                title: product.title,
                variantTitle: variant.title,
                quantity,
                unitPrice: code ? Math.round(variant.price * 85) / 100 : variant.price,
                refundedQuantity: isCancelled ? quantity : refunded,
            });
        };
        if (sale) {
            sale.lamps.forEach(([variant, quantity, refunded]) => add(lamp, lamp.variants[variant], quantity, refunded));
        }
        if (!sale || sale.more) {
            const first = others[i % 8];
            add(first, first.variants[0], i % 5 === 0 ? 2 : 1, 0);
            if (i % 3 === 0) {
                const second = others[(i + 3) % 8];
                add(second, second.variants[0], 1, 0);
            }
        }
        const shippingCost = 6.95;
        orders.push({
            id: "ord_" + (7400 + i),
            number: "#" + (1400 + i),
            customer: customers[sale ? sale.customer : (i * 7) % 20],
            placedAt: day + "T" + two(8 + (i * 5) % 12) + ":" + two((i * 17) % 60) + ":00Z",
            status: isCancelled ? "cancelled" : i >= 67 ? "paid" : i >= 62 ? "shipped" : "delivered",
            discountCode: code,
            lineItems,
            shippingCost,
            total: cents(lineItems.reduce((sum, l) => sum + l.quantity * l.unitPrice, shippingCost)),
        });
    }
    orders.reverse();

    let refundCalls = 0;
    let refunds = 0;
    let emails = 0;

    return {
        searchProducts({ query }) {
            const words = query.toLowerCase().split(" ").filter(w => w !== "");
            return { products: products.filter(p => words.every(w => p.title.toLowerCase().indexOf(w) >= 0)) };
        },
        listOrders({ status, placedFrom, placedTo, page = 1 }) {
            const found = orders.filter(o => {
                const day = o.placedAt.slice(0, 10);
                return (!status || o.status === status) && (!placedFrom || day >= placedFrom) && (!placedTo || day <= placedTo);
            });
            return {
                orders: found.slice((page - 1) * 25, page * 25).map(o =>
                    Object.assign({}, o, { lineItems: o.lineItems.map(l => Object.assign({}, l)) })),
                nextPage: page * 25 < found.length ? page + 1 : null,
            };
        },
        createRefund({ orderId, lines }) {
            refundCalls++;
            if (refundCalls === 3 || refundCalls === 8) {
                throw new Error("503 The payment provider did not answer in time. Nothing was refunded, please try again.");
            }
            const order = orders.find(o => o.id === orderId);
            if (!order) throw new Error("404 Order not found: " + orderId);
            if (!lines || lines.length === 0) throw new Error("400 A refund needs at least one line item");
            const items = lines.map(({ lineItemId, quantity }) => {
                const item = order.lineItems.find(l => l.id === lineItemId);
                if (!item) throw new Error("404 Line item not found in this order: " + lineItemId);
                if (!(quantity >= 1) || quantity > item.quantity - item.refundedQuantity) {
                    throw new Error("422 Only " + (item.quantity - item.refundedQuantity) + " left to refund for " + lineItemId);
                }
                return { item, quantity };
            });
            let amount = 0;
            items.forEach(({ item, quantity }) => {
                item.refundedQuantity += quantity;
                amount += quantity * item.unitPrice;
            });
            refunds++;
            return { refundId: "ref_" + (3100 + refunds), orderId, amount: cents(amount) };
        },
        sendEmail({ to, subject, body }) {
            if (!to || to.indexOf("@") < 1) throw new Error("400 Not a valid email address: " + to);
            if (!subject || !body) throw new Error("400 An email needs a subject and a body");
            emails++;
            return { messageId: "msg_" + (60200 + emails) };
        },
    };
}
