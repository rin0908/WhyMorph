# Contributing to WhyMorph

You can help by improving a Japanese explanation, checking a scientific
assumption, testing keyboard controls, or fixing a bug. Issues and pull
requests are welcome in Japanese or English.

## Try a local experiment

Use Node.js 22.23 or a newer 22.x release to match [CI](.github/workflows/ci.yml).
The volcano and weather experiments and the automated checks work without an
API key.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. In the rain and lightning
experiment, set water vapor, instability, and updraft to `100 / 60 / 100`.
You should see heavy rain without lightning. Try `95 / 95 / 95` to see what
changes, then reset. These examples come from the [weather tests](tests/rain-lightning.test.ts).

## Report a problem

In a [new issue](https://github.com/rin0908/WhyMorph/issues/new), include the
experiment, slider values in order, steps from reset, and expected and actual
results. Mention the browser and device for display issues, or the commit and
`node -v` for local build failures. Remove personal data and credentials from
logs and screenshots.

## Send a change

- **Science.** Link a source for each changed claim. Identify any simplified
  weights or thresholds as teaching assumptions. Add a test on each side of
  a changed threshold in [tests](tests/). The [volcano](app/data/volcano.ts)
  and [weather](app/data/rain-lightning.ts) models live in separate files.
- **Interface.** Check keyboard operation, visible focus, reset, and a narrow
  screen. Make each result understandable with reduced motion enabled and
  without relying on color alone.
- **Generation.** Keep keys on the server. Validate generated data with the
  [scenario schema](app/lib/scenario-schema.ts) and use the [simulation
  engine](app/lib/simulation.ts). Never execute generated code. Mock external
  calls in automated tests.

Run the checks locally, then open a focused pull request describing the
learner-visible change and how you tested it.

```sh
npm run typecheck
npm test
npm run lint
npm run build
npm run demo
```

For changes to either built-in lab, open `out/WhyMorph.html` with the network disabled and check that the same actions still work.
