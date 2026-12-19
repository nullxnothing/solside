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
          <a href="#city">The city</a>
          <a href="#phone">In-game phone</a>
          <a href="#faq">FAQ</a>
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
function Hero() {
  return (
    <section className="hero" aria-labelledby="title">
      <img
        alt=""
        className="art"
        fetchPriority="high"
        width="2172"
        height="724"
        src={art}
        srcSet="assets/city-1080.webp 1080w, assets/city-1620.webp 1620w, assets/city-2172.webp 2172w"
        sizes="(max-width: 720px) 182vw, (max-width: 1023px) 124vw, 111vw"
      />
      <div className="wrap intro">
        <div className="eyebrow">
          <span className="bars" aria-hidden="true" />
          GTA VI MULTIPLAYER
        </div>
        <h1 id="title">
          solside<span>.city</span>
        </h1>
        <p>
          A concept for a multiplayer city. Explore the phone demo with a sample SOL balance, a trade
          quote and a token draft.
        </p>
        <a href="#phone" className="primary">
          Explore the phone
        </a>
      </div>
      <div className="wrap footline">
        <Radio />
        <span className="phase">In development</span>
      </div>
    </section>
  );
}
const pages = [
  {
    title: 'Wallet',
    desc: 'See a sample SOL balance, a deposit and payments between players.',
    tag: 'Available balance',
    big: '2.50 SOL',
    list: 'Activity',
    rows: [
      ['↙', 'From nova', '+0.65 SOL'],
      ['↗', 'To rio', '−0.15 SOL'],
      ['↙', 'Deposit', '+2.00 SOL'],
    ],
  },
  {
    title: 'Trade',
    desc: 'Compare what you’d pay, what you’d get and the fee in a sample swap.',
    tag: 'Swap preview',
    big: '0.10 SOL',
    list: 'Example quote',
    rows: [
      ['↗', 'You pay', '0.10 SOL'],
      ['↙', 'You get', '480 BAY'],
      ['≡', 'Fee', '0.001 SOL'],
    ],
  },
  {
    title: 'Launch',
    desc: 'Review a sample token name, ticker and platform. The draft stays on this screen.',
    tag: 'Token preview',
    big: 'Bay Drive',
    list: 'Draft details',
    rows: [
      ['#', 'Ticker', 'BAY'],
      ['+', 'Platform', 'pump.fun'],
      ['≡', 'Status', 'Draft'],
    ],
  },
];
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
          <div className="eyebrow">01 &nbsp; / &nbsp; In-game phone</div>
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
  [
    'When can I join?',
    'There’s no opening date yet. We’ll share requirements and join instructions here when they’re confirmed.',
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
          <div className="eyebrow">02 &nbsp; / &nbsp; FAQ</div>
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
        <div className="eyebrow">Server access</div>
        <h2 id="accessTitle">
          Access is closed<span>.</span>
        </h2>
        <p>
          Solside is in development. There’s no public server or launcher yet. This preview only
          shows the phone concept.
        </p>
        <p>You don’t need to send SOL or connect a wallet to get access.</p>
        <a className="primary" href="#faq">
          Read the FAQ
        </a>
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
        <title>Solside City | GTA VI Multiplayer</title>
        <meta
          name="description"
          content="Explore the standalone phone demo for Solside, an independent multiplayer city concept."
        />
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
          <Phone />
          <FAQ />
        </main>
        <footer>
          <div className="wrap">
            <Brand />
            <span>Independent multiplayer project</span>
            <a href="#city">Back to top</a>
          </div>
        </footer>
        <Access />
        <script src="enhance.js"></script>
      </body>
    </html>
  );
}
export default renderToStaticMarkup(<Home />);
