# solside.city  /  Website design system

**Local concept · Desktop and mobile · 18 December 2026**

The supplied screenshots in review are the visual baseline. Preserve the coupe, crop, selectable title and twin palms. The local implementation removes stray currency symbols and button arrows, raises small labels to 12 px, and identifies the sample experience on the first screen. The approved Sundown avatar remains the social selection. The public launch conditions are in [the integration decision](../../docs/RESEARCH.md).

Give visitors three answers in order. What is this city? What can I do on the phone? When can I join? The gold coupe establishes the setting. The phone demonstrates what is special about Solside. A short access notice tells players where the project stands.

## 01   First screen

At 1440 × 900, the masthead is 80 px tall. The hero occupies the next 779 px. The left edge of the logo, game label, headline, copy, action and radio is 90 px from the viewport. The skyline and coupe extend to the right edge. Keep the sky quiet above the car. Leave all lettering in the DOM.

- **Header**  Twin palms and lowercase solside return to the top. Center the three section links on desktop. Keep How to join at the right. It opens an access notice that can be closed by keyboard.
- **Hero**  The game label introduces GTA VI multiplayer. Set solside in ivory and .city in gold with no intervening space. Keep the sentence under 24 words and 465 px wide. One solid action, Explore the phone, leads to the demo.
- **Lower edge**  Solside FM is an optional user-started instrumental sketch. Keep it muted until requested and pause it on page hide. Pair the small status square with explicit text. The music and twin palms are design proposals.
- **Image**  Use the selected 3:1 gold coupe master. On desktop the artwork is right- and bottom-aligned at 111% of the container. For tablet it grows to 124% and shifts right by 4%. On phones it is 182% wide, right-aligned below the copy and clears the radio by 62 px. Keep both wheels and the rear lights in frame. Never stretch or bake in the heading.
- **Access**  Keep the notice local and informational. Do not advertise onboarding, destinations, partnerships, payments or a supported game build without independent verification and permission.

## 02   Color and contrast

Use dark neutrals across almost all of the page. Gold leads the eye from the logo to the domain, the action and the car. Keep the warmest red in the lights. On the interface, red means something needs attention.

| Role | Value | Use |
|---|---|---|
| Asphalt | `#0D0D0F` | Page canvas and dark text on gold |
| Raised surface | `#141416` | Dialogs and focused surfaces |
| Divider | `#303033` | Decorative 1 px lines only |
| Steel | `#343C46` | Secondary illustration shadows |
| Control edge | `#78787A` | Essential outlines on dark backgrounds |
| Muted | `#AAA9A6` | Secondary labels |
| Body | `#CBC9C4` | Descriptive copy |
| Ivory | `#FFF7E2` | Main headings and high-emphasis text |
| Coupe gold | `#FFDC60` | Main action, selected item, focus and .city |
| Gold hover | `#FFE78F` | Active pointer feedback |
| Brake | `#FF5552` | Errors paired with a symbol and a recovery instruction |

Use dark text on gold. No white labels on yellow. Do not communicate transaction state with color alone. A gold button is the primary action for its region. Avoid giving every link a gold box.

## 03   Responsive grid

| Viewport | Columns | Side inset | Gap | Header | Section padding per side |
|---|---:|---|---:|---:|---|
| 320–720 px | 4 | clamp(20px, 5.6vw, 32px) | 16 px | 64 px | 64 px |
| 721–1023 px | 8 | 4.7vw | 20 px | 72 px | 80–85 px |
| 1024 px and up | 12 | clamp(40px, 6.25vw, 112px) minimum | 24 px | 80 px | clamp(80px, 8.33vw, 144px) |

Center a maximum 1440 px content area. At 1440 px the usable width is 1260 px with twelve 83 px columns and eleven 24 px gaps. On desktop the section introduction spans columns 1–5, column 6 is clear, and the demo or FAQ spans 7–12. Tablet uses a 4/4 split. Mobile stacks the title, controls, explanation and phone. Keep reading order unchanged.

Use a 4 px base. Choose 4–8 px within one control, 12–16 px for related labels, 24–32 px between actions and copy, 40–48 px between groups and 64–144 px between sections. Optical offsets in the brand mark and device bezel are exceptions. Round interactive corners by 5 px and dialogs by 8 px. Use larger radii only for the phone itself and round media controls.

## 04   Type

| Role | Typeface | Size and line height |
|---|---|---|
| Domain | Jersey 10 Regular | Desktop clamp(80px, 10.45vw, 176px) / 0.84. Mobile 19.4vw / 0.86 |
| Section title | Jersey 10 Regular | Desktop 56–100 px / 0.92. Mobile 48–70 px / 0.92 |
| Feature selector | Jersey 10 Regular | 38 px desktop, 32 px mobile / 1 |
| Header brand | Jersey 10 Regular | 40 px desktop, 34 px mobile / 0.9 |
| Body | Inter Regular | 16 px / 1.55. Hero 16–20 px / 1.56 |
| Navigation | Inter Regular | 13–14 px, 16 px in expanded mobile menu |
| Buttons and amounts | IBM Plex Mono Medium | 14–16 px / 1.2. Right-align amounts |
| Section markers | IBM Plex Mono Medium | 12 px / 1.45, uppercase with 0.105em tracking |

Set display tracking to −0.02em. Keep paragraphs in normal sentence case. Use the pixel face on short names and headings, with Inter for longer text and Plex for exact amounts. Avoid clipping descenders in the wordmark. Use the full Plex font if a future product needs characters beyond the supplied Latin subset.

## 05   Components and interaction

| Component | Geometry | Behavior |
|---|---|---|
| Primary button | 54 px minimum height, 52 px mobile, 44 px horizontal padding, 32 px mobile | Gold face, black type, lighter on hover |
| Secondary button | 44 px minimum height, 28 px horizontal padding on desktop | Quiet outline, gold on hover |
| Navigation | 44 px targets, 52 px mobile rows | Underline enters from left and exits right. Escape closes the menu |
| Access dialog | 480 px maximum width, 16 px minimum viewport inset, 24–44 px padding | Native dialog, close button, Escape, backdrop and focus return |
| Phone | 298 px maximum width, 495 px minimum height | Keep the demo label visible. Use sample data only |
| FAQ | Minimum 80 px rows on desktop and 68 px on phones | Native disclosure elements with plus and minus signs |
| Focus | 3 px gold outline, 5 px offset | Keep visible on keyboard navigation |

**Phone narrative**

1. Wallet demonstrates the SOL balance and three example receipts. Show sender, direction and exact amount.
2. Trade demonstrates a quote. Keep the cost, output and fee visible together.
3. Launch demonstrates a token draft. Show the name, ticker, platform and draft status.

The selectors support pointer, keyboard and arrow keys. The preview never requests credentials or a signature. Keep any future transactional interface on its own authenticated route. Before launch, separate loading, unavailable, empty, pending, confirmed and failed states. Never substitute zero for unavailable data.

**Motion**

- The first frame includes the wordmark and the car. No loading sequence or delayed headline.
- Use 180 ms for color and 280 ms for underlines and list entries. Use cubic-bezier(.625,.05,0,1) for entry motion.
- The phone list uses a project-specific adaptation of React Bits Pro Animated List from the existing world project. It renders a controlled set of rows, then animates an 8 px vertical offset with a 32 ms stagger on selection. No recurring timers for demo activity.
- Osmo’s scaling system and underline-link pattern inform the layout and hover treatment. Keep native scrolling. The radio equalizer runs only while audio is playing. Under reduced motion, skip transforms, stagger and smooth scrolling.
- Keep licensed code in the project. This handoff contains the Solside implementation and no standalone commercial component library.

## 06   Across surfaces

| Surface | Carry over | Change for context |
|---|---|---|
| X | Text-free waterfront banner, selected Sundown, gold on black | No small body copy inside the image |
| Launcher | Same logo, type and access button | Prioritize Play, update progress and actionable error messages |
| In-game phone | Gold selection, dark canvas, mono amounts | Increase controls to 48 px minimum and add explicit controller focus |
| Account | Same header and type roles | Use a simple one-column form capped at 440 px |
| Updates | Same grid and date labels | Use a 60–68 character article measure and static content |

Voice should be direct. Keep access in development and timelines unconfirmed. Show “Server status unavailable” when a status request fails. Avoid invented online counts, returns, urgency or unsupported performance claims.

## 07   Speed and release gates

React renders the page during the build. The browser receives HTML, CSS, responsive WebP files, three locally hosted WOFF2 subsets and one small interaction script. The hero has explicit dimensions and high fetch priority. Keep authentication, wallet libraries, RPC calls and game SDKs out of the public page.

| Check | Project budget | Local build |
|---|---:|---:|
| First page resources, largest selected image | 300 KiB | 236,576 bytes before HTTP compression |
| Client JavaScript | 6 KiB | 3,328 bytes |
| CSS | 16 KiB | 13,713 bytes |
| All fonts | 48 KiB | 45,204 bytes |
| Third-party requests on initial load | 0 | 0 required |

Use the multi-file build for hosting. The standalone HTML embeds assets for offline review. The build hashes resource filenames. The preview revalidates HTML and only serves allowlisted paths on loopback. Before any authorized publication, compress text, verify the hosting headers and capture mobile and desktop field performance separately.

Target p75 LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1. These are release goals. A local screenshot or a file-size budget cannot establish field performance. Target WCAG 2.2 AA, including 4.5 to 1 for regular text and 3 to 1 for large text and essential control boundaries.

**Acceptance checklist**

- Confirm no overflow at 320, 375, 390, 430, 640, 720, 721, 768, 1024, 1280, 1440, 1920 and 2560 px.
- Open and dismiss access information, use the phone selectors, play and pause radio, open an FAQ and return to the top using a keyboard.
- Confirm all content remains usable at 200% zoom and with reduced motion. Check VoiceOver, real Safari on iPhone, Chrome on Android and desktop Chromium before release.
- Simulate a slow connection, font failure and blocked audio. Check that text remains readable before assets load.
- Confirm the handle, launch status, current account flow, distribution permissions and permitted payment features before turning on live links or making public promises.

## 08   Build and handoff

Open Solside.html for the portable preview. In the source folder, run `npm ci`, `npm run build` and `npm test`. The build writes dist and recreates the standalone HTML. The test checks the size budgets, embedded assets and pre-launch markers. The source of truth for palette, type and geometry is src/site.css. Edit src/Home.jsx for content and src/enhance.js for behavior. The included responsive screenshots are visual baselines.

Reference links · [React Bits Pro](https://pro.reactbits.dev/about) · [Osmo Scaling System](https://www.osmo.supply/resource/osmo-scaling-system) · [Osmo underline animation](https://www.osmo.supply/resource/underline-link-animation) · [Core Web Vitals](https://web.dev/articles/vitals) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
