# Daloy releases

## 0.2.0 · Staging

- Choose a demand marker or filter the request list by blood type and urgency. The partner desk includes facility and visit filters for check-in and impact confirmation.
- Added a responsive access directory with a history of administrative decisions, PWA shortcuts, installation guidance and an offline retry screen.

- Added registration, sign-in, single-use recovery codes, approval of access requests and session revocation.
- Added a Pages Functions API backed by D1 and a matching local SQLite runtime. Shared evaluation is now the default.
- Donors own their ID, preferences, registrations and history. A coordinator manages one facility. Use only fictional aliases, check-in references and blood drive data. No recipient identity is collected.
- Start with a fresh database and archive previous key-based trials. See the operator guide.

## 0.1.0

Coordinate blood drives, see requests by facility and follow a donation through an anonymous impact update.

The first release includes Demand map, Drives, Donor ID, Impact, Partners, a local offline demo and an optional Node 24 shared evaluation server. Read the [operator guide](docs/OPERATIONS.md) before using shared mode.

This is an operations sandbox. It has no live hospital, blood bank or Red Cross feed, medical screening, external messaging or real emergency dispatch. Demand uses illustrative facility positions. Shared views refresh every five seconds while open and idle. A review date is a reminder only. No patient name or recipient identifier is requested.
