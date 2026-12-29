# Orders API
GET /orders returns `items` and `nextCursor`. `limit` is 1 to 100. Pass `nextCursor` back as `cursor` to get the next page; null means there are no more orders.
Orders are listed newest first; orders with equal createdAt are listed by id, highest first (plain string comparison). Paging through the list returns every order exactly once.
Clients treat the cursor as opaque. The mobile app up to 3.1 builds its own cursor from the createdAt of the last order it has stored; such a cursor returns the orders strictly older than it. About a fifth of the traffic still comes from those versions.
Order ids look like o-0042 and contain letters, digits and hyphens. createdAt is an ISO 8601 UTC string.
Rate limit: 60 requests per minute and client.
