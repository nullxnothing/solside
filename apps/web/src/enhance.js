const q = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const menu = q('.menu'),
  nav = q('nav'),
  access = q('dialog');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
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
const tabs = all('[data-tab]');
function activate(b) {
  q('.mobile-detail').textContent = b.querySelector('.detail').textContent;
  tabs.forEach((t) => {
    const selected = t === b,
      screen = document.getElementById(t.getAttribute('aria-controls'));
    t.setAttribute('aria-pressed', String(selected));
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
  radio.setAttribute('aria-pressed', String(on));
  radio.setAttribute('aria-label', (on ? 'Pause' : 'Play') + ' Solside FM');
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
