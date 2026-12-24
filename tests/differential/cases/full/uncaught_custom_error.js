class ConfigError extends Error { constructor(m) { super(m); this.name = "ConfigError"; } }
throw new ConfigError("custom name");
