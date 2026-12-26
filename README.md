<p align="center"><img src="public/icon-192.png" width="68" height="68" alt=""></p>
<h1 align="center">Daloy</h1>
<p align="center"><strong>Coordinate blood drives, see requests by facility and follow a donation through an anonymous impact update.</strong></p>
<p align="center"><a href="https://blood.tedxlanang.com">Open staging</a> · <a href="#quickstart">Quickstart</a> · <a href="https://github.com/GilboyJohn/blood-donor-network/releases/latest">Latest release</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
<p align="center"><img src="https://github.com/GilboyJohn/blood-donor-network/actions/workflows/verify.yml/badge.svg" alt="Verification status"> <img src="https://img.shields.io/badge/Node.js-24%2B-265c48" alt="Node 24 or newer"> <img src="https://img.shields.io/badge/license-MIT-205781" alt="MIT license"></p>
<p align="center"><img src="docs/preview.png" width="960" alt="Daloy showing demand map with fictional records"></p>

A **Maskariño Foundation Incorporated** project. This early release is for evaluation with fictional records only.

## Quickstart

Use Node.js 24 or newer. There are no runtime packages to install.

```sh
git clone https://github.com/GilboyJohn/blood-donor-network.git
cd blood-donor-network
npm run check
npm start
```

Open [the local app](http://127.0.0.1:4182). You can also extract the release ZIP and run the last two commands in its folder. Node may show an experimental SQLite warning.

## Try the workflow

Choose **Sign in → Create account** and save your recovery code. Use fictional information only. The [operator guide](docs/OPERATIONS.md) explains local administrator setup and approval of role requests.

Create a donor ID, register for a drive and show the check-in reference to a coordinator assigned to that facility. Use separate browser profiles for each role. Record a fictional donation and a staff review date, then confirm an anonymous impact update. Check the donor’s **Impact** page.

## Install and navigate

Choose a demand marker or filter the request list by blood type and urgency. The partner desk includes facility and visit filters for check-in and impact confirmation.

Choose **Install** in the header for installation or browser instructions. A phone uses bottom navigation with the same destinations as desktop. The PWA can open its offline screen without a connection. Shared records require connectivity.

Administrators can use **Account → Manage access** to find requests, review assigned roles, manage suspensions and inspect the activity log.

## Shared evaluation

The default server uses SQLite. Cloudflare Pages uses a separate D1 database with the same API. Sign in on a second device to continue. The installable PWA caches the application shell. Account data and shared updates require connectivity. Set `DEMO=1` on a separate local origin for a browser-only walkthrough with sample administrator access.

This is an operations sandbox. It has no live hospital, blood bank or Red Cross feed, medical screening, external messaging or real emergency dispatch. Demand uses illustrative facility positions. Shared views refresh every 15 seconds while open and idle. A review date is a reminder only. No patient name or recipient identifier is requested.

## Contributing

Read the [workflow research](replica/recon.md), [feature matrix](replica/features.csv), [contributing guide](CONTRIBUTING.md) and [security policy](SECURITY.md). A [sample facility import](examples/import-demand.js) uses a fictional request. See [release notes](CHANGELOG.md) for changes.

## License

Original code and artwork are available under the [MIT license](LICENSE). Bundled fonts use the SIL Open Font License. Lucide icons retain their upstream licenses. See [third-party notices](NOTICE.md). No agency, partner or chapter endorsement is implied.
