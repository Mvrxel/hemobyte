(now) => {
    const contracts = [
        { id: "hc-19", company: "Bright Spark Electrical", contactName: "Denise Rowntree", work: "Car charger on the drive", signedOn: "2026-04-14", status: "running", priceBeforeVat: 895, vatPercent: 20, retentionPercent: 0 },
        { id: "hc-17", company: "Zielinski Building Ltd", contactName: "Marek Zielinski", work: "Single-storey extension at the back, kitchen and utility room", signedOn: "2025-10-20", status: "running", priceBeforeVat: 68400, vatPercent: 20, retentionPercent: 5 },
        { id: "hc-16", company: "Larkfield Kitchens", contactName: "Oona Pryce", work: "Kitchen units and worktops, supply and fit", signedOn: "2025-10-02", status: "running", priceBeforeVat: 11250, vatPercent: 20, retentionPercent: 0 },
        { id: "hc-14", company: "Tolland Architects", contactName: "Simon Tolland", work: "Drawings and planning application", signedOn: "2025-03-11", status: "finished", priceBeforeVat: 4600, vatPercent: 20, retentionPercent: 0 },
        { id: "hc-11", company: "Peak Roofing", contactName: null, work: "New ridge tiles", signedOn: "2023-09-05", status: "finished", priceBeforeVat: 1340, vatPercent: 20, retentionPercent: 0 },
    ];
    const changeOrders = [
        { id: "co-301", contractId: "hc-17", number: 1, description: "Larger steel beam over the kitchen opening", amountBeforeVat: 2350, status: "approved", proposedOn: "2025-11-24" },
        { id: "co-305", contractId: "hc-17", number: 2, description: "Six more sockets and an outside light", amountBeforeVat: 1180.5, status: "approved", proposedOn: "2026-01-19" },
        { id: "co-308", contractId: "hc-17", number: 3, description: "No canopy over the back door", amountBeforeVat: -940, status: "approved", proposedOn: "2026-02-02" },
        { id: "co-309", contractId: "hc-17", number: 4, description: "Underfloor heating in the hallway", amountBeforeVat: 3980, status: "declined", proposedOn: "2026-02-10" },
        { id: "co-312", contractId: "hc-17", number: 5, description: "Folding doors instead of a sliding door", amountBeforeVat: 3275, status: "approved", proposedOn: "2026-02-23" },
        { id: "co-320", contractId: "hc-17", number: 6, description: "Repainting the hallway after moving the radiator", amountBeforeVat: 640, status: "proposed", proposedOn: "2026-05-18" },
        { id: "co-316", contractId: "hc-16", number: 1, description: "Quartz worktop instead of laminate", amountBeforeVat: 1890, status: "approved", proposedOn: "2026-03-05" },
    ];
    const payments = [
        { id: "pay-0711", contractId: "hc-14", paidOn: "2025-03-14", amount: 2760, reference: "Tolland half", status: "completed" },
        { id: "pay-0745", contractId: "hc-14", paidOn: "2025-07-01", amount: 2760, reference: "Tolland final", status: "completed" },
        { id: "pay-0788", contractId: "hc-16", paidOn: "2025-10-03", amount: 4050, reference: "Larkfield deposit", status: "completed" },
        { id: "pay-0793", contractId: "hc-17", paidOn: "2025-10-21", amount: 8208, reference: "Extension deposit", status: "completed" },
        { id: "pay-0816", contractId: "hc-17", paidOn: "2025-12-12", amount: 20520, reference: "Extension stage 1", status: "completed" },
        { id: "pay-0852", contractId: "hc-17", paidOn: "2026-02-13", amount: 20520, reference: "Extension stage 2", status: "completed" },
        { id: "pay-0889", contractId: "hc-17", paidOn: "2026-04-10", amount: 16416, reference: "Extension stage 3", status: "failed" },
        { id: "pay-0890", contractId: "hc-17", paidOn: "2026-04-13", amount: 16416, reference: "Extension stage 3", status: "completed" },
        { id: "pay-0902", contractId: "hc-16", paidOn: "2026-05-06", amount: 8000, reference: null, status: "completed" },
        { id: "pay-0410", contractId: "hc-11", paidOn: "2023-09-22", amount: 1608, reference: "Ridge tiles", status: "completed" },
    ];
    const check = (contractId) => {
        if (!contracts.some(c => c.id === contractId)) throw new Error("No contract with id " + contractId);
    };
    return {
        listContracts() {
            return { contracts };
        },
        listChangeOrders({ contractId }) {
            check(contractId);
            return { changeOrders: changeOrders.filter(c => c.contractId === contractId) };
        },
        listPayments({ contractId }) {
            check(contractId);
            return { payments: payments.filter(p => p.contractId === contractId) };
        },
    };
}
