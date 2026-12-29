<p align="center"><img src="public/icon-192.png" width="84" height="84" alt=""></p>
<h1 align="center">Daloy</h1>
<p align="center"><strong>Explore blood requests, register for a drive and follow a donation to an anonymous update.</strong></p>

<p align="center">
  <a href="https://github.com/GilboyJohn/blood-donor-network/actions/workflows/verify.yml"><img src="https://github.com/GilboyJohn/blood-donor-network/actions/workflows/verify.yml/badge.svg" alt="Verification status"></a>
  <a href="#quickstart"><img src="https://img.shields.io/badge/Node.js-24%2B-265c48?style=flat-square" alt="Node.js 24 or newer"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-991538?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/GilboyJohn/blood-donor-network/stargazers"><img src="https://img.shields.io/github/stars/GilboyJohn/blood-donor-network?style=flat-square&amp;logo=github" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="https://blood.tedxlanang.com"><strong>Open the demo</strong></a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="#try-the-workflow">Try the workflow</a> ·
  <a href="https://github.com/GilboyJohn/blood-donor-network/releases/latest">Latest release</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="docs/preview.png"><img src="docs/preview.png" width="1000" alt="Daloy demand map with three sample facilities requesting 8, 4 and 3 units and a matching list by blood type."></a><br>
  <sub>Three fictional facilities request 15 units in the demo. Filter by blood type to narrow the map and list.</sub>
</p>

## What Daloy does

Donors can register for sample drives and see their donation history. Partner staff can update demand, check in a registered donor and confirm that a donation was used.

Daloy is a **Maskariño Foundation Incorporated** project maintained by [Gilbert John Maskarino](https://github.com/GilboyJohn). This early release is for evaluation with fictional records only.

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

### Compare upcoming drives

Choose **Drives** to compare dates and facilities before you register for a sample event.

<p align="center">
  <a href="docs/navigation-feedback.png"><img src="docs/navigation-feedback.png" width="310" alt="Daloy highlights Drives above two sample events at Harbor Community Hospital and Ridge Blood Center."></a><br>
  <sub>Compare the Waterfront blood drive and North park mobile clinic in one view.</sub>
</p>

Switch sections with a tap or use **Tab** and **Enter**. The selected icon lifts slightly while its label stays in place. With reduced motion enabled, the icon stays still. The underline marks the current section and the focus ring follows the keyboard.

### Follow a waterfront drive registration

Choose **Drives** and register for **Waterfront blood drive**. Open **Partners** and find **D-1038** with the status **Registered**.

<p align="center">
  <a href="docs/partner-check-in.png"><img src="docs/partner-check-in.png" width="800" alt="Partner desk showing the registered waterfront donor, a Check in button and separate facility requests."></a><br>
  <sub>The check-in queue pairs each donor code with its drive. The queue also shows earlier donation stages.</sub>
</p>

1. Choose **Check in**, then **Record donation**. Set a review date later than the collection date and choose **Confirm collection**.
2. Use **Confirm use** on the waterfront entry, then confirm in the dialog. Open **Impact**. With fresh demo data, the timeline now shows two recorded donations and an anonymous update.
3. Try an urgent broadcast separately. Compare the in-app results for a matching donor with alerts on and off.

The screenshots show the local demo with fictional records. The [hosted demo](https://blood.tedxlanang.com) may run a newer build.
**Demo → Reset demo data** clears sample records and preferences in this browser. Use your browser’s install menu to add the app to your home screen. The demo shell works offline after caching.

## Shared evaluation

The optional server provides a central SQLite workspace, server-side permissions, scoped data and revision checks. API responses stay out of the service worker cache. See the [operator guide](docs/OPERATIONS.md) for configuration, storage and data boundaries.

This is an operations sandbox. It has no live hospital, blood bank or Red Cross feed, medical screening, external messaging or real emergency dispatch. Demand uses illustrative facility positions. Shared views refresh every five seconds while open and idle. A review date is a reminder only. No patient name or recipient identifier is requested.

### Replay a facility update locally

In the source checkout, run `node --test test/facility.test.js`. The fictional hospital requests eight units, reports three fulfilled and has five remaining. Replaying the same update leaves the workspace revision at one. The tests also simulate a lost connection, expiry and cancellation. See the [versioned facility contract](docs/facility.md) before trying the shared sandbox.

## Documentation

- [Operator guide](docs/OPERATIONS.md) · [Workflow research](replica/recon.md) · [Feature matrix](replica/features.csv)
- [Release notes](CHANGELOG.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)
- [Sample facility import](examples/import-demand.js) · [Fictional request](examples/demand.json)

## Contributing

Check whether the **Demand map** and the request list agree after filtering by blood type. If you spot a problem, [search existing reports](https://github.com/GilboyJohn/blood-donor-network/issues) before [opening an issue](https://github.com/GilboyJohn/blood-donor-network/issues/new/choose). Use fictional data only.

The [contributing guide](CONTRIBUTING.md) covers local checks, screenshots and review. Ask general questions in [Discussions](https://github.com/GilboyJohn/blood-donor-network/discussions). Report security concerns [privately](SECURITY.md).

## License

Original code and artwork are available under the [MIT license](LICENSE). Bundled fonts use the SIL Open Font License. Lucide icons retain their upstream licenses. See [third-party notices](NOTICE.md). No agency, partner or chapter endorsement is implied.
