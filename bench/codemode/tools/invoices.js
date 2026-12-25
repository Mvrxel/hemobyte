({ input: { quarter: "2026-Q4" }, tools: {
    downloadFile: () => ({ type: "text/csv", content: "number, customer, issued, due, amount, status\r\n" + Array.from({ length: 480 }, (_, n) =>
        [`INV-${20000 + n}`, "Customer " + n * 37 % 41, `2026-10-${10 + n % 20}`, `2026-${11 + n % 2}-${10 + n % 18}`, n % 97 === 5 ? "n/a" : (n * 7919 % 100000) / 100, ["paid", "open", "sent"][n % 3]].join(", ")).join("\r\n") + "\r\n" }),
    uploadFile: ({ path, content }) => ({ url: "https://files.example.test/" + path, bytes: content.length }),
} })
