<p align="center"><img src="public/icon-192.png" width="68" height="68" alt=""></p>
<h1 align="center">Daloy</h1>
<p align="center"><strong>Coordinate blood drives, see requests by facility and follow a donation through an anonymous impact update.</strong></p>
<p align="center"><a href="https://blood.tedxlanang.com">Open the demo</a> · <a href="#quickstart">Quickstart</a> · <a href="https://github.com/GilboyJohn/blood-donor-network/releases/latest">Latest release</a> · <a href="CONTRIBUTING.md">Contribute</a></p>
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

Open **Drives** and register at the waterfront. In **Partners**, check in the sample donor and record a collection with a later staff review date. Confirm use and open **Impact**. Try an urgent broadcast with an opted-in donor and compare with alerts turned off.

The public demo is isolated to this browser. **Demo → Reset demo data** clears the example records and preferences. Use your browser’s install menu to add the PWA to your home screen. Once cached, the demo shell works offline.

## Shared evaluation

The optional server provides a central SQLite workspace, server-side permissions, scoped data and revision checks. API responses stay out of the service worker cache. See the [operator guide](docs/OPERATIONS.md) for configuration, storage and data boundaries.

This is an operations sandbox. It has no live hospital, blood bank or Red Cross feed, medical screening, external messaging or real emergency dispatch. Demand uses illustrative facility positions. Shared views refresh every five seconds while open and idle. A review date is a reminder only. No patient name or recipient identifier is requested.

## Contributing

Read the [workflow research](replica/recon.md), [feature matrix](replica/features.csv), [contributing guide](CONTRIBUTING.md) and [security policy](SECURITY.md). A [sample facility import](examples/import-demand.js) uses a fictional request. See [release notes](CHANGELOG.md) for changes.

## License

Original code and artwork are available under the [MIT license](LICENSE). Bundled fonts use the SIL Open Font License. Lucide icons retain their upstream licenses. See [third-party notices](NOTICE.md). No agency, partner or chapter endorsement is implied.
