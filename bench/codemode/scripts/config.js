async ({ app, environments }) => {
  // Merge the base config with each environment, validate it and save the rendered files
  const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  const deepMerge = (target, source) => {
    const output = { ...target };
    for (const [key, value] of Object.entries(source)) {
      output[key] = isObject(value) && isObject(output[key]) ? deepMerge(output[key], value) : value;
    }
    return output;
  };
  const interpolate = (value, variables) => {
    if (typeof value === "string") {
      return value.replace(/\$\{(\w+)\}/g, (whole, name) => variables[name] ?? whole);
    }
    if (Array.isArray(value)) return value.map((item) => interpolate(item, variables));
    if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, interpolate(v, variables)]));
    return value;
  };
  const flatten = (object, prefix = "") =>
    Object.entries(object).flatMap(([key, value]) => (isObject(value) ? flatten(value, `${prefix}${key}.`) : [[prefix + key, value]]));

  const base = await readConfig({ app, name: "base" });
  const report = {};
  for (const env of environments) {
    const [override, variables] = await Promise.all([readConfig({ app, name: env }), getVariables({ app, env })]);
    const config = interpolate(deepMerge(base, override), variables);
    const flat = flatten(config);
    const unresolved = flat.filter(([, value]) => typeof value === "string" && value.includes("${")).map(([key]) => key);
    const rendered = JSON.stringify(config, null, 2);
    const { version } = await writeConfig({ app, env, content: rendered });
    report[env] = { version, keys: flat.length, bytes: rendered.length, unresolved };
  }
  return report;
}
