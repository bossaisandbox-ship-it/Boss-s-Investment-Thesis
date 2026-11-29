# When AI Can Act: The Finance Action Gate

An investment thesis on AI security and AI evaluation for a seed or Series A investment committee, published as a static website. Author: Aitthisak “Boss” Promthanaphat. Research cutoff: November 28, 2026.

The site is plain HTML, CSS and vanilla JavaScript modules. It has no build step, no backend, no API keys, no login, no analytics, and no external scripts. Fonts (Schibsted Grotesk and IBM Plex Mono, both under the SIL Open Font License) are bundled in `fonts/`, so nothing loads from a third-party server.

## Pages

All navigation is hash-based (`#/memo`, `#/layers`, `#/sources/S07`), so links work at a domain root and under a repository subpath.

| Route | Content |
|---|---|
| `#/` | Overview: headline, animated Fig. 1 review-gate illustration, abundance and scarcity, who captures value, strongest evidence, largest unresolved assumption, the call, interactive 3D stack with action trace, index of interactive tools |
| `#/memo` | One-page IC memo (prints to one page plus a reference page) |
| `#/lens` | Abundance and scarcity: four candidate scarcities tested |
| `#/layers` | Eight-layer tech stack, who holds each layer, filterable landscape |
| `#/opportunities` | Opportunity and call for each layer |
| `#/workflow` | Supplier bank change, two failure cases, second workflow, bottleneck tool |
| `#/evaluation` | Evaluation methods, numerical example, when labels become a moat |
| `#/money` | Buyer map for the leading security and evaluation opportunities |
| `#/model` | Market-sizing calculator, scenario and sensitivity tables, stress test, bottleneck tool |
| `#/durability` | Pressure test, the pass case, three falsifiable predictions, regulatory dates |
| `#/diligence` | 30-day diligence plan and downgrade triggers |
| `#/sources` | 58 source records and the three evidence gaps that matter most |

## Where to edit

| File | What it holds |
|---|---|
| `data/content.js` | All thesis text. `[[S07]]` tokens become numbered citations. |
| `data/sources.js` | Source records (publisher, title, date, access date, kind, exact claim supported) and evidence gaps |
| `data/layers.js` | The eight layers and the opportunity text for each |
| `data/landscape.js` | Companies, with documented capability, vendor claim and verified adoption kept separate |
| `data/workflow.js` | Worked-example steps and the two failure cases |
| `data/trace.js` | Layer-by-layer trace of Case A and Case B for the 3D stack |
| `data/model.js` | Calculator inputs, presets, venture math, stress levers, decision rules, bottleneck defaults |
| `js/math.js` | Pure calculation functions (no DOM) |
| `js/app.js`, `js/tools.js`, `js/explorers.js`, `js/util.js` | Router, page rendering and interactive tools |
| `js/fig1.js` | Fig. 1 animation on the overview (seeded, so every replay is identical; static under reduced motion) |
| `js/stack3d.js` | 3D stack built with CSS 3D transforms (no libraries): drag or button rotation, layer selection, action trace |
| `css/site.css` | Dark editorial design (palette, type, layout), including the print layout that puts the memo on white paper |
| `fonts/` | Self-hosted Latin and Latin Extended subsets of Schibsted Grotesk and IBM Plex Mono (SIL Open Font License) |

## Preview locally

ES modules do not load from `file://`, so serve the folder over HTTP. From the project folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

To check that everything works under a repository subpath (as on GitHub Pages), serve the parent folder instead and open the subfolder:

```bash
cd ..
python3 -m http.server 8000
# open http://localhost:8000/thesis-site/
```

To re-run the model cross-check (Node 18 or later):

```bash
node tools/check-math.mjs
```

## Deploy on GitHub Pages

These steps follow GitHub's documentation for publishing from a branch ([Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), accessed 2026-11-28).

1. Create a repository, for example `<YOUR-GITHUB-USERNAME>/<YOUR-REPO-NAME>`.
2. Put the contents of this folder at the repository root (`index.html` must be at the root), commit, and push to `main`. The empty `.nojekyll` file stops Jekyll from processing the site.
3. On GitHub, open the repository, then **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Choose branch **`main`** and folder **`/ (root)`**, then **Save**.
6. After the deployment finishes, the site is at `https://<YOUR-GITHUB-USERNAME>.github.io/<YOUR-REPO-NAME>/`.

If you prefer to keep the site in a `/docs` folder, move these files into `docs/` and choose folder `/docs` in step 5. All asset paths are relative, so no path changes are needed for the subpath.

## Deploy on Vercel

These settings follow Vercel's build configuration documentation ([Configure a build](https://vercel.com/docs/builds/configure-a-build), accessed 2026-11-28). With the **Other** preset and no `public` folder, Vercel serves files from the project root.

1. Push the repository to GitHub (steps 1 and 2 above).
2. In Vercel, choose **Add New → Project** and import `<YOUR-GITHUB-USERNAME>/<YOUR-REPO-NAME>`.
3. **Framework Preset:** `Other`.
4. **Root Directory:** `./` (the folder that contains `index.html`).
5. **Build Command:** leave empty (override it to empty if Vercel fills one in). **Output Directory:** leave as default, which is the root here. **Install Command:** leave empty.
6. Deploy. The site is served at `https://<YOUR-PROJECT-NAME>.vercel.app/`.

No environment variables are needed.

## Evidence conventions

- Every material factual claim carries a numbered citation linking to a source record; the record states the exact claim it supports and the access date (2026-11-28).
- Sources are labelled as observed fact, vendor-reported claim, estimate or forecast, documentation, or research, and as primary or secondary.
- My own conclusions are marked **Judgment**.
- In the landscape, a marketplace listing is treated as availability, and a customer logo is never treated as revenue, renewal or production scale.
- Worked examples are hypothetical. No interviews were conducted; the diligence page is a plan.
- Calculator inputs are labelled **Sourced** (with a citation) or **Assumption** (with a note on how to validate it).

## Known limits

- Some secondary sources (for example the IC3 summaries) should be checked against the primary PDF before external use.
- Nacha pages give two dates for Phase 2 (June 19 and June 22, 2026); confirm the operative date.
- ACV, adoption and the eligible-account filter are assumptions; see evidence gaps on the Sources page.
