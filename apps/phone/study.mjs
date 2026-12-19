import { appBody } from './views.mjs';
import { pages } from './pages.mjs';
import { framing, project, lightSamples } from './projection.mjs';
import { initial, transition, gamepadKey } from './controls.mjs';

const get = (id) => document.getElementById(id);
const video = document.querySelector('video');
const film = get('film').getContext('2d', { alpha: false });
const lights = Array.from(document.querySelectorAll('.light'), (surface) =>
  surface.getContext('2d', { alpha: false }),
);
const viewport = document.querySelector('main');
const scene = get('scene'),
  screen = get('screen'),
  content = get('content');
const play = get('play'),
  compare = get('compare'),
  close = get('close'),
  home = get('homeKey');
const toolbar = [play, compare, close, home];
let state =
    new URLSearchParams(location.search).get('view') === 'home'
      ? transition(initial, 'home')
      : initial,
  track,
  frames,
  displayed = -1,
  zoom = false,
  ready = false;
const sampleTime = () => track.anchor / track.fps;
const isHome = () => state.mode === 'home' && !state.original;

// Home is held at frame 310. Keep the six unmodified app faces as scenery.
// Centers and radii are in the pinned 1904 x 1040 recording.
const retained = {
  telegram: [1148, 463, 28],
  camera: [1149, 538, 28],
  phone: [1391, 457, 29],
  'magic-eden': [1150, 614, 28],
  assistant: [1151, 691, 28],
  settings: [1232, 691, 28],
};

function drawHome() {
  for (const tile of document.querySelectorAll('#home [data-icon]')) {
    const [cx, cy, r] = retained[tile.dataset.icon];
    tile
      .getContext('2d')
      .drawImage(film.canvas, cx - r, cy - r, 2 * r, 2 * r, 0, 0, tile.width, tile.height);
  }
}

function resize() {
  const { scale, left, top } = framing(viewport.clientWidth, viewport.clientHeight, zoom);
  scene.style.transform = 'translate(' + left + 'px,' + top + 'px) scale(' + scale + ')';
}
new ResizeObserver(resize).observe(viewport);

function visibility() {
  screen.hidden = state.original || !frames[displayed];
}

// Present the actual frame and its matching controls in a single browser paint.
// Only the outer margins feed the tint, so no old icons bleed through.
function present(time) {
  if (video.seeking || video.readyState < 2) return;
  const index = Math.round(time * track.fps) - track.start;
  if (index === displayed) return;
  const view = frames[index];
  if (!view) return;
  film.drawImage(video, 0, 0);
  if (index + track.start === track.anchor) drawHome();
  screen.style.transform = view.matrix;
  for (let i = 0; i < lights.length; i++) {
    const samples = view.panes[i];
    for (let j = 0; j < samples.length; j++) {
      const [x, y] = samples[j];
      lights[i].drawImage(film.canvas, x, y, 8, 8, j % 2, Math.floor(j / 2), 1, 1);
    }
  }
  displayed = index;
  visibility();
}
function frame(_, meta) {
  if (!ready) return;
  present(meta.mediaTime);
  if (meta.mediaTime * track.fps >= track.start + track.frames.length - 1 && !video.paused) {
    video.currentTime = track.start / track.fps;
  }
  video.requestVideoFrameCallback(frame);
}

function highlight() {
  for (const row of content.querySelectorAll('[data-row]'))
    row.classList.toggle('selected', Number(row.dataset.row) === state.row);
}
function paint(focus = false) {
  const page = pages[state.app];
  const onHome = isHome();
  if (onHome) {
    video.pause();
    if (Math.abs(video.currentTime - sampleTime()) > 0.01) video.currentTime = sampleTime();
    // Keep the last app covering the old tiles until the Home frame is ready.
    if (displayed + track.start !== track.anchor) return;
  }
  get('app').hidden = onHome;
  get('home').hidden = !onHome;
  get('bezel').hidden = onHome || zoom;
  get('title').textContent = page.title;
  get('amount').textContent = state.app === 1 ? 'SOL / BAY' : page.big;
  get('context').textContent = ['Available', 'Market', 'Token name'][state.app];
  get('caption').textContent = page.title;
  for (const button of screen.querySelectorAll('[data-open]')) {
    if (Number(button.dataset.open) === state.app) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
  content.innerHTML = onHome ? '' : appBody(state, page);
  highlight();
  compare.setAttribute('aria-pressed', String(state.original));
  home.textContent = onHome ? 'Open app' : 'Home';
  play.disabled = onHome;
  visibility();
  get('announce').textContent = state.original
    ? 'Original recording'
    : (onHome ? 'Home, selected ' : '') +
      page.title +
      (state.mode === 'detail' ? ', review' : ', demo');
  if (focus && !screen.hidden) {
    screen
      .querySelector(onHome ? '.icons [aria-current]' : '.selected, .action')
      ?.focus({ preventScroll: true });
  }
}
function dispatch(key, focus = false) {
  if (!ready) return;
  const next = transition(state, key);
  if (next === state) return;
  state = next;
  paint(focus);
}
screen.addEventListener('focusin', (event) => {
  const { row, open } = event.target.dataset;
  if (row !== undefined) {
    state = { ...state, row: Number(row) };
    highlight();
  }
  if (isHome() && open !== undefined && state.app !== Number(open)) {
    state = { ...state, app: Number(open), row: 0 };
    paint();
  }
});
screen.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || !ready) return;
  const { open, row, key } = button.dataset;
  if (open !== undefined) {
    const app = Number(open);
    state = { ...state, app, mode: 'app', row: app === state.app ? state.row : 0 };
    paint(event.detail === 0);
  } else {
    if (row !== undefined) state = { ...state, row: Number(row) };
    dispatch(key || 'select', event.detail === 0);
  }
});
home.onclick = () => dispatch(isHome() ? 'select' : 'home', true);
compare.onclick = () => dispatch('compare');
close.onclick = () => {
  zoom = !zoom;
  get('bezel').hidden = isHome() || zoom;
  close.setAttribute('aria-pressed', String(zoom));
  resize();
};
play.onclick = async () => {
  if (!video.paused) {
    video.pause();
    return;
  }
  try {
    await video.play();
  } catch {
    get('announce').textContent = 'Playback paused. Press Play clip to retry.';
  }
};
video.onplay = () => (play.textContent = 'Pause');
video.onpause = () => (play.textContent = 'Play clip');
document.addEventListener('keydown', (e) => {
  if (!ready || e.altKey || e.metaKey || e.ctrlKey) return;
  const key = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    Escape: 'back',
    Backspace: 'back',
    Enter: 'select',
  }[e.key];
  if (!key || (key === 'select' && e.target.closest('button'))) return;
  e.preventDefault();
  if (!e.repeat || !['back', 'select'].includes(key)) dispatch(key, true);
});

let poll, previous;
function gamepad() {
  poll = undefined;
  if (!ready || document.hidden) return;
  const pad = Array.from(navigator.getGamepads?.() || []).find((p) => p?.mapping === 'standard');
  const key = gamepadKey(pad);
  if (key && !previous) dispatch(key);
  previous = key;
  if (pad) poll = requestAnimationFrame(gamepad);
}
function connect() {
  if (!poll) gamepad();
}
window.addEventListener('gamepadconnected', connect);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    video.pause();
    cancelAnimationFrame(poll);
    poll = undefined;
    previous = null;
  } else connect();
});
function fail() {
  ready = false;
  video.pause();
  toolbar.forEach((b) => (b.disabled = true));
  scene.hidden = true;
  get('status').hidden = false;
  get('status').textContent =
    'The private phone capture is unavailable. Check the local recording, tracking file and browser video support.';
}
async function start() {
  const response = await fetch('track.json');
  if (!response.ok) throw Error('Missing track');
  track = await response.json();
  await new Promise((resolve, reject) => {
    video.onerror = reject;
    video.onloadedmetadata = () => (video.currentTime = sampleTime());
    video.addEventListener('seeked', resolve, { once: true });
    video.muted = true;
    video.preload = 'auto';
    video.src = 'drive.mp4';
  });
  video.onerror = fail;
  if (!video.requestVideoFrameCallback || video.videoWidth !== 1904 || video.videoHeight !== 1040)
    throw Error('Unsupported capture');
  if (!film || lights.includes(null)) throw Error('Canvas unavailable');
  ready = true;
  get('status').hidden = true;
  toolbar.forEach((b) => (b.disabled = false));
  scene.hidden = false;
  const panes = lights.map(({ canvas }) => {
    const pane = canvas.parentElement;
    return [pane.offsetTop + get('app').offsetTop, pane.offsetHeight, canvas.height];
  });
  frames = track.frames.map((q) => {
    const m = project(q);
    return {
      matrix: 'matrix3d(' + m.join(',') + ')',
      panes: panes.map(([top, span, rows]) => lightSamples(m, top, span, rows)),
    };
  });
  resize();
  present(video.currentTime);
  paint();
  video.onseeked = () => {
    present(video.currentTime);
    if (isHome()) paint(true);
  };
  video.requestVideoFrameCallback(frame);
  connect();
}
start().catch(fail);
