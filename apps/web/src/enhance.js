const q = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const menu = q('.menu'),
  nav = q('nav'),
  access = q('dialog');
const caStatus = q('#status');
async function checkCoin() {
  try {
    const {state, ca} = await (await fetch('/api/ca', {signal: AbortSignal.timeout(8000)})).json();
    if (state === 'live' && /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(ca)) {
      const copy = q('#copy'), pump = q('#pump');
      copy.hidden = pump.hidden = false;
      caStatus.textContent = 'Copy CA';
      pump.href = 'https://pump.fun/coin/' + ca;
      copy.textContent = ca;
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(ca);
          caStatus.textContent = 'Copied';
        } catch {
          caStatus.textContent = 'Select to copy';
        }
      };
      return;
    }
    caStatus.textContent = state === 'tba' ? 'CA pending' : 'CA unavailable';
  } catch { caStatus.textContent = 'CA unavailable'; }
  setTimeout(checkCoin, 12000);
}
if (location.protocol !== 'file:') checkCoin();
else caStatus.textContent = 'Offline';
function showMenu(open) {
  menu.ariaExpanded = open;
  nav.classList.toggle('open', open);
}
menu.onclick = () => {
  showMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) nav.querySelector('a').focus();
};
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) showMenu(false);
});
document.addEventListener('focusin', (e) => {
  if (!nav.contains(e.target) && e.target !== menu && nav.classList.contains('open'))
    showMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
q('[data-access]').onclick = () => access.showModal();
access.onclick = (e) => {
  if (e.target === access || e.target.closest('a')) access.close();
};
// One local reaction run. The navigator and BAY are scripted, and times live
// only in this page. No session, game server or price feed is involved.
const turns = [
  [['Uptown', 'Canal'], ['Go uptown.', 'Follow the canal.']],
  [['Bridge', 'Tunnel'], ['Tunnel’s blocked. Take the bridge.', 'Bridge is up. Take the tunnel.']],
  [['Docks', 'Park'], ['Cut through the docks.', 'Go through the park.']],
];
const legs = all('[data-leg]'),
  stops = all('.streets > circle'),
  tag = q('#tag'),
  plate = q('.plate'),
  start = q('#start'),
  roads = all('[data-road]'),
  progress = q('#progress'),
  caller = q('#caller'),
  cue = q('#cue');
let turn, route, started, misses, crew, best = Infinity;
tag.onfocus = () => tag.select();
tag.oninput = () => tag.setCustomValidity('');
tag.onkeydown = e => {
  if (e.key === 'Enter' && !e.isComposing) start.click();
};
function driveTo(stop) {
  const { cx, cy } = stops[stop];
  q('#driver').setAttribute('transform', 'translate(' + cx.baseVal.value + ' ' + cy.baseVal.value + ')');
  legs.forEach((leg, i) => leg.classList.toggle('next', stop === i));
}
function callTurn() {
  const [names, calls] = turns[turn];
  route = Math.random() < 0.5 ? 0 : 1;
  progress.textContent = 'Turn ' + (turn + 1) + ' / ' + turns.length;
  cue.textContent = calls[route];
  roads.forEach((road, i) => {
    road.textContent = names[i];
    road.hidden = false;
  });
}
driveTo(0);
start.onclick = () => {
  if (!/^[a-z0-9]{1,6}$/i.test(tag.value)) {
    tag.setCustomValidity('Use one to six letters A to Z or numbers.');
    tag.reportValidity();
    return;
  }
  crew = tag.value.toUpperCase();
  plate.hidden = true;
  turn = misses = 0;
  all('[data-leg] path').forEach(path => path.removeAttribute('class'));
  driveTo(0);
  start.hidden = true;
  caller.textContent = 'Navigator / Rio';
  callTurn();
  roads[0].focus({ preventScroll: true });
  started = performance.now();
};
roads.forEach((button, choice) => {
  button.onclick = () => {
    const miss = choice !== route;
    if (miss) misses++;
    legs[turn].children[choice].setAttribute('class', miss ? 'taken detour' : 'taken');
    driveTo(++turn);
    if (turn < turns.length) {
      caller.textContent = miss ? 'Detour +3s / Rio' : 'Clear / Rio';
      callTurn();
      return;
    }
    const score = (performance.now() - started) / 1000 + 3 * misses;
    best = Math.min(score, best);
    progress.textContent = 'Best ' + best.toFixed(2) + 's';
    caller.textContent = misses ? 'Marina / +' + 3 * misses + 's in detours' : 'Marina / Clean run';
    cue.textContent = crew + ' finished in ' + score.toFixed(2) + 's.';
    roads.forEach(road => road.hidden = true);
    plate.hidden = false;
    start.textContent = 'Run again';
    start.hidden = false;
    start.focus({ preventScroll: true });
  };
});
const tabs = all('[data-tab]');
const clip = q('video');
if (clip) {
  const watch = q('#watch');
  // Leave the poster clear. Restore native seeking, sound and fullscreen on play.
  clip.controls = false;
  clip.onclick = () => { if (!clip.controls) watch.click(); };
  const sync = () => {
    clip.controls = !clip.ended;
    watch.lastElementChild.textContent = clip.paused ? 'Play footage' : 'Pause footage';
    watch.ariaPressed = !clip.paused;
  };
  watch.onclick = () => {
    if (clip.paused) {
      clip.play().catch(() => watch.lastElementChild.textContent = 'Retry video');
    } else clip.pause();
  };
  clip.onplay = clip.onpause = sync;
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) clip.pause(); }).observe(clip);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clip.pause(); });
}
function activate(b) {
  q('.mobile-detail').textContent = b.querySelector('.detail').textContent;
  tabs.forEach((t) => {
    const selected = t === b,
      screen = document.getElementById(t.getAttribute('aria-controls'));
    t.ariaPressed = selected;
    screen.hidden = !selected;
    screen.classList.toggle('changed', selected);
  });
}
tabs.forEach((b, i) => {
  b.onclick = () => activate(b);
  b.onkeydown = (e) => {
    const k = ['ArrowLeft', 'ArrowUp'].includes(e.key)
      ? -1
      : ['ArrowRight', 'ArrowDown'].includes(e.key)
        ? 1
        : 0;
    if (k) {
      e.preventDefault();
      const next = tabs[(i + k + tabs.length) % tabs.length];
      next.focus();
      activate(next);
    }
  };
});
// A quiet original 8-bar loop. No requests, autoplay or background playback.
const radio = q('.radio');
let audio,
  playing = false,
  revision = 0;
function music() {
  const ctx = new AudioContext(),
    bus = ctx.createGain(),
    lp = ctx.createBiquadFilter();
  bus.gain.value = 0.22;
  lp.frequency.value = 1800;
  bus.connect(lp).connect(ctx.destination);
  const beat = 60 / 87,
    len = beat * 32;
  let start = ctx.currentTime + 0.1;
  function tone(n, at, dur, vol, type = 'sine', attack = 0.012, drop = 0) {
    const o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = start + at * beat;
    o.type = type;
    o.frequency.value = 440 * Math.pow(2, (n - 69) / 12);
    if (drop) {
      o.frequency.setValueAtTime(155, t);
      o.frequency.exponentialRampToValueAtTime(49, t + 0.1);
    }
    g.gain.setValueAtTime(0.00001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.00001, t + dur * beat);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + dur * beat + 0.02);
  }
  function schedule() {
    for (let j = 0; j < 8; j++) {
      const chord = [
          [41, 56, 60, 63, 67],
          [37, 53, 56, 60, 63],
          [44, 55, 58, 60, 63],
          [39, 53, 55, 58, 65],
        ][j % 4],
        at = 4 * j;
      chord.slice(1).forEach((n, i) => {
        tone(n, at + i * 0.034, 5, 0.12, 'triangle', 0.12);
        tone(n + 12, at + 2.5 + i * 0.035, 1.9, 0.045);
      });
      tone(chord[0] - 12, at, 3.7, 0.36);
      tone(chord[0], at + 2.5, 1.35, 0.18);
      for (const k of [0, 1.75, 3.5]) tone(40, at + k, 0.65, 0.4, 'sine', 0.003, 1);
      for (const k of [1, 3]) {
        tone(68, at + k, 0.18, 0.055, 'triangle');
        tone(95, at + k, 0.11, 0.035, 'square');
      }
      const n = [72, 75, 70, 67, 72, 79, 75, 70][j];
      tone(n, at + 0.75, 1.8, 0.102);
      tone(n, at + 1.5, 1.8, 0.039);
      tone(n - 5, at + 3, 1.05, 0.052);
    }
    start += len;
  }
  let timer;
  schedule();
  function pause() {
    clearInterval(timer);
    timer = undefined;
    return ctx.suspend();
  }
  async function resume() {
    await ctx.resume();
    if (!timer && playing && ctx.state === 'running')
      timer = setInterval(() => {
        if (start < ctx.currentTime + 1.5) schedule();
      }, 500);
  }
  return {
    play: resume,
    stop: pause,
    close: () => {
      clearInterval(timer);
      ctx.close();
    },
  };
}

function setRadioStatus(on) {
  radio.ariaPressed = on;
  radio.ariaLabel = (on ? 'Pause' : 'Play') + ' Solside FM';
}
async function sound(on) {
  const request = ++revision;
  playing = on;
  radio.setAttribute('aria-busy', 'true');
  try {
    if (on && !audio) audio = music();
    if (on) await audio.play();
    else await audio?.stop();
    if (request === revision) setRadioStatus(on);
  } catch {
    if (request !== revision) return;
    playing = false;
    setRadioStatus(false);
    audio?.close();
    audio = null;
    radio.textContent = 'Audio unavailable';
    radio.removeAttribute('aria-label');
    radio.disabled = true;
  } finally {
    if (request === revision) radio.removeAttribute('aria-busy');
  }
}
radio.onclick = () => sound(!playing);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) sound(false);
});
window.addEventListener('pagehide', () => {
  revision++;
  playing = false;
  setRadioStatus(false);
  radio.removeAttribute('aria-busy');
  audio?.close();
  audio = null;
});
matchMedia('(max-width: 720px)').addEventListener('change', () => showMenu(false));
