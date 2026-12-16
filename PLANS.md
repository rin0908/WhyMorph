# WhyMorph Execution Plan

## Goal

Create a data-driven educational app that turns a free learning theme into an interactive cause-and-effect simulation, with a protected volcano MVP and a complete rain-and-lightning experience.

## 2026-12-16 · OSS maintenance

- [x] Make text and image models configurable at runtime and allow image-free generation.
- [x] Validate and execute the scenario before allocating an image request.
- [x] Add a one-variable storm comparison and an offline, single-file classroom demo.
- [x] Refresh dependencies, test the SDK with mocked network responses and add GitHub Actions checks.
- [x] Document installation, scientific assumptions, limitations and contribution paths.
- [x] Compare live solar-panel experiments, sources and generated images on the old and new releases.
- [ ] Evaluate quality, latency and cost across a larger set of classroom topics.
- [ ] Publish the reviewed changes to GitHub and check the hosted workflow.
- [x] Verify scenario and image generation on the published site.

## Build Week milestones (historical)

- [x] Verify environment and deployment target
- [x] Create Sites/Vinext project scaffold
- [x] Define a safe declarative scenario schema
- [x] Render the local volcano scenario
- [x] Implement variable controls and derived state
- [x] Implement alerts, eruption, mission, success/failure, and reset
- [x] Integrate GPT-5.6 Responses API securely
- [x] Validate generated scenarios before execution
- [x] Add honest error handling and local fallback
- [x] Apply the approved WhyMorph name and final OG image
- [x] Pass unit tests, typecheck, production build, and HTTP smoke tests
- [x] Configure `OPENAI_API_KEY` in the active runtime
- [x] Verify one live GPT-5.6 generation
- [x] Make threshold events promote the displayed alert to level 5
- [x] Add GPT answers, Web-search sources, assumptions, and confidence
- [x] Add GPT Image 2 photorealistic before/result visuals with safe fallback
- [x] Deploy and verify the public URL
- [x] Publish the GitHub repository
- [x] Add the local spider-thread airplane experience without changing the volcano engine
- [x] Implement five bounded variables and four deterministic outcome states
- [x] Animate actual airplane movement and visible thread separation
- [x] Verify all four states and mobile width in a browser
- [x] Add regression tests and document the educational model limits
- [x] Deploy and verify the spider-thread airplane update
- [x] Audit the published spider-thread model, Git history, saved assets, formulas, and image rights
- [x] Preserve the pre-audit state on `codex/spider-pre-science-audit`
- [x] Replace the 200 kg / arbitrary-distance model with a nine-input SI force and tensile-strength model
- [x] Make attachment failure and then thread rupture the safety gates, and prohibit aircraft movement below the required safe thread count
- [x] Separate attachment-efficiency zero from thread rupture as a non-moving fixed-point failure state
- [x] Replace the toy inline SVG with an attributed CC BY-SA 4.0 ground-taxi photograph and isolate the aircraft region in an inline SVG mask
- [x] Add visible thread bundles, exact counts, calculation details, sources, assumptions, and the required disclaimer
- [x] Complete full build and browser regression checks for the science-audited version
- [x] Create the `before-rain-lightning` recovery tag and isolated feature branch
- [x] Add a deterministic three-input, seven-derived-value rain-and-lightning model
- [x] Implement sunny, forming cloud, developing cloud, rain, heavy rain, thundercloud, and lightning states
- [x] Add responsive CSS weather animation, visible charge separation, relative potential meter, and reduced-motion behavior
- [x] Remove the spider-thread airplane experience from the public shell while preserving its development code
- [x] Verify all rain/lightning states and the protected volcano flow in a browser
- [x] Pass typecheck, full tests, lint, and production build locally
- [ ] Obtain user approval before pushing or deploying the rain-and-lightning version
- [ ] Complete event and Devpost submission

## 2026-07-21 scope correction

The first spider-thread implementation was audited and found unsuitable for a real passenger-aircraft claim. Its 200 kg model, direct per-thread force input, 3-second distance, 0.75 m state threshold, and simple aircraft SVG are retained only in Git history. The active work uses an actual 737-8 mass reference, material cross-section and tensile-strength calculations, a safety factor, attachment efficiency, and a licensed photograph. Volcano and the generic GPT scenario path remain outside the edit boundary. No deployment is permitted until the user reviews the local result.

## 2026-07-22 scope correction

The spider-thread airplane experience is no longer part of the public product surface. Its audited code and licensed asset remain for development reference, but the active shell does not import, render, link, or describe it. The second public local experience is now a deterministic rain-and-lightning lab. It uses only water vapor, atmospheric instability, and updraft as direct inputs; cloud growth, precipitation, ice phase, charge separation, and lightning potential remain calculated values. Volcano calculation files, thresholds, defaults, assets, and tests stay unchanged from `before-rain-lightning`. Push and Sites deployment remain blocked until the user explicitly approves publication.

## Time gates

- 14:15 App boots with volcano sample
- 14:45 Simulation interactions work
- 15:10 GPT-5.6 core integration works
- 15:30 Feature freeze
- 15:45 Public URL verified
- 16:05 Submission ready
- 16:15 Deadline

## Out of scope today

- User accounts
- Database or persistence
- 3D graphics
- Per-slider API image regeneration
- Social features
- Time-based or probabilistic physical models

