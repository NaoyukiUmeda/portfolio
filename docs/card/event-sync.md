# Event synchronization

## Public contract

- Endpoint: `https://naoyuki-card-events.naonet-dorahhe.workers.dev/events`
- Fixed source: D1 `relation_log_crm`, `social_events`, workspace `nao`.
- Included: `scheduled` events dated today or later in Asia/Tokyo, up to 100, sorted by date/time/title.
- Output: title, date, start time, venue, and the constant status label. No IDs, guests, contact records, addresses, notes, capacity, fees or payment records.
- No request parameter can change the workspace, SQL or projection. No write operations. D1 bindings themselves are not read-only permissions; the deployed code performs a fixed SELECT.
- `GET /events` and `HEAD /events`; supported-origin CORS preflight. JSON, `no-store`, `nosniff`, `noindex`.

## Website behavior

- Fetch on page load, every 60 seconds while visible, on visibility return and network reconnection.
- Fetch omits credentials and bypasses cache; abort after 10 seconds.
- Changes, cancellation, completion and deletion are reflected on the next successful request without republishing the website.
- Each event expires after its JST calendar day. Unknown times and locations are labeled as unconfirmed.
- Errors clear prior rows and show a LINE inquiry message, avoiding stale cancelled events.
- JavaScript-disabled browsers receive a LINE inquiry message; no dated snapshot is embedded in live mode.
- `scheduled` is the publication criterion. Marking an event scheduled in this workspace makes its title/date/time/venue public; planning, completed and cancelled events are excluded.

## Deployment

1. Deploy `workers/public-events/index.mjs` as `naoyuki-card-events`.
2. Set `EVENT_WORKSPACE=nao` and `ALLOWED_ORIGINS` to the website origin (plus local QA origin in this preview).
3. Connect `EVENTS_DB` to `relation_log_crm` only after the required confirmation for new sensitive-system access.
4. Build and upload the static website after the live endpoint returns the approved public projection.

State on 2026-12-10: Worker code and variables deployed; D1 connection pending confirmation. Website source is wired to the endpoint; live website remains on the previous snapshot until activation.

## Validation

27 unit tests pass, including fixed fields/workspace/JST date, invalid dates, non-GET rejection, generic DB failures, Worker execution context, polling updates, cancellation, failure cleanup, visibility pause and recovery. Preview build passes. Live integration acceptance follows the D1 connection.

The CRM service, its authentication and its existing deployment are unchanged.
