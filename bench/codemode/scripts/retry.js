async ({ orderId }) => {
  // Refund an order. The payment API is flaky, so retry with exponential backoff
  class PaymentError extends Error {
    constructor(message, attempts) {
      super(message);
      this.name = "PaymentError";
      this.attempts = attempts;
    }
  }

  const log = [];
  async function withRetry(label, fn, { retries = 4, baseDelay = 100 } = {}) {
    for (let attempt = 1; ; attempt++) {
      try {
        const result = await fn();
        log.push(`${label}: ok after ${attempt} attempt${attempt > 1 ? "s" : ""}`);
        return result;
      } catch (error) {
        const retryable = /timeout|rate limit|503/i.test(error.message);
        log.push(`${label}: ${error.message}`);
        if (!retryable || attempt > retries) throw new PaymentError(`${label} failed: ${error.message}`, attempt);
        await sleep({ ms: baseDelay * 2 ** (attempt - 1) });
      }
    }
  }

  try {
    const order = await withRetry("getOrder", () => getOrder({ orderId }));
    const refundable = order.payments.filter((p) => p.captured && !p.refunded);
    const refunds = [];
    for (const payment of refundable) {
      refunds.push(await withRetry(`refund ${payment.id}`, () => refundPayment({ paymentId: payment.id, amount: payment.amount })));
    }
    return { success: true, refunded: refunds.reduce((sum, r) => sum + r.amount, 0), log };
  } catch (error) {
    if (error instanceof PaymentError) {
      return { success: false, error: error.message, attempts: error.attempts, log };
    }
    throw error;
  }
}
