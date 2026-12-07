# Bulko for Zapier

Zapier integration for [Bulko](https://bulko.io/?utm_source=zapier&utm_medium=integration), a cold email platform with an SMTP relay, a campaign API, reply tracking and email verification.

Authentication: API key (create one in Bulko under Account, API keys). The key is sent as `Authorization: Bearer bulko_live_...`.
API reference: https://bulko.io/api/v1/openapi.yaml

## Triggers
- **New Reply**: a reply or bounce notice arrives for one of your campaigns (optional status filter). Polling.
- **New Suppressed Address**: an address is added to your suppression list (unsubscribe, hard bounce, complaint). Polling.

## Actions
- **Add Subscribers to List**: add one or many addresses to a subscriber list (by name or ID).
- **Launch Campaign**: create and queue a campaign. Requires the explicit "Confirm Permission to Email" safeguard; nothing is sent otherwise. Sending is subject to the [Acceptable Use Policy](https://bulko.io/en/acceptable-use/).
- **Verify Email Address**: real-time check, 1 verification credit.
- **Get Account Balance**: email, verification and AI credits.

## Searches
- **Find Campaign Stats** by campaign ID.
- **Find Suppression Status** for an address.

## Development
```
npm install
npm test            # unit tests (mocha + nock)
npx zapier-platform validate   # needs Node 22+
npx zapier-platform push
```

MIT license.
