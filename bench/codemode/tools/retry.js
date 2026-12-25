let orders = 0, refunds = 0;
({ input: { orderId: "ord_5512" }, tools: {
    getOrder: ({ orderId }) => { if (orders++ < 2) throw new Error("Gateway timeout"); return { id: orderId, currency: "USD", payments: [{ id: "pay_1", amount: 4999, captured: true, refunded: false }, { id: "pay_2", amount: 1250, captured: true, refunded: true }, { id: "pay_3", amount: 800, captured: true, refunded: false }] }; },
    refundPayment: ({ paymentId, amount }) => { if (paymentId === "pay_3" && refunds++ < 3) throw new Error(refunds % 2 ? "HTTP 503" : "Rate limit exceeded"); return { id: "re_" + paymentId, amount, status: "succeeded" }; },
    sleep: () => null,
} })
