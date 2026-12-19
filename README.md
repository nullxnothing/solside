# Solside City

[![A gold coupe parked beside the Solside skyline at night](apps/web/assets/city-1620.webp)](https://solside.city/)

**[Try the solo getaway](https://solside.city/#getaway)** · [Watch the phone test](https://solside.city/) · [Explore the phone](https://solside.city/#phone) · [FAQ](https://solside.city/#faq) · [@solsidecity on X](https://x.com/solsidecity)

Solside is an independent multiplayer city project for GTA VI. Picture picking up a friend, handing them the keys and riding along as they drive across town. Our first goal is for both players to see the same car, the same driver and the same street.

**Play the solo getaway in your browser.** Pick a plate, follow Rio’s calls and make it to the marina. Multiplayer is in development. You don’t need a game download, account or wallet.

## Official $SIDE coin

Solside’s official $SIDE mint address on Solana is

`SoLsiSUb3D1PSVUvadrZeLmXt7qzsY3YH3JH4pzSt88`

[View $SIDE on pump.fun](https://pump.fun/coin/SoLsiSUb3D1PSVUvadrZeLmXt7qzsY3YH3JH4pzSt88) · [Verify on Solana Explorer](https://explorer.solana.com/address/SoLsiSUb3D1PSVUvadrZeLmXt7qzsY3YH3JH4pzSt88) · [Check the live address](https://solside.city/)

Disregard the retired address in older versions of this README. You don’t need $SIDE to play.

## Take a one-minute tour

1. **Open [solside.city](https://solside.city/).** Press **Solside FM** if you want music while you explore.
2. **Choose Explore the phone.** In **Wallet**, a deposit of 2 SOL, 0.65 from Nova and a payment of 0.15 to Rio leave you with 2.50 SOL. SOL is the currency in this example.
3. **Switch to Trade.** Compare the amount you’d pay with what you’d receive. The last line shows the fee.
4. **Select Launch.** Read the draft for Bay Drive. The name and ticker stay on the screen.

Everything marked **DEMO** uses sample data. Nothing moves money or creates a token. Nobody needs to send SOL or share a recovery phrase to get access.

## Can I play with friends?

There’s no public server or opening date yet. The **How to join** button on the site shows the current status. We’ll put confirmed instructions there.

| What you might see | What it means |
| --- | --- |
| Phone on the website | An interactive preview you can use today. |
| Phone in the driving clip | An earlier single-player recording showing Solana stats, DEX Screener and a pump.fun draft. |
| Solside in ReVIved-MP | A saved address for a local server on the same PC. Two players still need to join and verify that they see the same world. |

The next test is a car ride. Two people try the driver’s door at once. One gets the wheel and the other takes the passenger seat. They swap seats, then one disconnects and comes back. Both players should still agree about who’s driving.

Solside is a community project independent of Rockstar Games and Take-Two Interactive. The phone demo is separate from the multiplayer software. Read the [platform notes](docs/RESEARCH.md#permission-comes-first) before working on an integration.

## Working on Solside

The website is the easiest place to start. The rest of this guide is for people changing the project or preparing a local test.

<a name="start-on-windows"></a>
<details>
<summary><strong>Run the website on your PC</strong></summary>

Install Node.js 24 with npm. From the project folder in PowerShell, run these commands to install the website’s pinned dependencies and start it locally. On the shared workstation use the commands below instead.

```powershell
npm --prefix apps/web ci
npm --prefix apps/web run dev
```

Open [the local website](http://127.0.0.1:4173/). Press Ctrl+C in the terminal to stop it. If that address is already serving Solside, use the running copy. No multiplayer installation is required.

On the shared workstation, use the machine’s `heavy` wrapper and check for an existing lane first.

```powershell
lane info solside
heavy npm ci
heavy npm --prefix apps/web ci
heavy npm run build
heavy npm test
heavy npm run test:browser
heavy npm run test:qr
```

Start the shared preview with `lane dev solside` if needed. The browser checks use an installed Chromium or `SOLSIDE_CHROME`. The QR test uses Python with qrcode, Pillow, numpy and OpenCV to decode a sample label.

Vercel builds the website from `apps/web` and serves the checked files in `dist` alongside the read-only `/api/ca` function. A fresh checkout runs without the edited video or the server’s watcher bundle. The public site has no access to the local launcher, original recording or saves. The offline copy is `apps/web/Solside.html`.

</details>

<a name="revived-mp-for-windows"></a>
<details>
<summary><strong>ReVIved-MP for Windows</strong></summary>

The portable package is separate from the website and simulator. It includes Launcher 4.1.22 and a two-seat server for tests on one PC. No game, mods from other installations, accounts, updater, public listing, firewall rule or scheduled task are installed. Leave the game folder unset pending the [platform checks](docs/RESEARCH.md#permission-comes-first). The phone and economy fixtures stay out of this package.

Use PowerShell 7.4+ from the checkout. On a fresh machine, download the [pinned upstream release](https://github.com/ReVIvedMP/ReVIved-MP/releases/tag/v0.1.173-l4.1.22) once. Skip the download if the file is present.

```powershell
gh release download v0.1.173-l4.1.22 --repo ReVIvedMP/ReVIved-MP --pattern ReVIved-0.1.173-L4.1.22-Multiplayer-Windows.zip --dir .local/releases
pwsh -NoProfile -File scripts/Install-ReVIved.ps1
pwsh -NoProfile -File scripts/Install-ReVIved.ps1 -VerifyOnly
```

The installer verifies the release and all package hashes, writes an allowlist under local app data in `Solside/ReVIvedMP/0.1.173-L4.1.22` and leaves downloaded executables marked as internet files. A previously installed version is checked without overwriting it. Verification expects a pristine folder, including empty profile and save directories. It does not start anything. Treat the unsigned binaries as untrusted.

[Graphics](configs/graphics.json) records the RTX 5060 test choices for a future supported client. This is a Solside settings record. It has no effect on the launcher or GPU. [Benchmark evidence](docs/BENCHMARKS.csv) distinguishes renderer FPS from SDK output. See the [handoff](docs/SESSION-HANDOFF.md) for the isolated server test and remaining limits.

The [saved server](configs/launcher.toml) points ReVIved’s join form and Solside favourite at the [local host](configs/revived-server.toml). The address `127.0.0.1` always means the computer you’re using. Friends on other PCs can’t join it. This file was installed separately on the development PC. Preserve any existing launcher settings elsewhere.

</details>

<a name="where-to-work"></a>
<details>
<summary><strong>Find the source code</strong></summary>

- [Design selection](DESIGN.md) and [web system](apps/web/README.md). The static React source is under `apps/web/src`. Keep the supplied reference images untouched. Edit source, never the generated files.
- [Runtime evidence and benchmark method](docs/SESSION-HANDOFF.md). The inventory template and benchmark sheet are in `docs`. Absolute paths, logs and full checksums stay locally under ignored `.local`.
- [Framework and provider decisions](docs/RESEARCH.md). Read the publisher restrictions before changing any integration.
- [Launcher preflight](apps/launcher/verify.mjs), [multiplayer model](services/multiplayer/world.mjs) and [fixture economy](packages/economy/fixture.mjs) have independent tests. Nothing bridges the three.
- [Continuing instructions](AGENTS.md) and [next milestone](docs/SESSION-HANDOFF.md).

</details>

<a name="private-phone-preview"></a>
<details>
<summary><strong>Private phone preview</strong></summary>

Open [Wallet](http://127.0.0.1:4173/phone/) or the [Home grid](http://127.0.0.1:4173/phone/?view=home) on the running lane. This view requires the original private recording. A fresh checkout only includes the website demo. The middle row opens interactive mockups over a local gameplay recording. The other six icons are visual references. Return with **Home** or press the captured lower bezel. Click or tap a Solside tile, or move with arrows and select with Enter. Escape backs out. Standard gamepads use the D-pad or left stick and A/B. **Original** toggles the untouched capture, including the legacy icons. **Play clip** follows the hand, and **Close-up** enlarges the display. Home pauses on the measured selection frame.

The private reference and generated coordinates are ignored. With the original copy in `.local/phone/drive.mp4`, rebuild the track using `heavy py scripts/phone-track.py` with Python 3.11+, OpenCV and NumPy. The source location is recorded privately in `.local/paths.md`. Run `heavy npm run test:phone` against the lane with an H.264-capable Chromium. Local screenshots go to `.local/phone/check`. See [phone research](docs/RESEARCH.md#phone-fit-and-extension-options-december-18-denver) before considering any real runtime.

The preview server checks the capture hash, serves only listed resources on loopback and prevents cross-origin embedding. Local processes can still read the clip while the server is running. Never tunnel this server. Share neither the recording nor the generated screenshots. The public build has no phone preview route.

</details>

<details>
<summary><strong>What the tests prove</strong></summary>

The [multiplayer tests](tests/world.test.mjs) send actions from two simulated players to a single worker. The worker tracks the car and its seats. A restart preserves positions and clears the seats. Set `$env:SOLSIDE_TEST_TRACE='1'` to inspect the event sequence.

The [phone tests](tests/economy.test.mjs) use sample balances and receipts. They check repeated requests and interruptions without connecting to a payment provider. Keep signing, account credentials and personal wallet data out of the game, website and tests.

</details>
