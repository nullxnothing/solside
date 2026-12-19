import { pages } from './pages.mjs';
import { renderToStaticMarkup } from 'react-dom/server';
const art = 'assets/city-2172.webp',
  mark = 'assets/twins.webp';
function Brand() {
  return (
    <a href="#city" aria-label="Solside home" className="brand">
      <img src={mark} width="42" height="42" alt="" />
      solside
    </a>
  );
}
function Nav() {
  return (
    <header>
      <div className="wrap nav">
        <Brand />
        <nav id="navigation" aria-label="Primary">
          <a href="#getaway">Getaway</a>
          <a href="#phone">Phone demo</a>
          <a href="#faq">FAQ</a>
          <a href="https://x.com/solsidecity" rel="noreferrer" aria-label="@solsidecity on X">@solsidecity</a>
        </nav>
        <div className="actions">
          <button className="outline" data-access="">
            How to join
          </button>
          <button
            aria-expanded="false"
            aria-controls="navigation"
            className="menu"
            aria-label="Toggle navigation"
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
function Radio() {
  return (
    <button className="radio" aria-pressed="false" aria-label="Play Solside FM">
      <span className="play" />
      <span>Solside FM</span>
      <span className="levels" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => <i key={i} />)}
      </span>
    </button>
  );
}
function Waterfront({ className }) {
  return <img
    alt="" className={className} width="2172" height="724" src={art}
    srcSet="assets/city-1080.webp 1080w, assets/city-1620.webp 1620w, assets/city-2172.webp 2172w"
    sizes={HAS_FILM ? '100vw' : '(max-width: 720px) 182vw, (max-width: 1023px) 124vw, 111vw'}
  />;
}
function Recording() {
  return (
    <figure>
      <video playsInline controls preload="none" poster="assets/phone.webp"
        aria-label="Recorded phone test from the driver’s seat" aria-describedby="clip-note"
        width="1600" height="900" src="assets/phone.mp4" />
      <figcaption id="clip-note" className="meta">
        <button id="watch">
          <span className="play" aria-hidden="true" />
          <span>Play footage</span>
        </button>
        <span>Recorded gameplay · 15s</span>
      </figcaption>
    </figure>
  );
}
function Hero() {
  return (
    <section className="hero" aria-labelledby="title">
      {!HAS_FILM && <Waterfront className="art" />}
      <div className={'wrap intro' + (HAS_FILM ? ' film' : '')}>
        <div>
        <div className="eyebrow">
          <span className="bars" aria-hidden="true" />
          GTA VI MULTIPLAYER
        </div>
        <h1 id="title">
          solside<span>.city</span>
        </h1>
        <p>
          We’re building a multiplayer city for Solana. When your coin bonds on pump.fun,
          your crew gets a getaway call.
        </p>
        <a href="#getaway" className="primary">
          Try the solo getaway
        </a>
        <div className="coin" aria-live="polite">
          <span className="eyebrow">$SIDE</span>
          <span id="status">Checking CA</span>
          <button id="copy" aria-label="Copy SIDE contract address" hidden />
          <a id="pump" hidden>pump.fun</a>
        </div>
        </div>
        {HAS_FILM && <Recording />}
      </div>
      <div className="wrap footline">
        <Radio />
        <span className="phase">In development</span>
      </div>
    </section>
  );
}
// Each fork has two streets that rejoin at the same checkpoint.
const legs = [
  ['M56 224V128H200', 'M56 224H144L200 168V128'],
  ['M200 128V64H296L376 144V192', 'M200 128H256L320 192H376'],
  ['M376 192H464V96L496 64H536', 'M376 192V144L456 64H536'],
];
function Streets() {
  return (
    <svg viewBox="0 0 576 288" aria-hidden="true" className="streets">
      <defs>
        <pattern id="blocks" width="72" height="64" patternUnits="userSpaceOnUse" x="20" y="32">
          <rect width="72" height="64" fill="var(--steel)" />
          <path fill="var(--panel)" d="M2 2H32V30H2Z M36 2H70V30H36Z M2 34H70V62H2Z" />
          <path fill="var(--line)" d="M6 6H20V23H6Z M25 37H66V58H25Z M40 6H65V16H40Z" />
        </pattern>
        <pattern id="water" width="32" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 3H8M14 11H26" stroke="var(--steel)" strokeWidth="2" />
        </pattern>
        <pattern id="flag" width="12" height="12" patternUnits="userSpaceOnUse">
          <path fill="var(--paper)" d="M0 0H6V6H0Z M6 6H12V12H6Z" />
        </pattern>
      </defs>
      <rect width="576" height="288" fill="url(#blocks)" />
      <path fill="var(--ink)" stroke="var(--steel)" strokeWidth="4"
        d="M0 20H120L156 56H120L94 30H0ZM0 264H152L212 204H242L306 268H415L442 241H502V124H576V288H0Z" />
      <path fill="url(#water)" d="M0 264H152L212 204H242L306 268H415L442 241H502V124H576V288H0Z" />
      <path stroke="var(--steel)" strokeWidth="8" d="M502 148H550M502 172H540M502 196H560M502 220H540M460 242V266M482 242V266" />
      <g fill="none" stroke="var(--ink)" strokeWidth="14" strokeLinejoin="round">
        <path d="M-8 176H110L237 49H348L410 -13M66 300L126 240H396L502 134V-8" />
        <path stroke="var(--steel)" strokeWidth="6" d="M-8 176H110L237 49H348L410 -13M66 300L126 240H396L502 134V-8" />
        {legs.flat().map(d => <path key={d} d={d} />)}
        {legs.map((pair, i) => (
          <g key={i} data-leg="" stroke="var(--muted)" strokeDasharray="6 6" strokeWidth="3">
            {pair.map(d => <path d={d} key={d} />)}
          </g>
        ))}
      </g>
      <path d="M536 64V24" stroke="var(--paper)" strokeWidth="4" />
      <rect x="536" y="24" width="24" height="24" fill="url(#flag)" />
      {[[56,224],[200,128],[376,192],[536,64]].map(([cx,cy]) =>
        <circle key={cx} cx={cx} cy={cy} r="7" fill="var(--ink)" stroke="var(--paper)" strokeWidth="3" />
      )}
      <g id="driver" transform="translate(56 224)">
        <circle r="20" fill="var(--gold)" stroke="var(--ink)" strokeWidth="4" />
        <path fill="var(--ink)" d="M-10 6L9 -10L5 11L0 3Z" />
      </g>
    </svg>
  );
}
function Getaway() {
  return (
    <section id="getaway" className="block" aria-labelledby="mission">
      <div className="wrap split">
        <div>
          <div className="eyebrow">01 &nbsp; / &nbsp; The getaway</div>
          <h2 id="mission">Your coin bonds.<br />Your phone <span>rings.</span></h2>
          <p>We want every crew to get the same call when a coin graduates on pump.fun.
            The fastest crew puts its name beside the ticker on the city leaderboard.</p>
          <p>Try it solo. Pick a plate, then follow Rio’s three calls to the marina.
            Each wrong turn adds three seconds.</p>
        </div>
        <div className="dispatch">
          <div className="screenhead">
            <span className="eyebrow">BAY / Solo demo</span>
            <span className="meta" id="progress">Port to marina</span>
          </div>
          <Streets />
          <div className="directions">
            <div aria-live="polite" aria-atomic="true">
              <div className="meta" id="caller">Incoming call / Rio</div>
              <strong id="cue">BAY just bonded. Pick me up.</strong>
            </div>
            <div className="fork">
              <label className="plate">
                Crew plate
                <input id="tag" defaultValue="NOVA" autoComplete="off" spellCheck={false}
                  maxLength={6} pattern="[A-Za-z0-9]{1,6}" aria-describedby="plate-hint" />
              </label>
              <button className="primary" id="start">Start run</button>
              <button className="outline" data-road="" hidden></button>
              <button className="outline" data-road="" hidden></button>
            </div>
            <span id="plate-hint" hidden>Use up to six letters or numbers. This plate is local to the demo.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
// Project-specific port of the controlled React Bits Pro Animated List in world.
// Static rows and a CSS entrance replace the runtime animation dependency.
function ActivityList({ rows, list }) {
  return (
    <>
      <div className="meta">{list}</div>
      <ul aria-label={list}>
        {rows.map(([sign, name, value]) => (
          <li key={name}>
            <b aria-hidden="true">{sign}</b>
            <span>{name}</span>
            <span>{value}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
function Phone() {
  return (
    <section id="phone" className="block">
      <div className="wrap split">
        <div>
          <div className="eyebrow">02 &nbsp; / &nbsp; Phone demo</div>
          <h2>
            Inside your phone<span>.</span>
          </h2>
          <div className="choices" role="group" aria-label="Phone preview">
            {pages.map(({ title, desc }, i) => (
              <button
                key={title}
                aria-label={title}
                data-tab={i}
                aria-controls={'view' + i}
                aria-pressed={i === 0}
              >
                <span className="num">0{i + 1}</span>
                <span>
                  <strong>{title}</strong>
                  <span className="detail">{desc}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="mobile-detail" aria-live="polite">
            {pages[0].desc}
          </p>
        </div>
        <div className="stage">
          <div className="phone">
            <div className="screenhead">
              9:41 <span className="speaker" />
              <span aria-hidden="true">▮▮▮</span>
            </div>
            <div className="phoneid">
              <img src={mark} alt="" width="31" height="31" />
              solside<span>DEMO</span>
            </div>
            <div aria-live="polite" aria-atomic="true">
              {pages.map((p, i) => (
                <div key={p.title} id={'view' + i} hidden={i !== 0}>
                  <div className="balance">
                    <div className="meta">{p.tag}</div>
                    <strong>{p.big}</strong>
                  </div>
                  <ActivityList {...p} />
                </div>
              ))}
            </div>
            <div className="homebar" />
          </div>
        </div>
      </div>
    </section>
  );
}
const faq = [
  ...(HAS_FILM ? [[
    'What am I seeing in the footage?',
    'An earlier in-car phone test. The player opens Solana network stats, browses DEX Screener and opens a pump.fun draft. The figures are from the recording. The clip shows a single player, separate from our multiplayer tests.',
  ]] : []),
  [
    'Can I play with a friend?',
    'The getaway is a solo demo. In our multiplayer simulator, the passenger can take the wheel if the driver disconnects. Our next test is a ride with two real players. There’s no public server or opening date yet.',
  ],
  [
    'How would crews work?',
    'We want you to claim a driver name, invite friends and design a paint job together. We’re exploring special plates and liveries for founding holders. The demo plate stays in your browser and doesn’t reserve a name.',
  ],
  [
    'Does the phone track live coins?',
    'BAY is a fictional coin and Rio’s calls are scripted. We plan to add live Solana prices, trending coins and graduation alerts to the standalone phone.',
  ],
  [
    'Can I watch the first drive?',
    'We plan to stream a two-player test. You’ll see both screens as the driver and passenger swap seats, disconnect and get back in the same car.',
  ],
  [
    'Do I need a wallet?',
    'No. The phone is a standalone demo. You can explore it without an account, a wallet or SOL.',
  ],
  [
    'Are the balances on this page real?',
    'No. The phone shows examples of the planned wallet, trade and launch screens. It cannot move funds or create tokens.',
  ],
  [
    'Is Solside affiliated with Rockstar Games?',
    'Solside is an independent community project. It is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive.',
  ],
];
function FAQ() {
  return (
    <section id="faq" className="block">
      <div className="wrap split">
        <div>
          <div className="eyebrow">03 &nbsp; / &nbsp; FAQ</div>
          <h2>
            Before you join<span>.</span>
          </h2>
        </div>
        <div>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
function Access() {
  return (
    <dialog aria-labelledby="accessTitle">
      <div className="panel">
        <form method="dialog">
          <button aria-label="Close" className="close">
            ×
          </button>
        </form>
          <div className="eyebrow">How to join</div>
        <h2 id="accessTitle">
            Play solo today<span>.</span>
        </h2>
        <p>
            Try the getaway and phone demo in your browser. You don’t need a download, a wallet or SOL.
        </p>
          <p>Multiplayer is in development. Follow the build and see how we test the driver handoff on GitHub.</p>
          <div className="links">
            <a className="primary" href="https://github.com/nullxnothing/solside" rel="noreferrer">View on GitHub</a>
            <a className="outline" href="#faq">Read the FAQ</a>
          </div>
      </div>
    </dialog>
  );
}
function Home() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="theme-color" content="#0d0d0f" />
        <title>Solside City | Try the getaway</title>
        <meta
          name="description"
          content="A multiplayer city in development for Solana. Try a solo getaway with Rio, explore the phone demo and listen to Solside FM."
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Solside City" />
        <meta property="og:description" content="Your coin bonds. Your phone rings. Follow Rio’s calls to the marina in Solside’s solo getaway demo." />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@solsidecity" />
        <link rel="icon" href={mark} />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
          href="assets/display.woff2"
        />
        <link rel="stylesheet" href="site.css" />
      </head>
      <body id="city">
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Nav />
        <main id="main">
          <Hero />
          <Getaway />
          <Phone />
          {HAS_FILM && <Waterfront className="waterfront" />}
          <FAQ />
        </main>
        <footer>
          <div className="wrap">
            <Brand />
            <span>Independent multiplayer project</span>
            <a href="https://x.com/solsidecity" rel="noreferrer">@solsidecity on X</a>
          </div>
        </footer>
        <Access />
        <script src="enhance.js"></script>
      </body>
    </html>
  );
}
export default renderToStaticMarkup(<Home />);
