# Solside handoff, December 18, 2026 (Denver)

## Workspace and rollback

The existing local Solside checkout started clean at 2c8635e on main with one worktree, three tracked files, a private address registry and a brand junction. No web or server project existed. Work is isolated on `handoff/local-baseline`. No remote, publication, funds, new account or game changes. Orca was unavailable. Local paths are in `.local/paths.md`.

[README](../README.md) has the launch commands and trust boundaries. Use `lane info solside` before starting. For rollback, verify the lane belongs to this session and stop it with `lane stop solside`. With a clean working tree, `git switch main` returns to the prior source. Retain the branch, staged original, ignored outputs and private inventory. There is no deployment or installation rollback.

## What changed

- Imported source, responsive assets, licenses and visual baselines to `apps/web`. Preserved the independent npm lock. Added hashed resources, source-only builds, loopback allowlist, strict content security policy, offline export, fallback tests, keyboard focus handling and user-started audio cleanup. Public access, domains, handle and provider links stay off.
- [DESIGN.md](../DESIGN.md) reconciles the earlier social choice with the supplied site. The source master matches the previous banner pixel for pixel despite differing hashes. The reference remains in review. Intentional changes include concept wording, text-only actions, removal of stray dollar signs, consistent spacing and larger labels. HWAN is the nearest gallery comparator for a large single object. The coupe sets the scene while the interactive phone starts farther down.
- Added read-only inventory and [identity preflight](../apps/launcher/verify.mjs), [local authority](../services/multiplayer/host.mjs), [synthetic phone ledger](../packages/economy/fixture.mjs), tests and a private root npm test harness. The public site imports none of these modules. The [research record](RESEARCH.md) compares all four leads, provider options and reusable Vicewire work.
- Added local operating notes in README, AGENTS and CLAUDE, and reconciled the supplied [design system](../apps/web/README.md), [runtime index](INSTALLATIONS.csv) and [benchmark sheet](BENCHMARKS.csv).

## Held phone follow-up

Use the [local phone preview](http://127.0.0.1:4173/phone/) and [instructions](../README.md#private-phone-preview). The original recording, measurements, private paths and QA images remain ignored. The existing installations, Vicewire sources, saves, startup actions and credentials were untouched. No runtime was selected. The [extension comparison](RESEARCH.md#phone-fit-and-extension-options-december-18-denver) covers the prior slot replacements and the independent phone-kit project. The next integration milestone would be a neutral utility with verified platform coverage, an isolated runtime and a physical controller.

The private player in `apps/phone` maps the design surface onto four measured corners for each decoded frame. `heavy py scripts/phone-track.py` exited 0 for one 1904 × 1040, 20 fps source. Frames 80–520 inclusive, 441 samples, anchor 310. Minimum 246 inlier landmarks. Worst per-frame median reprojection residual was 0.13 source pixels. This measures the fit of matched landmarks. The manually selected edge positions and motion synchronization have no independent accuracy measurement. Home holds the anchor so the captured focus ring cannot walk across the other icons. Original toggles the overlay. No controller polling until a standard pad is available. The three apps use shared demo content without account or provider actions.

December 18 checks after the update, all exit 0 on the Windows host described below.

- `node --check` across 17 JS modules, `heavy npm run build`, `heavy npm test` (static checks and 21 Node tests), `heavy npm run test:browser` (13 widths) and `heavy npm run test:qr`. The extracted tokens and sample rows leave the public CSS and JS hashes and resource totals unchanged.
- `heavy npm run test:phone` covered 320, 390, 768, 1280, 1440, 1920 and 2560, both framings of every measured quad, playback and loop, focus, receipts, review and return, simulated gamepad, pointer and touch, range requests and missing video or track. The isolated 690 × 1206 captures under `.local/phone/check` reserve the recorded status strip. Desktop and mobile Playwright also exercised the bezel, Trade and return to Wallet. No physical controller, installed game or connected transaction was tested.
- Full design checks passed for the study (`.design/review/2026-12-19T00-30-42-211Z`) and website (`.design/review/2026-12-19T00-29-08-745Z`). No locked findings. Inter stays from the supplied pick. The scanner's inline style was blocked and Chromium cancelled some byte ranges on seek. The ordinary browser flows decoded the clip and looped without console errors. The nearest gallery comparator is HWAN, with the original in-car clip as the composition reference. The single object is smaller at driving distance. Use Close-up to check details.
- Independent visual review found no material defects. Reduced the Home ring and softened the icons to match the original capture. The boundary review led to explicit missing-video coverage and checks for private references in emitted CSS and JS. Direct access is limited to the local machine, with no authentication between local processes.

For a phone-only rollback, stop the verified lane, preserve the working branch and use local revision `557dd1e` with a clean tree. That revision retains the previous public preview and simulations. Restart the lane there. No original game file needs restoring.

### Phone appearance correction, December 18

The first version at `6f32a7a` fit the glass corners but replaced every pixel below the status bar with a uniformly lit website panel. The owner found it looked pasted on. Retain the [new fit](../DESIGN.md#recorded-phone-study) on Wallet, Trade, Launch and their review screens. At 345 × 603 the header, body and navigation occupy y=60–156, 176–468 and 488–560. Leave the wallpaper strips between them untouched. The three panes take 16 color samples from unobstructed side margins. The recorded frame, colors and transform now update in one paint. A pending seek holds the previous pair until a decoded frame is ready. Standalone raster checks omit the footage and color layer.

The private comparisons are `.local/phone/glass-before.png`, `glass-reference.png` and `glass-after.png`. Full design check on the study exited 0, no locked findings, report in `.design/review/2026-12-19T00-40-34-585Z`. The Inter advisory stays subordinate to the picked type. Syntax checks, `heavy npm run build`, `heavy npm test` (22 tests), `heavy npm run test:phone` (seven sizes, color checks on five frames) and `heavy npm run test:browser` (13 widths) all exited 0. The light estimate is specific to this recording. It cannot prove engine shading, physical display latency or game compatibility.

### Home grid, December 18

The [Home mockup](http://127.0.0.1:4173/phone/?view=home) omits DexScreener, Pump.fun, FOMO, Jupiter and Solscan. Frame 310 supplies the six decorative icons and status area. CSS reconstructs the wallpaper under the grid. Only Wallet, Trade and Launch in the middle row open demos. A seek back to Home holds the previous app until the anchor is ready. Original shows the untouched clip. No game files changed. Engine rendering and physical controller input remain unverified.

Compare `.local/phone/tiles-before.png` and `.local/phone/tiles-after.png`. The design check on both entries exited 0 with no locked findings (`.design/review/2026-12-19T00-49-16-839Z/report.json`). `heavy npm run build`, `heavy npm run test` (22 tests), `heavy npm run test:phone` (seven widths, including return during playback) and `heavy npm run test:browser` (13 widths) exited 0. For the previous grid use local revision `04e6bdf` in a clean checkout.

## Verification

All 54 entries in the supplied checksum list matched. In a disposable copy, `heavy npm ci`, `heavy npm run build`, `heavy npm test` and `heavy node browser-check.cjs` exited 0. The rebuilt standalone file matched the staged HTML by SHA-256. Browser rasterization differed slightly from the supplied PNGs. The originals were preserved.

Local verification on Node 24.22.3 and npm 12.2.0, exit 0 for each command below. npm blocked esbuild's postinstall script. The locked platform binary built successfully without an override.

| Check | Result |
| --- | --- |
| `heavy npm ci` and `heavy npm --prefix apps/web ci` | Both lockfiles installed |
| `heavy npm run build` and `heavy npm test` | Static checks and 15 Node tests. Largest resource set 236,576 B versus 235,853 B supplied. JS 3,328 B, CSS 13,713 B and fonts 45,204 B. Added checks, audio state and accessibility styles remain in budget |
| `heavy npm run test:browser` | Chromium 320–2560, 13 widths, single hero request, loopback resources only, keyboard, menu, FAQ, access, radio, selectors, reduced motion, blocked audio and fonts, delayed art, offline app and zoom-equivalent viewport. 390 px at DPR 1 measured 134,892 decoded bytes |
| `heavy npm run test:qr` | A non-routable demo label round-tripped through QR and an independent OpenCV decoder |
| `heavy npm audit --audit-level=high` at root and web | Both reported zero known vulnerabilities |
| `heavy npm run inventory` | 69 selected directories, 123 candidate paths, 66 distinct SHA-256 digests. Initial count 157 included 34 redundant deps outputs. Retained IDs and digests matched on both scans |
| `node ~/.agents/design/scripts/design-check.mjs --project . --url http://127.0.0.1:4173/ --surface marketing` | Passed at 1440, 1280, 768 and 390. Final report and full screenshots in `.design/review/2026-12-19T00-04-40-628Z/`. Zero locked failures. One desktop warning reproduced only during the scanner's injected style attempt. The browser suite found no normal console errors. Keep CSP strict. |

Independent visual review found no material defects. A second review identified two reliability issues. The preview now anchors files to its own directory and the worker rejects malformed joins. Neon had no credits, so both reviews ran through Codex. The two-client event trace is retained in `.local/test.log`. No separate lint or type project was supplied.

## Runtime and prior evidence

**Selected runtime is none.** Windows 11 Pro build 26300, Ryzen 9 9950X (16 cores, 32 threads), about 61.3 GiB OS-visible RAM, RTX 5060 with 8,151 MiB reported VRAM, NVIDIA 621.40, 2560×1440. Free at scan was about 264 GiB on C and 17.7 GiB on D. Ubuntu and Docker WSL2 were stopped. Standard mounts would be /mnt/c and /mnt/d. No distro was started or cross-OS output reused.

Use `.local/20261218-170009/INSTALLATIONS.csv` for the full local inventory. IDs derive from paths. Recheck digests independently. Versions from filenames are hints only. Of ten game-named executables nine share a digest and one belongs to a fixture. Shared links include 104 in the generated payload. The Foxhound frame-generation engine and Penthouse Engine have identical hashes. Penthouse Performance is a different executable and has separate profile mods including KansoPhone and ViceHook. Six locations denied access, including data under City Performance, Picture Quality and RTX profiles. No ACL changes. The inventory includes backups, helpers, launchers and experiments, not 123 game installations.

Seventeen desktop shortcuts matched, including an armed legacy Vicewire action. One disabled scheduled task and one ticket helper matched. No matching running game, legacy UDP listener or startup entry was observed. Locks and process JSON alone prove nothing. The private inventory records safe switch names only. No binary was launched. There is no known supported isolated profile, licensed VI multiplayer path or second independently supported client. No framework binary or launch command is recommended. A matching preflight is advisory and never authorizes execution.

Historical sources only, recomputed from the CSVs. Vicewire proof has a median 21 FPS over 22 reports, only two flagged during capture. The November 29 study has 23 renderer reports at a median 17.3 FPS, then 10 at 15.6 FPS. Corresponding SDK output was 2,189 frames in 118.30 seconds and 1,534 in 49.48 seconds. Physical display pacing is unknown. Do not rank runtimes from those windows. Empty cells in BENCHMARKS are unknown. No present-day FPS, latency, native lows or stable visual preset was established.

## Next milestones

1. The historical LAN source at 1bac6a3 describes a single visible remote proxy. Prior observation and logs do not reproduce all three reported failures. The isolated worker tests deliberately inject duplicate character IDs, local-only movement and duplicate vehicles, then compare two independent channel histories with authority snapshots. Revisions 2–9 and 11 match. Driver loss appears at 10 and a restarted worker restores positions with empty seats at 12. Counts 2, 8, 16, 32, 40 and 48 are synthetic rule tests. No networking, rendered clients or real multiplayer capacity was measured.
2. Before any real integration, obtain explicit platform coverage for the target build, a legitimate isolated pair of clients and independent saves. Compare both client logs and the server at identical event IDs for movement, entry races, passenger occupancy, swaps, disconnect and reconnect. Reject any divergent identity, duplicate entity or lingering owner. Never introduce a crypto feature into the mod under the current terms.
3. For qualifying builds use a fixed route, dense scene, passenger swaps, remote movement and phone segment. Hold resolution, settings, driver and weather constant, warm up for two minutes, run three repeats, log native frame times separately from generated frames and retain CPU, GPU, VRAM, RAM, input, load and network counters. Record crashes and disconnects. Only after two-client stability test increasing real-client counts against the 40–48 target.
4. Design server-validated character ownership, authoritative inventory, presence expiry, chat rate limits, mute/report, proximity voice consent and moderation logs before persistent jobs, property or trading. A permitted separate phone product needs durable reconciliation, provider recovery tests and a reviewed authorization boundary. Current fixtures lose state on process exit. No physical controller, real iPhone/Safari, Android, assistive technology or field Web Vitals test was performed.
