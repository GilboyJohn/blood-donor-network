# Facility demand v1

This contract is for the local Node sandbox. No partner system is connected. Use fictional data only.

## Send one snapshot

1. Start [shared evaluation](../README.md#shared-evaluation). Assign a key to just one facility. Keep the key in the environment variable `FACILITY_KEY`.
2. Copy [the fictional example](../examples/demand-v1.json) outside the repository. Its timestamps are deliberately historical. For a local trial set `issuedAt` to the current UTC instant and `expiresAt` to a later instant.
3. Run `node examples/import-demand.js path/to/copy.json`. The importer signs in, posts a `facility-demand` action with the current workspace revision and signs out. The [older manual example](../examples/demand.json) has no version or automatic expiry.

| Required field | Meaning |
| --- | --- |
| `version` | Integer 1 |
| `facility`, `group` | Existing facility code and exact group label in Daloy, including the Unicode minus sign where used |
| `sequence` | Increasing positive safe integer per facility and group |
| `status` | `active` or `cancelled` |
| `requested`, `fulfilled` | Total requested from 1 to 999 and fulfilled from 0 to the requested total, both integers |
| `urgency` | Routine, Priority or Urgent |
| `issuedAt`, `expiresAt` | UTC timestamps with milliseconds and a trailing Z. Start at or before server time, end after start. |

Unknown fields fail validation. No recipient, free text, case number or donor identifier belongs in a request. An update changes facility demand only. Staff still decide whether to send a matching in-app alert.

## Reconnect or correct a count

Keep the newest complete snapshot per facility and group in the sending system. Retry a lost response or HTTP 409 by rerunning the importer with the same snapshot and a fresh workspace revision. An exact retry makes no second write. Correct a count with a higher sequence and an equal or later issue time. A sequence gap is allowed because snapshots contain totals. Do not retry rejected validation or authorization errors unchanged.

Expired open requests drop out on the next successful idle refresh. Offline displays may be stale. Expired requests cannot be broadcast. Cancellations and complete fulfillment close the request even when received late. The latest sequence remains recorded after closure and after staff manually replace a request. A new valid snapshot supersedes the manual edit.
