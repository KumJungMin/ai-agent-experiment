# On-call
The primary answers pages within ten minutes, the secondary within thirty. Shifts change on Monday at 11:00 KST with a short handover call.
Severity 1: customers cannot sign in or pay. Open a bridge, page the incident lead, post updates every 20 minutes.
Severity 2: a feature is degraded for many customers. Fix within the working day.
Severity 3: everything else. File a ticket.
Common pages: queue depth above 5000 usually follows a partner outage; check the partner status page before scaling. Disk usage above 85% on the log nodes is handled by lowering retention to seven days. Certificate warnings start 21 days before expiry and are resolved by re-running the renewal job.
After an incident, write the timeline while it is fresh. The review is blameless and happens within five working days. Action items get an owner and a date. Compensation for night pages is entered in the HR tool by the end of the month.
