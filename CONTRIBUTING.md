# Contributing to Daloy

Try the example in the README and search open issues before opening a new one. Describe a concrete user task and a reproducible failure with fictional records. Discuss substantial changes before coding.

Fork the repository and use a focused branch. Run `npm run check`, then `npm start`. Exercise the changed flow with touch, keyboard, narrow screens, reduced motion and a disconnected network. Add a regression test for each behavior or authorization change. For a shell change, update the service worker cache version and asset list.

Submit a focused pull request with screenshots when helpful, test results, limitations and credit for actual contributors. Request review and resolve feedback. Keep personal data, private assets, secrets, restricted branding and unrelated changes out of the diff. Contributions must be compatible with MIT and include notices for any third-party work.

## Cover demand corrections, duplicate updates and cancellations

Replay a fictional facility’s demand after a retry, partial fulfillment and cancellation. The model stores the current unit count, so an identical retry must leave one entry for that facility and group.

Run just this scenario from the repository root with Node.js 24 or newer.

```sh
node --test test/demand-replay.test.js
```

Add a correction for a different group at the same facility and verify both records after a reload. Run `npm run check` before submitting a change.

Use [Discussions](https://github.com/GilboyJohn/blood-donor-network/discussions) for questions about expected behavior. For a reproducible bug, include your Node.js version, the smallest failing example and the result you expected. Keep fixtures synthetic. Do not include donor, patient or hospital records. No partner connection is needed.
