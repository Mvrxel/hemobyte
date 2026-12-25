(now) => {
    const seen = "2026-10-23T19:4";
    const device = (id, room, name, type, state, lastSeenAt) => Object.assign({
        id: id, name: name, room: room, type: type, on: null, targetCelsius: null, measuredCelsius: null, batteryPercent: null,
        lastSeenAt: lastSeenAt || seen + (id.length + room.length) % 5 + ":17Z",
    }, state);
    const light = (id, room, name, on, lastSeenAt) => device(id, room, name, "light", { on: on }, lastSeenAt);
    const plug = (id, room, name, on, lastSeenAt) => device(id, room, name, "plug", { on: on }, lastSeenAt);
    const valve = (id, room, name, target, measured, battery, lastSeenAt) =>
        device(id, room, name, "thermostat", { targetCelsius: target, measuredCelsius: measured, batteryPercent: battery }, lastSeenAt);

    const devices = [
        light("dev-a014", "Bathroom", "Mirror light", false),
        valve("dev-a015", "Bathroom", "Bathroom radiator", 22, 21.4, 64),
        plug("dev-a016", "Bathroom", "Towel rail", true),
        light("dev-a020", "Bedroom", "Bedside lamp left", true),
        light("dev-a021", "Bedroom", "Bedside lamp right", false),
        light("dev-a022", "Bedroom", "Ceiling light", false),
        valve("dev-a023", "Bedroom", "Bedroom radiator", 18, 18.2, 71),
        device("dev-a024", "Bedroom", "Bedroom blind", "blind", {}),
        light("dev-a090", "Cellar", "Cellar light", true),
        plug("dev-a091", "Cellar", "Chest freezer", true),
        plug("dev-a092", "Cellar", "Dehumidifier", true),
        plug("dev-a093", "Cellar", "Workbench charger", true, "2026-10-19T08:52:40Z"),
        light("dev-a040", "Garden", "Terrace string lights", true),
        plug("dev-a041", "Garden", "Pond pump", true),
        light("dev-a042", "Garden", "Shed light", false),
        valve("dev-a084", "Guest room", "Guest room radiator", 12, 14.7, 76),
        light("dev-a050", "Hallway", "Hallway ceiling", true),
        light("dev-a051", "Hallway", "Stairs", true),
        device("dev-a052", "Hallway", "Front door", "door_sensor", { batteryPercent: 88 }),
        device("dev-a053", "Hallway", "Hallway motion", "motion_sensor", { measuredCelsius: 19.1, batteryPercent: 42 }),
        valve("dev-a054", "Hallway", "Hallway radiator", 17, 18.8, 55),
        light("dev-a060", "Kitchen", "Worktop lights", true),
        light("dev-a061", "Kitchen", "Table lamp", true),
        plug("dev-a062", "Kitchen", "Coffee machine", true),
        plug("dev-a063", "Kitchen", "Kettle", false),
        valve("dev-a064", "Kitchen", "Kitchen radiator", 20, 20.9, 80),
        device("dev-a065", "Kitchen", "Back door", "door_sensor", { batteryPercent: 91 }),
        light("dev-a070", "Living room", "Floor lamp", true),
        light("dev-a071", "Living room", "Shelf lights", true),
        light("dev-a072", "Living room", "Aquarium light", true),
        plug("dev-a073", "Living room", "Aquarium filter", true),
        plug("dev-a074", "Living room", "Aquarium heater", true),
        plug("dev-a075", "Living room", "TV and speakers", true),
        valve("dev-a076", "Living room", "Radiator by the window", 21.5, 21.2, 67),
        valve("dev-a077", "Living room", "Radiator by the sofa", 21.5, 21.6, 69),
        device("dev-a078", "Living room", "Living room blind", "blind", {}),
        light("dev-a030", "Mila's room", "Night light", true),
        light("dev-a031", "Mila's room", "Ceiling light", false),
        plug("dev-a032", "Mila's room", "Humidifier", false),
        valve("dev-a033", "Mila's room", "Mila's radiator", 20, 20.1, 58),
        light("dev-a080", "Study", "Desk lamp", true),
        plug("dev-a081", "Study", "Printer", true),
        plug("dev-a082", "Study", "Screen and dock", true),
        valve("dev-a083", "Study", "Study radiator", 19, 16.3, 0, "2026-10-11T02:06:09Z"),
    ];

    const unreachable = ["dev-a093", "dev-a083"];
    // How often a command to this device still meets a busy hub.
    const busy = { "dev-a016": 1, "dev-a051": 2, "dev-a062": 1, "dev-a071": 1, "dev-a076": 1, "dev-a081": 2 };

    const reach = (deviceId, types) => {
        const found = devices.filter(d => d.id === deviceId)[0];
        if (!found) throw new Error("Unknown device: " + deviceId);
        if (types.indexOf(found.type) < 0) throw new Error("This command does not work for a device of type " + found.type);
        if (busy[deviceId] > 0) {
            busy[deviceId]--;
            throw new Error("Hub busy, please try again");
        }
        if (unreachable.indexOf(deviceId) >= 0) throw new Error("Device not reachable");
        return found;
    };

    return {
        listDevices({ page = 1 }) {
            return {
                devices: devices.slice((page - 1) * 20, page * 20).map(d => Object.assign({}, d)),
                nextPage: page * 20 < devices.length ? page + 1 : null,
            };
        },
        switchDevice({ deviceId, on }) {
            if (typeof on !== "boolean") throw new Error("`on` must be true or false");
            const found = reach(deviceId, ["light", "plug"]);
            found.on = on;
            return Object.assign({}, found);
        },
        setThermostat({ deviceId, targetCelsius }) {
            if (!(targetCelsius >= 5 && targetCelsius <= 30) || targetCelsius * 2 % 1 !== 0) throw new Error("The temperature must be from 5 to 30 in steps of 0.5");
            const found = reach(deviceId, ["thermostat"]);
            found.targetCelsius = targetCelsius;
            return Object.assign({}, found);
        },
    };
}
