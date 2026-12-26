# Physics Intuition Simulator

A mobile-first static web app that builds physics intuition through a **predict → observe → debrief** loop. Students commit to a qualitative prediction, then watch a real-time simulation with velocity/acceleration vectors, strobe dots, and ghost comparison runs, then get misconception-targeted feedback.

The full product spec is in [coding_agent_prompt_physics_intuition_simulator.md](coding_agent_prompt_physics_intuition_simulator.md).

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script                                  | Purpose                                                                                      |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| `npm run dev`                           | Vite dev server                                                                              |
| `npm run build`                         | Typecheck + production build to `dist/`                                                      |
| `npm run preview`                       | Serve the production build                                                                   |
| `npm test`                              | Unit, physics, content-validation and component tests (Vitest)                               |
| `npm run test:e2e`                      | Playwright smoke tests at 375px and 430px (run `npx playwright install chromium` once first) |
| `npm run lint` / `typecheck` / `format` | Code quality                                                                                 |
| `node scripts/generate-icons.mjs`       | Re-render PWA PNG icons from `public/icons/icon.svg`                                         |

## Architecture

```
src/
  engine/     Pure TS physics core: integrators, fixed-timestep runner, recorder, headless simulate()
  render/     Canvas helpers: camera (world↔screen, HiDPI), arrows/dots/rulers/graphs, theme
  templates/  One folder per simulation template (physics model + renderer), plus the registry
  content/    Curriculum data (topics/questions, bilingual), schema, locale helpers, validator, praise lines
  game/       Pure logic: prediction-loop state machine, scoring and aggregation
  state/      Zustand stores persisted to localStorage: progress (versioned) and locale
  ui/         React: app shell, screens, controls, prediction/debrief cards, simulation bridge
```

- **Dependencies point downward.** `engine/render/game/content` never import React or app state, and ESLint enforces it.
- **Determinism.** Physics runs at a fixed 1/240 s step, independent of frame rate, with frame time capped at 0.1 s. Rendering stops when a run ends or the tab is hidden.
- **Content is data.** Adding questions means editing `src/content/`. CI validates it against the template registry. See [docs/ADDING_CONTENT.md](docs/ADDING_CONTENT.md).
- **Answer keys are tested.** Template physics tests assert the behaviour each "correct" option claims.
- **Languages.** Hebrew (default, RTL) and English. Content strings are `{ en, he }` objects (`src/content/locale.ts`). UI chrome strings are in `src/ui/i18n/strings.ts`. The locale is persisted by `src/state/localeStore.ts`, separately from progress. The simulation figure and its legend stay English and LTR.
- **Routing.** Hash routing (`/#/topic/...`) so deep links work on GitHub Pages.

## Deployment

The GitHub Actions workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) deploys `main` to GitHub Pages, building with `BASE_PATH=/<repo-name>/`. Before the first deploy, enable it once under **Settings → Pages → Source: GitHub Actions**. CI ([ci.yml](.github/workflows/ci.yml)) runs lint, format check, typecheck, tests, build, and the Playwright smoke tests.

### Aggregate analytics

Add the published site to [Umami](https://docs.umami.is/docs/collect-data). In GitHub under **Settings → Secrets and variables → Actions → Variables**, set `VITE_UMAMI_SCRIPT_URL` to the script's `src` and `VITE_UMAMI_WEBSITE_ID` to its `data-website-id`. Redeploy with the **Deploy to GitHub Pages** workflow. Both values are public tracker configuration. Analytics stays off until both are set.

- **Visits.** Umami's Overview shows visit sessions and pageviews. The app sends one pageview per full load, including reloads, while navigation inside the app stays within that pageview.
- **Question success.** Under **Events**, filter `first-prediction` by `topicId` and `questionId`, and optionally by `partId`. In **Properties**, use the `result` counts to divide correct predictions by all recorded predictions. Each unsolved part contributes its first submission each time it is opened. In-place retries and replays of already solved parts are excluded.
- **PWA installs.** `pwa-first-standalone-launch` estimates how many app installs have been opened, once per browser storage profile. `pwa-install-signal` counts browser-reported install signals where supported. The two counts can overlap.

The app sends question IDs and correctness without names, emails, student IDs, or answer selections. Umami groups visits using its [standard session handling](https://docs.umami.is/docs/sessions). Reports start after analytics is enabled.

## Status

- ✅ Infrastructure: engine, renderer, prediction loop, scoring, persistence, Hebrew/English.
- ✅ All eight 1D templates: `vertical-throw`, `two-cars-chase`, `cart-1d-vectors`, `strobe-runner`, `free-fall-pair`, `vacuum-tube-drag`, `glider-vt-graph`, `valley-track-race`.
- ✅ Two 2D templates for the thrown-stone-to-orbit pair: `sideways-throw` (cliff, real time) and `newtons-cannon` (round Earth, inverse-square gravity, time sped up 1000×).
- ✅ Topic 1 (1D Kinematics), Questions 1–10 from spec §6, plus Questions 11–12 (from a sideways throw to an orbit), in both languages. Every answer key is checked by headless physics tests.

| #   | Question                            | Template            |
| --- | ----------------------------------- | ------------------- |
| 1   | Stone thrown upward                 | `vertical-throw`    |
| 2   | Two cars passing                    | `two-cars-chase`    |
| 3   | Speeding up vs. slowing down        | `cart-1d-vectors`   |
| 4   | Strobe dot spacing                  | `strobe-runner`     |
| 5   | Dropped vs. thrown downward         | `free-fall-pair`    |
| 6   | Doubling the launch speed           | `vertical-throw`    |
| 7   | Chasing a departing bus             | `two-cars-chase`    |
| 8   | Heavy vs. light, with/without air   | `vacuum-tube-drag`  |
| 9   | Reading a v(t) line                 | `glider-vt-graph`   |
| 10  | The valley track race               | `valley-track-race` |
| 11  | Thrown sideways                     | `sideways-throw`    |
| 12  | Newton's cannon: why the Moon falls | `newtons-cannon`    |
