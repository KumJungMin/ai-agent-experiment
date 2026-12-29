# Tenant settings
Tenants override the defaults on the admin page. A setting that was never touched is absent or null and falls back to the default.
| Setting | Notes |
|---|---|
| retries | 0 to 10. 0 turns retries off. |
| timeoutMs | 100 to 60000. The admin page stores 0 when the field is cleared, which means "use the default". |
| verbose | true or false. |
| region | Region code. The admin page stores an empty string for "same as default". |
| label | Shown in the header. An empty string hides it. |
Changes are picked up within a minute. Defaults are owned by the platform team.
