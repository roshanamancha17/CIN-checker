/*
 * app.js: connects the page to the rules in cin.js.
 * Pasted text is only ever added with textContent, never innerHTML,
 * so pasted HTML or code is shown as plain text and can't run.
 */
(function () {
  'use strict';

  const { checkList, toCsv } = window.CinChecker;
  const PAGE_SIZE = 50;
  const EXAMPLE = [
    'L17110MH1973PLC019786',
    'U72900KA2010PTC086596',
    'AAA-1234',
    'L1711OMH1973PLC019786',
    'U62099XX2024PTC194183',
    'U62099KA2024PTC19418',
  ].join('\n');

  const $ = (id) => document.getElementById(id);
  const input = $('input');
  const message = $('form-message');
  const resultsBox = $('results');

  let results = [];
  let filter = 'all';
  let shown = PAGE_SIZE;
  let timer;

  /* ---------- Small helpers ---------- */

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(good) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', good ? 'M4 10.5l4 4 8-9' : 'M5 5l10 10M15 5L5 15');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2.4');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
    return svg;
  }

  const count = (n) => n.toLocaleString('en-IN');

  /* ---------- Drawing one row ---------- */

  function cell(className, label) {
    const td = make('td', className);
    td.setAttribute('role', 'cell');
    if (label) td.dataset.label = label;
    return td;
  }

  function fact(label, value, detail, absent) {
    const td = cell('', label);
    td.append(make('span', absent ? 'absent' : '', value));
    if (detail) td.append(make('span', 'small', detail));
    return td;
  }

  function numberCell(r) {
    const td = cell('cell-number');
    const number = make('div', `number ${r.kind.toLowerCase()}${r.parts ? '' : ' loose'}`);
    if (r.parts) {
      r.parts.forEach((p, i) => {
        if (r.kind === 'LLPIN' && i > 0) number.append('-');
        number.append(make('span', p.ok ? '' : 'wrong', p.text));
      });
    } else {
      number.textContent = r.raw.length > 60 ? `${r.raw.slice(0, 60)}…` : r.raw; // exactly as pasted
    }
    td.append(number);
    const small = r.industry ? `Line ${r.line}. Industry code ${r.industry}` : `Line ${r.line}`;
    td.append(make('span', 'small', small));
    return td;
  }

  function statusCell(r) {
    const td = cell('cell-result');
    const status = make('span', `status ${r.valid ? 'good' : 'bad'}`);
    status.append(icon(r.valid), r.valid ? 'Valid' : 'Not valid');
    td.append(status);
    return td;
  }

  function row(r) {
    const tr = make('tr');
    tr.setAttribute('role', 'row');
    const number = numberCell(r);
    tr.append(number, statusCell(r));

    if (r.valid) {
      r.notes.forEach((text) => number.append(make('span', 'note', text)));
      if (r.kind === 'LLPIN') {
        tr.append(
          fact('Entity', 'LLP'),
          fact('Listing', 'Not applicable', 'LLPs have no shares', true),
          fact('State', 'Not in an LLPIN', '', true),
          fact('Year', 'Not in an LLPIN', '', true),
          fact('Type', 'Limited liability partnership')
        );
      } else {
        tr.append(
          fact('Entity', 'Company'),
          fact('Listing', r.listing),
          fact('State', r.state, r.stateDetail),
          fact('Year', r.year),
          fact('Type', r.type, r.typeDetail)
        );
      }
      return tr;
    }

    const why = cell('cell-wide', r.entity ? `What is wrong with this ${r.kind}` : 'What is wrong');
    why.colSpan = 5;
    const list = make('ul', 'problems');
    r.issues.forEach((text) => list.append(make('li', '', text)));
    why.append(list);
    if (r.suggestion) {
      const fix = make('button', 'fix', 'Change to ');
      fix.type = 'button';
      fix.append(make('code', '', r.suggestion));
      fix.addEventListener('click', () => applyFix(r));
      why.append(fix);
    }
    tr.append(why);
    return tr;
  }

  /* ---------- Drawing the results ---------- */

  function draw() {
    const good = results.filter((r) => r.valid).length;
    const bad = results.length - good;
    const views = { all: results, good: results.filter((r) => r.valid), bad: results.filter((r) => !r.valid) };
    if (!views[filter].length) filter = 'all';

    $('summary').textContent = bad === 0
      ? `${results.length === 1 ? 'The number is' : `All ${count(results.length)} numbers are`} valid.`
      : `${count(good)} valid, ${count(bad)} not valid.`;

    const options = [['all', 'All', results.length], ['good', 'Valid', good], ['bad', 'Not valid', bad]];
    $('filters').hidden = !(good && bad);
    $('filters').replaceChildren(...options.map(([key, label, n]) => {
      const button = make('button', '', `${label} (${count(n)})`);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(filter === key));
      button.addEventListener('click', () => {
        filter = key;
        shown = PAGE_SIZE;
        draw();
        $('filters').querySelector('[aria-pressed="true"]').focus();
      });
      return button;
    }));

    const list = views[filter];
    $('rows').replaceChildren(...list.slice(0, shown).map(row));
    const left = list.length - shown;
    $('more').hidden = left <= 0;
    $('more').textContent = `Show ${count(Math.min(left, PAGE_SIZE))} more (${count(Math.max(left, 0))} left)`;
    resultsBox.hidden = false;
  }

  function showMessage(text) {
    message.textContent = text;
    input.setAttribute('aria-invalid', String(Boolean(text)));
  }

  function check() {
    clearTimeout(timer);
    $('clear').hidden = !input.value;
    results = checkList(input.value);
    if (!results.length) {
      resultsBox.hidden = true;
      return false;
    }
    showMessage('');
    draw();
    return true;
  }

  // Changes only the mistyped number, on its own line.
  function applyFix(r) {
    const lines = input.value.split(/\r\n|\r|\n/);
    lines[r.line - 1] = lines[r.line - 1].replace(r.raw, () => r.suggestion);
    input.value = lines.join('\n');
    check();
    $('results-title').focus({ preventScroll: true });
  }

  /* ---------- Buttons and typing ---------- */

  $('form').addEventListener('submit', (event) => {
    event.preventDefault();
    filter = 'all';
    shown = PAGE_SIZE;
    if (check()) {
      const title = $('results-title');
      title.focus({ preventScroll: true });
      const { top } = resultsBox.getBoundingClientRect();
      if (top > window.innerHeight * 0.6) {
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        resultsBox.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
      }
    } else {
      showMessage('Paste or type at least one CIN or LLPIN first.');
      input.focus();
    }
  });

  // A paste is checked at once. Typing waits for the button the first time,
  // then keeps the results up to date after a short pause.
  input.addEventListener('input', (event) => {
    showMessage('');
    $('clear').hidden = !input.value;
    clearTimeout(timer);
    if (event.inputType === 'insertFromPaste') check();
    else if (!resultsBox.hidden) timer = setTimeout(check, 400);
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) $('form').requestSubmit();
  });

  $('example').addEventListener('click', () => {
    input.value = EXAMPLE;
    $('form').requestSubmit();
  });

  $('clear').addEventListener('click', () => {
    input.value = '';
    check();
    showMessage('');
    input.focus();
  });

  $('more').addEventListener('click', () => {
    const next = shown;
    shown += PAGE_SIZE;
    draw();
    const firstNew = $('rows').children[next];
    if (firstNew) {
      firstNew.tabIndex = -1;
      firstNew.focus({ preventScroll: true });
    }
  });

  $('download').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([toCsv(results)], { type: 'text/csv;charset=utf-8' }));
    const link = make('a');
    link.href = url;
    link.download = 'cin-check-results.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // The browser may refill the box after a reload.
  if (input.value.trim()) check();
})();
