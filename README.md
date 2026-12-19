# Solside

A private pre-launch city concept and an offline simulation lab. The [working preview](http://127.0.0.1:4173/) demonstrates a phone, access notice, FAQ and optional radio. No login, RPC, signer, game assets or executable launcher ship with the page.

The long-term journey is account, recoverable wallet, compatibility check, character, shared city and phone. These remain **separate experiments**. [Platform restrictions](docs/RESEARCH.md) rule out coupling this economy to a Rockstar mod under the reviewed terms. No domain, account, server, distribution right or release date is assumed.

## Start on Windows

Use native PowerShell 7 and Node 24 with npm. The root lock pins the test browser library. The website has the supplied independent lock. The shared lane reads the root lock to select npm.

```powershell
heavy npm ci
heavy npm --prefix apps/web ci
heavy npm run build
lane info solside
lane dev solside
heavy npm test
heavy npm run test:browser
heavy npm run test:qr
```

Use the running lane if present. Otherwise the dev command builds and starts a loopback server. Rebuild after changes. Without lane, use `npm --prefix apps/web run dev`. The offline output is `apps/web/Solside.html`. Use an installed Playwright Chromium or set `SOLSIDE_CHROME` to its executable. The optional QR round trip uses the installed Python qrcode, Pillow, numpy and OpenCV. It never emits a usable deposit address.

## ReVIved-MP for Windows

The portable package is separate from the website and simulator. It has an unbound client, Launcher 4.1.22 and a two-seat server configuration for local testing. No game, mods from other installations, accounts, updater, public listing, firewall rule or scheduled task are installed. Leave the launcher unbound pending the [platform checks](docs/RESEARCH.md#permission-comes-first). The phone and economy fixtures stay out of this package.

Use PowerShell 7.4+ from the checkout. On a fresh machine, download the [pinned upstream release](https://github.com/ReVIvedMP/ReVIved-MP/releases/tag/v0.1.173-l4.1.22) once. Skip the download if the file is present.

```powershell
gh release download v0.1.173-l4.1.22 --repo ReVIvedMP/ReVIved-MP --pattern ReVIved-0.1.173-L4.1.22-Multiplayer-Windows.zip --dir .local/releases
pwsh -NoProfile -File scripts/Install-ReVIved.ps1
pwsh -NoProfile -File scripts/Install-ReVIved.ps1 -VerifyOnly
```

The installer verifies the release and all package hashes, writes an allowlist under local app data in `Solside/ReVIvedMP/0.1.173-L4.1.22` and leaves downloaded executables marked as internet files. A previously installed version is checked without overwriting it. Verification expects a pristine folder, including empty profile and save directories. It does not start anything. Treat the unsigned binaries as untrusted.

[Graphics](configs/graphics.json) records the RTX 5060 test choices for a future supported client. This is a Solside settings record. It has no effect on the launcher or GPU. [Benchmark evidence](docs/BENCHMARKS.csv) distinguishes renderer FPS from SDK output. See the [handoff](docs/SESSION-HANDOFF.md) for the isolated server test and remaining limits.

## Where to work

- [Design selection](DESIGN.md) and [web system](apps/web/README.md). The static React source is under `apps/web/src`. Keep the supplied reference images untouched. Edit source, never the generated files.
- [Runtime evidence and benchmark method](docs/SESSION-HANDOFF.md). The inventory template and benchmark sheet are in `docs`. Absolute paths, logs and full checksums stay locally under ignored `.local`.
- [Framework and provider decisions](docs/RESEARCH.md). Read the publisher restrictions before changing any integration.
- [Launcher preflight](apps/launcher/verify.mjs), [multiplayer model](services/multiplayer/world.mjs) and [fixture economy](packages/economy/fixture.mjs) have independent tests. Nothing bridges the three.
- [Continuing instructions](AGENTS.md) and [next milestone](docs/SESSION-HANDOFF.md).

## Private phone preview

Open [Wallet](http://127.0.0.1:4173/phone/) or the [Home grid](http://127.0.0.1:4173/phone/?view=home) on the running lane. The middle row opens interactive mockups over a local gameplay recording. The other six icons are visual references. Return with **Home** or press the captured lower bezel. Click or tap a Solside tile, or move with arrows and select with Enter. Escape backs out. Standard gamepads use the D-pad or left stick and A/B. **Original** toggles the untouched capture, including the legacy icons. **Play clip** follows the hand, and **Close-up** enlarges the display. Home pauses on the measured selection frame.

The private reference and generated coordinates are ignored. With the original copy in `.local/phone/drive.mp4`, rebuild the track using `heavy py scripts/phone-track.py` with Python 3.11+, OpenCV and NumPy. The source location is recorded privately in `.local/paths.md`. Run `heavy npm run test:phone` against the lane with an H.264-capable Chromium. Local screenshots go to `.local/phone/check`. See [phone research](docs/RESEARCH.md#phone-fit-and-extension-options-december-18-denver) before considering any real runtime.

The preview server checks the capture hash, serves only listed resources on loopback and prevents cross-origin embedding. Local processes can still read the clip while the server is running. Never tunnel this server. Share neither the recording nor the generated screenshots. The public build has no phone preview route.

## Trust boundaries

A test coordinator grants one message channel per character to a dedicated worker. One authority owns positions, seats, vehicle ID and revisions. A client supplies an ordered action, never the identity to mutate. Only positions persist through a serialized checkpoint. Closing a channel revokes its lease. There is no external listener or client renderer. Use `$env:SOLSIDE_TEST_TRACE='1'` for a synthetic event trace from the tests.

The separate phone fixture binds one non-routable demo label to each test account. A single process retains the same review for an account and request ID. Confirming requires the original immutable review. Pending reservations prevent double use. A timeout keeps the reservation until an explicit outcome. Big changes to fees, recipient, asset or quote require a new review. The in-memory maps provide neither authentication nor crash recovery. No real addresses, credentials, signing libraries or game triggers are accepted.

For a future permitted, standalone product, keep authentication, wallet ownership, character, inventory, game credits and observed chain balances distinct. The developer wallet and reserved mint are never player credentials. Require a durable unique provisioning record, provider reconciliation, authenticated owner confirmation, spending limits, simulation and replay protection. Require verified finality and matching balance changes before credit. No game event can release funds. Account recovery must revoke stale sessions and require new review. Keep the public page independent of this work.
