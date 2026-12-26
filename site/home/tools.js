export default () => {
    const N = [
        'Kestrel Coffee',
        'Oak & Anvil',
        'Nordlicht Studio',
        'Pierogi Lab',
        'Tidal Cycles',
        'Blue Hour Books',
        'Saffron Freight',
        'Granite Gym',
        'Paper Lantern',
        'Moth & Rust',
        'Velvet Antenna',
        'Copper Kettle',
    ];
    const ROWS = Array.from({ length: 640 }, (_, i) => ({
        id: 'INV-' + (20480 + i),
        customer: 'cus_' + (100 + ((i * 37) % N.length) * 7),
        issued:
            '2026-' +
            String((1 + (i * 12) / 640) | 0).padStart(2, '0') +
            '-' +
            String(1 + ((i * 11) % 28)).padStart(2, '0'),
        status: ['paid', 'overdue', 'paid', 'open', 'paid'][(i * i + i * 3 + ((i / 7) | 0)) % 5],
        amount: 40 + ((i * 7919) % 960),
        currency: 'EUR',
        reference: 'PO-' + ((i * 48271) % 99991),
    }));
    const who = (id) => N[N.findIndex((_, k) => 'cus_' + (100 + k * 7) === id)];
    return {
        listInvoices: ({ page = 1 } = {}) => ({
            page,
            rows: ROWS.slice((page - 1) * 100, page * 100),
            more: page * 100 < ROWS.length,
        }),
        getCustomer: ({ id }) => {
            const name = who(id);
            if (!name) throw Error('no customer ' + id);
            return {
                id,
                name,
                email: 'billing@' + name.toLowerCase().replace(/[^a-z]+/g, '-') + '.example',
                country: 'PL',
                since: '2024-03-01',
            };
        },
        sendReminder: ({ to, amount }) => ({ sent: true, to, amount }),
    };
};
