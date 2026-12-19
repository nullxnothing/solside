export const appCount = 3;
export const initial = { mode: 'app', app: 0, row: 0, original: false };

export function transition(state, key) {
  const { app, row, mode } = state;
  if (key === 'compare') return { ...state, original: !state.original };
  if (key === 'home') return { ...state, mode: 'home', original: false };
  if (state.original) return key === 'back' ? { ...state, original: false } : state;
  if (key === 'back') {
    if (mode === 'home') return state;
    return { ...state, mode: mode === 'detail' ? 'app' : 'home' };
  }
  if (key === 'select') {
    if (mode === 'detail') return { ...state, mode: 'app' };
    return { ...state, mode: mode === 'home' ? 'app' : 'detail' };
  }
  if (key === 'left' || key === 'right') {
    const next = (app + (key === 'left' ? -1 : 1) + appCount) % appCount;
    return { ...state, app: next, row: 0, mode: mode === 'home' ? 'home' : 'app' };
  }
  if (key === 'up' || key === 'down') {
    if (mode === 'home') return transition(state, key === 'up' ? 'left' : 'right');
    if (mode === 'app' && app === 0) return { ...state, row: (row + (key === 'up' ? 2 : 1)) % 3 };
  }
  return state;
}

export function gamepadKey(pad) {
  if (!pad || pad.mapping !== 'standard') return null;
  for (const [id, key] of [
    [1, 'back'],
    [0, 'select'],
    [12, 'up'],
    [13, 'down'],
    [14, 'left'],
    [15, 'right'],
  ]) {
    if (pad.buttons[id]?.pressed) return key;
  }
  const [x, y] = pad.axes;
  if (Math.max(Math.abs(x), Math.abs(y)) > 0.6) {
    return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
  }
  return null;
}
