// Private preview markup. Only the bundled, static pages are input here.
function fields(rows) {
  return (
    '<dl>' +
    rows
      .map(
        ([name, value]) => '<div class="field"><dt>' + name + '</dt><dd>' + value + '</dd></div>',
      )
      .join('') +
    '</dl>'
  );
}
const action = (label) => '<button class="action" data-key="select">' + label + '</button>';
const hero = (label, amount) =>
  '<div class="hero"><p>' +
  label +
  '</p><h2>' +
  amount.replace(' SOL', '<span>SOL</span>') +
  '</h2></div>';
function review(state, page) {
  let title, amount, rows, back;
  if (state.app === 0) {
    const [, label, value] = page.rows[state.row];
    title = 'Activity receipt';
    amount = value;
    rows = [
      ['Activity', label],
      ['Balance after', ['2.50 SOL', '1.85 SOL', '2.00 SOL'][state.row]],
      ['Type', ['Received', 'Sent', 'Deposit'][state.row]],
    ];
    back = 'Back to activity';
  } else if (state.app === 1) {
    title = 'Swap review';
    amount = page.rows[1][2];
    rows = [
      ['You pay', page.big],
      ['Fee', page.rows[2][2]],
      ['Total', '0.101 SOL'],
    ];
    back = 'Back to quote';
  } else {
    title = 'Draft review';
    amount = page.big;
    rows = [
      ['Ticker', page.rows[0][2]],
      ['Sample fee', '0.001 SOL'],
      ['Status', 'Unpublished'],
    ];
    back = 'Back to draft';
  }
  return (
    '<div class="review"><div><p>' +
    title +
    '</p><h2>' +
    amount +
    '</h2></div>' +
    fields(rows) +
    '<p>Demo only. Nothing is sent.</p>' +
    action(back) +
    '</div>'
  );
}

export function appBody(state, page) {
  if (state.mode === 'detail') return review(state, page);
  if (state.app === 0) {
    const list = page.rows
      .map(
        ([, label, value], index) =>
          '<li><button class="row" data-row="' +
          index +
          '"><span>' +
          label +
          '</span><b class="' +
          (value.startsWith('+') ? 'plus' : 'minus') +
          '">' +
          value +
          '</b></button></li>',
      )
      .join('');
    return (
      hero(page.tag, page.big) +
      '<p class="label">' +
      page.list +
      '</p><ul aria-label="Activity">' +
      list +
      '</ul>'
    );
  }
  return (
    hero(page.tag, page.big) +
    '<div class="details">' +
    fields(page.rows.map(([, name, value]) => [name, value])) +
    action(state.app === 1 ? 'Review swap' : 'Review draft') +
    '</div>'
  );
}
