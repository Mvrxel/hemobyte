async () => {
  // Format amount number 0 for a report
  const formatAmount0 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll0(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 0));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 1 for a report
  const formatAmount1 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll1(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 1));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 2 for a report
  const formatAmount2 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll2(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 2));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 3 for a report
  const formatAmount3 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll3(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 3));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 4 for a report
  const formatAmount4 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll4(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 4));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 5 for a report
  const formatAmount5 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll5(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 5));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 6 for a report
  const formatAmount6 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll6(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 6));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 7 for a report
  const formatAmount7 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll7(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 7));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 8 for a report
  const formatAmount8 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll8(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 8));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 9 for a report
  const formatAmount9 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll9(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 9));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 10 for a report
  const formatAmount10 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll10(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 10));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 11 for a report
  const formatAmount11 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll11(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 11));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 12 for a report
  const formatAmount12 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll12(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 12));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 13 for a report
  const formatAmount13 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll13(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 13));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 14 for a report
  const formatAmount14 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll14(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 14));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 15 for a report
  const formatAmount15 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll15(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 15));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 16 for a report
  const formatAmount16 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll16(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 16));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 17 for a report
  const formatAmount17 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll17(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 17));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 18 for a report
  const formatAmount18 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll18(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 18));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  // Format amount number 19 for a report
  const formatAmount19 = (value, { currency = "EUR", digits = 2 } = {}) => {
    if (value === null || value === undefined || Number.isNaN(value)) return "n/a";
    const [whole, fraction] = Math.abs(value).toFixed(digits).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${value < 0 ? "-" : ""}${grouped}${fraction ? "." + fraction : ""} ${currency}`;
  };

  async function loadAll19(load, options = {}) {
    const items = [];
    let cursor = null;
    do {
      const page = await load({ ...options, cursor, limit: 100 });
      items.push(...page.items.filter((item) => item.state !== "deleted" && item.kind === 19));
      cursor = page.nextCursor ?? null;
    } while (cursor !== null && items.length < 1000);
    return items.sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id - b.id);
  }

  return formatAmount7(1234567.891);
}
