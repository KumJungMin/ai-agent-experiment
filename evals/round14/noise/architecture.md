# Architecture overview
Browser and mobile clients talk to an edge gateway, which terminates TLS, authenticates the session and forwards requests to one of four services: accounts, catalog, orders and reporting. Services own their tables and exchange events through a log with seven days of retention. Consumers must be idempotent because delivery is at least once.
Reporting builds read models from events and may lag by up to a minute. Large files are written to object storage and handed out as signed links that expire after an hour.
Shared packages live in packages/ and are published to the internal registry with every release. They must not import from services. Background jobs run on a separate pool so that a burst of work does not slow down requests; each job type has its own concurrency setting.
Observability: every request carries a trace id. Logs are structured JSON, metrics are scraped every 15 seconds, and traces are sampled at 5% except for errors, which are always kept.
