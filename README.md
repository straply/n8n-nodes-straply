# n8n-nodes-straply

[n8n](https://n8n.io) community node for the [Straply](https://straply.com) API: daily-fresh data
on 140M+ U.S. homes (50 states + DC). Search listings, look up any home by address, pull ZIP-level
market stats, and react to the daily change feed (new listings, price cuts, pending, sold) in your
workflows. Also usable as a tool by n8n AI agents.

## Use it to

- **Value a home**: get the value estimate, rent estimate, last sale and full price history for an address
- **Pull comps**: search recently sold homes within a radius of a property, filtered by beds, size and year built
- **Find listings**: homes for sale, pending, coming soon or for rent in a ZIP, city or radius, with price and size filters
- **Watch a market**: a daily feed of new listings, price cuts and increases, pending, sold and delisted homes in a ZIP or state
- **Size up a ZIP**: market stats such as active listings, median list price and sales in the last 12 months
- **Enrich your records**: match an address to a property with beds, baths, size, year built, lot, parcel number and MLS number

Coverage: 140M+ homes, all 50 states + DC, refreshed daily. Try it free for 7 days: https://straply.com/pricing

## Install

In n8n: **Settings → Community Nodes → Install**, enter `n8n-nodes-straply`.

## Credentials

Create a **Straply API** credential with your API key from
[straply.com/dashboard](https://straply.com/dashboard) (7-day trial at
[straply.com/pricing](https://straply.com/pricing)).

## Operations

| Resource | Operation | What it does |
|---|---|---|
| Property | Search | Homes by ZIP, city + state, or latitude/longitude + radius; filter by status, type, price, beds, baths, size, year built |
| Property | Get | Full record by Straply ID: price and tax history, value and rent estimates, MLS number |
| Property | Look Up by Address | Find a home by street address (with ZIP, or city + state) |
| Market | Get | Market statistics for a ZIP code |
| Change | Get Many | Recent changes in a ZIP or state: new listings, price cuts and increases, pending, sold, delisted |
| Change | Get Summary | Counts of each change type over the last N days |

Example: a daily Schedule Trigger → Straply *Change: Get Many* (ZIP 78704, types `new_listing,price_cut`)
→ Slack or email.

## Links

- API docs: https://straply.com/docs/getting-started/
- OpenAPI spec: https://straply.com/openapi.json
- Support: hello@straply.com

MIT licensed.
