# Solside City

**[Install the game](#game-installation)** · [Try the solo getaway](https://solside.city/#getaway) · [Watch the phone test](https://solside.city/) · [Explore the phone](https://solside.city/#phone) · [FAQ](https://solside.city/#faq) · [@solsidecity on X](https://x.com/solsidecity)

[![A gold coupe parked beside the Solside skyline at night](apps/web/assets/city-1620.webp)](https://solside.city/)

Solside is an independent multiplayer city project for GTA VI. Picture picking up a friend, handing them the keys and riding along as they drive across town. Our first goal is for both players to see the same car, the same driver and the same street.

**Play the solo getaway in your browser.** Pick a plate, follow Rio’s calls and make it to the marina. Multiplayer is in development. You don’t need a game download, account or wallet.

## Official $SIDE coin

Solside’s official $SIDE mint address on Solana is

`SoLsiSUb3D1PSVUvadrZeLmXt7qzsY3YH3JH4pzSt88`

[View $SIDE on pump.fun](https://pump.fun/coin/SoLsiSUb3D1PSVUvadrZeLmXt7qzsY3YH3JH4pzSt88) · [Verify on Solana Explorer](https://explorer.solana.com/address/SoLsiSUb3D1PSVUvadrZeLmXt7qzsY3YH3JH4pzSt88) · [Check the live address](https://solside.city/)

Disregard the retired address in older versions of this README. You don’t need $SIDE to play.

## Game installation

**Solside multiplayer is in development.** There’s no public Solside server or standalone game download yet. The [solo getaway](https://solside.city/#getaway) runs in your browser. No wallet or token is required.

[Windows multiplayer setup](#set-up-multiplayer-on-windows) · [Console installation](#install-gta-vi-on-console) · [Local test package](#revived-mp-for-windows)

### Install GTA VI on console

[Rockstar lists PS5 and Xbox Series X|S](https://support.rockstargames.com/articles/4QfG4FmZCf5W1gS8jy4UVT/grand-theft-auto-vi-platform-editions-and-versions) for the base game. Sign in with the account that owns the game. If you bought a boxed copy, redeem the enclosed download code on that account first.

| Console | How to install |
| --- | --- |
| [PlayStation 5](https://www.playstation.com/en-us/games/grand-theft-auto-vi/) | From Games home, open **Game Library** → **Your Collection** → **Grand Theft Auto VI** → **Download**. |
| [Xbox Series X\|S](https://www.xbox.com/en-us/games/grand-theft-auto-vi) | Open **My games & apps** → **See all** → **Full library** → **Owned games**. Select **Grand Theft Auto VI**, then **Install**. |

Let the download and updates finish, then start the game from your library. The Windows launcher below runs separately.

### Set up multiplayer on Windows

ReVIved-MP is the third-party launcher we’re testing. **It contains no GTA VI game files.** Its [installation guide](https://docs.revive.mp/getting-started/installation/) requires Windows 10 or 11, a compatible game runtime and your own authorized copy of the game that can already reach free roam. A console purchase alone won’t set this up on Windows.

**Starting from scratch?** As of December 19, 2026, GitHub [blocks the larp repository](https://github.com/github/dmca/blob/master/2026/12/2026-12-15-take-two.md) linked by ReVIved-MP. We haven’t verified a clean Windows game install. You can still [install and verify the Solside test package](#revived-mp-for-windows) without selecting a game.

**Already reaching free roam on Windows?** These [ReVIved-MP steps](https://docs.revive.mp/getting-started/quick-start/) apply to a compatible installation and server you’re authorized to use. Check the [platform requirements](docs/RESEARCH.md#permission-comes-first) first.

1. **Check the game first.** Reach free roam in story mode, close the game and back up your saves. Use a separate test installation.
2. **[Download the Windows ZIP](https://github.com/ReVIvedMP/ReVIved-MP/releases/download/v0.1.173-l4.1.22/ReVIved-0.1.173-L4.1.22-Multiplayer-Windows.zip).** Use [ReVIved-MP 0.1.173 with Launcher 4.1.22](https://github.com/ReVIvedMP/ReVIved-MP/releases/tag/v0.1.173-l4.1.22). The launcher, client mod and server are unsigned. Check the ZIP before opening it.
3. **Extract the entire ZIP.** In File Explorer choose **Extract All**. Open the extracted `ReVIved-0.1.173` folder and start `ReVIved-Launcher.exe`. Keep its companion files beside it.
4. **Check Settings → Game.** Confirm the launcher detected your test runtime. If needed, select that runtime’s folder. For larp, it contains `series-s.cmd` and `bin\larp.exe`. If the game can’t reach free roam, stop here.
5. **Connect to your host.** Open **Servers** → **Direct connect**, enter the address and port your host supplied, then select **JOIN**. Sign in to ReVIved-MP if you want to browse its public server list. The launcher applies the mod and shows connection progress.

<details>
<summary>Check the Windows ZIP in PowerShell</summary>

Open PowerShell in the folder where you saved the ZIP.

```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath '.\ReVIved-0.1.173-L4.1.22-Multiplayer-Windows.zip').Hash
```

Expected SHA-256 for this release

```text
9C5CCB9551722B0BC7AFA2EC522544CAE678ECB943F01DEA9EAAD1FAE6F30760
```

Stop if the result differs. A match confirms you have the same archive we checked. It doesn’t establish that the software is safe.

</details>

**Why doesn’t `127.0.0.1:7777` connect?** That address points back to your own PC. It works only while a local server is listening there. It won’t connect you to someone else’s game. Solside’s phone screens and sample wallet are separate from ReVIved-MP.

## Take a one-minute tour

1. **Open [solside.city](https://solside.city/).** Press **Solside FM** if you want music while you explore.
2. **Choose Phone demo.** In **Wallet**, a deposit of 2 SOL, 0.65 from Nova and a payment of 0.15 to Rio leave you with 2.50 SOL. SOL is the currency in this example.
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

### ReVIved-MP for Windows

**Optional local test package.** Verify the launcher files and Solside’s two-seat local server configuration without starting the launcher, game or server. For regular player setup, follow [Game installation](#game-installation).

1. Install [PowerShell 7.4 or later](https://learn.microsoft.com/en-us/powershell/scripting/install/install-powershell-on-windows). You can check your version with `$PSVersionTable.PSVersion`.
2. [Download the Solside source ZIP](https://github.com/nullxnothing/solside/archive/refs/heads/main.zip) and extract it to a local drive. Open the folder containing `README.md`, `configs` and `scripts`.
3. Put the [ReVIved-MP Windows ZIP](https://github.com/ReVIvedMP/ReVIved-MP/releases/download/v0.1.173-l4.1.22/ReVIved-0.1.173-L4.1.22-Multiplayer-Windows.zip) beside `README.md`. **Keep this second ZIP compressed** and leave its filename unchanged.
4. Open PowerShell 7 in that folder. Review the [installer](scripts/Install-ReVIved.ps1), then run these commands in order.

```powershell
$package = '.\ReVIved-0.1.173-L4.1.22-Multiplayer-Windows.zip'
pwsh -NoProfile -File .\scripts\Install-ReVIved.ps1 -Archive $package
pwsh -NoProfile -File .\scripts\Install-ReVIved.ps1 -Archive $package -VerifyOnly
```

**Success** means both commands print `Verified portable ReVIved-MP` followed by the install path and `No game selected. No processes started.` Paste `%LOCALAPPDATA%\Solside\ReVIvedMP\0.1.173-L4.1.22` into File Explorer to see the launcher and the `server` folder. Leave the game folder unset for this check.

The script checks the ZIP and its internal manifest before installing selected files. Keep the original ZIP for repeat checks. An existing installation is verified in place. It leaves your saves and launcher settings alone.

| If you see | What to check |
| --- | --- |
| `pwsh` is unrecognized | Install PowerShell 7 and reopen the terminal. |
| ZIP missing or `Release SHA-256 mismatch` | Check the folder, exact filename and [pinned release](https://github.com/ReVIvedMP/ReVIved-MP/releases/tag/v0.1.173-l4.1.22). A different version will fail verification. |
| `Linked path refused` | Extract the source and put the ZIP in an ordinary folder on a fixed local drive. |
| `Unexpected file` or `Installed file mismatch` | Stop and preserve the folder. The check expects the original files and empty profile and save folders. |

[Graphics](configs/graphics.json) records the RTX 5060 test choices for a future supported client. This is a Solside settings record. It has no effect on the launcher or GPU. [Benchmark evidence](docs/BENCHMARKS.csv) distinguishes renderer FPS from SDK output. See the [handoff](docs/SESSION-HANDOFF.md) for the isolated server test and remaining limits.

The [launcher template](configs/launcher.toml) sets the Solside favourite to match the [local server](configs/revived-server.toml). The installer leaves `%APPDATA%\ReVIved\launcher.toml` untouched. Preserve any existing profile.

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
