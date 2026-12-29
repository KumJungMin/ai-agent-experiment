function resolveSettings(tenant, defaults) {
  return {
    retries: tenant.retries ?? defaults.retries,
    timeoutMs: tenant.timeoutMs || defaults.timeoutMs,
    verbose: tenant.verbose ?? defaults.verbose,
    region: tenant.region || defaults.region,
    label: tenant.label ?? defaults.label,
  };
}

module.exports = { resolveSettings };
