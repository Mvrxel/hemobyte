interface Device {
  id: string;
  /** The name that the people in the house gave it, such as "Bedside lamp left". */
  name: string;
  room: string;
  /** "plug" is a switchable socket; its name says what is plugged in. "thermostat" is the valve on a radiator. */
  type: "light" | "plug" | "thermostat" | "blind" | "motion_sensor" | "door_sensor";
  /** Lights and plugs: true if switched on. Null for all other types. */
  on: boolean | null;
  /** Thermostats: the temperature it heats to, in degrees Celsius. Null for all other types. */
  targetCelsius: number | null;
  /** Thermostats and motion sensors: the temperature in the room, in degrees Celsius. Null for all other types. */
  measuredCelsius: number | null;
  /** 0 to 100, null for devices that run on mains power. */
  batteryPercent: number | null;
  /** When the hub last heard from the device, ISO time in UTC. */
  lastSeenAt: string;
}

declare const tools: {
  /** Lists all devices in the house with their current state, sorted by room, 20 per page. */
  listDevices(input: { page?: number }): Promise<{ devices: Device[]; nextPage: number | null }>;

  /**
   * Switches a light or a plug on or off and returns the new state.
   * Throws "Hub busy, please try again" if the hub has too much to do at that moment; the same command normally works on the next try or the one after.
   * Throws "Device not reachable" if the device does not answer, for example because it has no power or an empty battery. Trying again does not help then.
   */
  switchDevice(input: { deviceId: string; on: boolean }): Promise<Device>;

  /** Sets the temperature a thermostat heats to, from 5 to 30 degrees in steps of 0.5, and returns the new state. Throws the same errors as `switchDevice`. */
  setThermostat(input: { deviceId: string; targetCelsius: number }): Promise<Device>;
};
