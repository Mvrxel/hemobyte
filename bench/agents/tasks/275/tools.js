(now) => {
    const suppliers = [
        { id: "sup_03", name: "Brevik Kaffeutstyr AS", email: "ordre@brevik-kaffe.example", leadTimeDays: 8 },
        { id: "sup_05", name: "Casa Lombardi", email: "vendite@casalombardi.example", leadTimeDays: 6 },
        { id: "sup_08", name: "Hollander Keramiek", email: "info@hollander-keramiek.example", leadTimeDays: 4 },
        { id: "sup_11", name: "Tanaka Trading", email: "sales@tanaka-trading.example", leadTimeDays: 21 },
    ];
    // title, supplier, status, variants: [title, price, regular price, stock]
    const rows = [
        ["AeroFlask travel mug", "sup_03", "active", [["350 ml, black", 24.9, null, 18], ["350 ml, sand", 24.9, null, 7], ["500 ml, black", 28.9, null, 11]]],
        ["Barista cloth, set of 4", "sup_03", "active", [["Standard", 12.5, null, 40]]],
        ["Bialetto stovetop pot", "sup_05", "active", [["3 cups", 29.95, null, 15], ["6 cups", 38.95, null, 9]]],
        ["Brew scale with timer", "sup_03", "active", [["Standard", 48.9, null, 6]]],
        ["Burr grinder Fjell", "sup_03", "active", [["Black", 129, null, 4], ["White", 109, 129, 2]]],
        ["Cappuccino cup Delft", "sup_08", "active", [["Blue", 16.5, null, 22], ["White", 14.5, null, 31]]],
        ["Cleaning brush", "sup_03", "active", [["Standard", 6.9, null, 25]]],
        ["Cold brew bottle", "sup_03", "active", [["750 ml", 27.5, null, 0], ["1 litre", 32.5, null, 5]]],
        ["Descaler, 250 ml", "sup_03", "active", [["Standard", 9.4, null, 33]]],
        ["Dripper Vind", "sup_03", "active", [["Size 1, white", 18.9, null, 12], ["Size 2, white", 22.9, null, 14], ["Size 2, copper", 36.9, null, 3]]],
        ["Espresso cup Delft", "sup_08", "active", [["Blue", 12.5, null, 26], ["White", 10.5, null, 19]]],
        ["Espresso tamper, 58 mm", "sup_05", "active", [["Olive wood", 34.95, null, 8]]],
        ["Filter papers, 100 pieces", "sup_03", "active", [["Size 1", 4.6, null, 80], ["Size 2", 5.2, null, 95]]],
        ["French press Nord", "sup_03", "active", [["0.35 litre", 29.4, null, 10], ["1 litre", 39.4, null, 8]]],
        ["Glass server", "sup_03", "active", [["400 ml", 19.9, null, 9], ["600 ml", 23.9, null, 6]]],
        ["Gooseneck kettle Elv", "sup_03", "active", [["Steel", 64.5, null, 5], ["Matt black", 59.5, 69.5, 3]]],
        ["Hand grinder Tind", "sup_03", "active", [["Standard", 71.2, null, 7]]],
        ["Matcha bowl", "sup_11", "active", [["Moss", 31, null, 6], ["Night blue", 31, null, 4]]],
        ["Matcha whisk", "sup_11", "active", [["100 prongs", 17.8, null, 13]]],
        ["Milk jug", "sup_05", "active", [["350 ml", 21.95, null, 11], ["600 ml", 25.95, null, 10]]],
        ["Paper filter holder", "sup_03", "draft", [["Standard", 15.9, null, 0]]],
        ["Percolator Leir", "sup_03", "archived", [["8 cups", 44.9, null, 0]]],
        ["Pour-over stand, oak", "sup_03", "active", [["Standard", 42.8, 52.8, 4]]],
        ["Replacement glass for French press", "sup_03", "active", [["0.35 litre", 11.3, null, 14], ["1 litre", 14.7, null, 12]]],
        ["Reusable steel filter", "sup_03", "active", [["Size 2", 17.6, null, 16]]],
        ["Storage jar Skap", "sup_03", "active", [["500 g", 26.3, null, 9], ["1 kg", 33.7, null, 2]]],
        ["Sugar bowl Delft", "sup_08", "archived", [["Blue", 19.5, null, 0]]],
        ["Teapot Kyusu", "sup_11", "active", [["300 ml", 54, null, 5]]],
        ["Thermos jug Vidde", "sup_03", "draft", [["1 litre", 46.9, null, 12]]],
        ["Water kettle thermometer", "sup_03", "active", [["Standard", 13.8, null, 20]]],
    ];
    let nextVariant = 50210;
    const products = rows.map(([title, supplierId, status, variants], i) => ({
        id: "prod_" + (1804 + i * 3),
        title,
        supplierId,
        status,
        variants: variants.map(([name, price, regularPrice, stock]) => ({ id: "var_" + nextVariant++, title: name, price, regularPrice, stock })),
    }));
    let calls = 0;
    const answer = () => {
        calls++;
        if (calls % 7 === 4) throw new Error("Service busy, please try again");
    };
    return {
        listSuppliers() {
            answer();
            return suppliers;
        },
        listProducts({ supplierId, status, page = 1 } = {}) {
            answer();
            const found = products.filter(p => (!supplierId || p.supplierId === supplierId) && (!status || p.status === status));
            return {
                products: found.slice((page - 1) * 10, page * 10).map(p => ({ ...p, variants: p.variants.map(v => ({ ...v })) })),
                nextPage: page * 10 < found.length ? page + 1 : null,
            };
        },
        updateVariantPrice({ variantId, price }) {
            answer();
            if (!(price > 0) || Math.abs(price * 100 - Math.round(price * 100)) > 0.000001) throw new Error("Invalid price: " + price);
            for (const product of products) {
                const variant = product.variants.find(v => v.id === variantId);
                if (variant) {
                    const oldPrice = variant.price;
                    variant.price = Math.round(price * 100) / 100;
                    return { variantId, oldPrice, newPrice: variant.price };
                }
            }
            throw new Error("Variant not found: " + variantId);
        },
    };
}
