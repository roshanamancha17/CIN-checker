/*
 * cin.js: all the rules for reading a CIN or an LLPIN.
 * No page code in here, so the same file runs in the browser and in the tests.
 *
 * A CIN has 21 characters in six parts:
 *   L  17110  MH  1973  PLC  019786
 *   |  |      |   |     |    registration number (6 digits)
 *   |  |      |   |     company type (3 letters)
 *   |  |      |   year of incorporation (4 digits)
 *   |  |      state / Registrar office (2 letters)
 *   |  industry code (5 digits)
 *   L = listed, U = unlisted
 *
 * An LLPIN is 3 letters and 4 digits (AAA-1234). It holds no other information.
 */
(function (root) {
  'use strict';

  // Some states have several codes: old ones, or one per Registrar office (ROC).
  const STATES = {
    AN: ['Andaman and Nicobar Islands'],
    AP: ['Andhra Pradesh'],
    AR: ['Arunachal Pradesh'],
    AS: ['Assam'],
    BR: ['Bihar'],
    CH: ['Chandigarh'],
    CT: ['Chhattisgarh'],
    CG: ['Chhattisgarh'],
    DN: ['Dadra and Nagar Haveli'],
    DD: ['Daman and Diu'],
    DL: ['Delhi'],
    DC: ['Delhi', 'ROC Delhi-II'],
    GA: ['Goa'],
    GJ: ['Gujarat'],
    HR: ['Haryana'],
    HP: ['Himachal Pradesh'],
    JK: ['Jammu and Kashmir'],
    JH: ['Jharkhand'],
    KA: ['Karnataka'],
    KL: ['Kerala'],
    LH: ['Ladakh'],
    LD: ['Lakshadweep'],
    MP: ['Madhya Pradesh'],
    MH: ['Maharashtra'],
    PN: ['Maharashtra', 'ROC Pune'],
    MR: ['Maharashtra', 'ROC Mumbai-II'],
    ME: ['Maharashtra', 'ROC Nagpur'],
    MN: ['Manipur'],
    ML: ['Meghalaya'],
    MZ: ['Mizoram'],
    NL: ['Nagaland'],
    OR: ['Odisha'],
    OD: ['Odisha'],
    PY: ['Puducherry'],
    PB: ['Punjab'],
    RJ: ['Rajasthan'],
    SK: ['Sikkim'],
    TN: ['Tamil Nadu'],
    TZ: ['Tamil Nadu', 'ROC Coimbatore'],
    TG: ['Telangana'],
    TS: ['Telangana'],
    TR: ['Tripura'],
    UP: ['Uttar Pradesh'],
    UW: ['Uttar Pradesh', 'ROC Uttar Pradesh-II'],
    UR: ['Uttarakhand'],
    UT: ['Uttarakhand'],
    WB: ['West Bengal'],
    WR: ['West Bengal', 'ROC Kolkata-II'],
  };

  // Codes people know from vehicle plates or GST that CINs write differently.
  const STATE_HINTS = {
    UK: 'Uttarakhand is UR or UT in a CIN.',
    UA: 'Uttarakhand is UR or UT in a CIN.',
    LA: 'Ladakh is LH in a CIN.',
    TL: 'Telangana is TG or TS in a CIN.',
    KR: 'Kerala is KL and Karnataka is KA.',
  };

  // [label, extra detail, is it a private-type company?]
  const TYPES = {
    PLC: ['Public limited', '', false],
    PTC: ['Private limited', '', true],
    OPC: ['One-person company', 'Private', true],
    GOI: ['Government company', 'Central government', false],
    SGC: ['Government company', 'State government', false],
    NPL: ['Not-for-profit', 'Section 8 company', true],
    FTC: ['Foreign company’s subsidiary', 'Private', true],
    FLC: ['Foreign company’s subsidiary', 'Public', false],
    GAP: ['Limited by guarantee', 'Public', false],
    GAT: ['Limited by guarantee', 'Private', true],
    ULL: ['Unlimited liability', 'Public', false],
    ULT: ['Unlimited liability', 'Private', true],
  };

  const CIN_PARTS = [
    { key: 'listing', name: 'Listing letter', size: 1, digits: false },
    { key: 'industry', name: 'Industry code', size: 5, digits: true },
    { key: 'state', name: 'State code', size: 2, digits: false },
    { key: 'year', name: 'Year', size: 4, digits: true },
    { key: 'type', name: 'Company type', size: 3, digits: false },
    { key: 'reg', name: 'Registration number', size: 6, digits: true },
  ];
  const LLPIN_PARTS = [
    { key: 'series', name: 'Letter series', size: 3, digits: false },
    { key: 'serial', name: 'Serial number', size: 4, digits: true },
  ];

  const CIN_SHAPE = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
  const LLPIN_SHAPE = /^[A-Z]{3}-?\d{4}$/;
  const HEADER = /^(CIN|LLPIN|CIN ?(\/|OR|AND|&) ?LLPIN)( ?(NO|NUMBER)S?)?[.:]?$/;
  const FIRST_COMPANY_LAW = 1850; // India's first companies law
  const TO_DIGIT = { O: '0', Q: '0', I: '1', L: '1', Z: '2', S: '5', B: '8' };
  const TO_LETTER = { 0: 'O', 1: 'I', 2: 'Z', 5: 'S', 8: 'B' };

  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const kindOfChar = (part) => (part.digits ? 'digit' : 'letter');
  const isRightKind = (ch, part) => (part.digits ? /\d/ : /[A-Z]/).test(ch);

  /* ---------- 1. Splitting the pasted text ---------- */

  function clean(text) {
    return text
      .normalize('NFKC') // full-width characters become normal ones
      .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00AD]/g, '') // invisible characters
      .replace(/[\u2010-\u2015\u2212]/g, '-') // every kind of dash
      .toUpperCase()
      .trim();
  }

  // Removes quotes, bullets, "1." and labels such as "CIN:".
  function stripLabel(text) {
    return text
      .replace(/^[\s"'`([<•*-]+|[\s"'`)\]>.:-]+$/g, '')
      .replace(/^\d{1,4}[.)]\s+/, '')
      .replace(/^(CIN|LLPIN|LLP\s?IN)(\s*(NO|NUMBER))?\s*[.:#=-]*\s*(?=\S)/, '')
      .trim();
  }

  function splitInput(text) {
    const items = [];
    text.split(/\r\n|\r|\n/).forEach((rawLine, index) => {
      let pieces = rawLine.split(/[,;|\t]/).filter((p) => p.trim());
      // "Reliance Industries, L17110..." : drop the name, keep the number.
      const looksLikeId = (p) => p.split(/\s+/).some((w) => {
        const word = stripLabel(clean(w));
        return CIN_SHAPE.test(word) || LLPIN_SHAPE.test(word);
      });
      if (pieces.some(looksLikeId)) pieces = pieces.filter((p) => looksLikeId(p) || /\d/.test(p));

      pieces.forEach((raw) => {
        if (HEADER.test(clean(raw))) return; // column title copied from a spreadsheet
        const cleaned = stripLabel(clean(raw));
        const words = cleaned.split(/\s+/).map(stripLabel);
        const ids = words.filter((w) => CIN_SHAPE.test(w) || LLPIN_SHAPE.test(w));
        if (!ids.length) {
          if (cleaned) items.push({ line: index + 1, raw: raw.trim(), text: cleaned, extraText: false });
          return;
        }
        ids.forEach((id) => {
          items.push({ line: index + 1, raw: ids.length > 1 ? id : raw.trim(), text: id, extraText: words.length > ids.length });
        });
      });
    });
    return items;
  }

  /* ---------- 2. Checking one number ---------- */

  function cut(text, parts) {
    let at = 0;
    return parts.map((part) => {
      const piece = { ...part, text: text.slice(at, at + part.size), start: at + 1, ok: true };
      at += part.size;
      return piece;
    });
  }

  // When the length is wrong, letters and digits still alternate, so each run
  // is one part. That tells us exactly which part is short or long.
  function cutByRuns(text, parts) {
    const runs = text.match(/[A-Z]+|\d+/g) || [];
    if (runs.length !== parts.length) return null;
    if (!runs.every((run, i) => isRightKind(run[0], parts[i]))) return null;
    return runs.map((run, i) => ({ ...parts[i], text: run, ok: true }));
  }

  function checkShape(text, parts, idName) {
    const total = parts.reduce((sum, p) => sum + p.size, 0);
    const issues = [];
    const runs = cutByRuns(text, parts);
    // Right length: read by position, so an O typed for a 0 is blamed on the
    // right character. If most of it is off, a character has slipped: use runs.
    const byPlace = text.length === total ? cut(text, parts) : null;
    const misplaced = byPlace ? byPlace.reduce((n, p) => n + [...p.text].filter((ch) => !isRightKind(ch, p)).length, 0) : 0;
    let pieces = byPlace && (misplaced <= 2 || !runs) ? null : runs;

    if (pieces) {
      pieces.forEach((p) => {
        if (p.text.length === p.size) return;
        p.ok = false;
        issues.push(`${p.name} “${p.text}” has ${plural(p.text.length, kindOfChar(p))}. It needs ${p.size}.`);
      });
    } else if (byPlace) {
      pieces = byPlace;
      pieces.forEach((p) => {
        const wrong = [...p.text].map((ch, i) => ({ ch, at: p.start + i })).filter((c) => !isRightKind(c.ch, p));
        if (!wrong.length) return;
        p.ok = false;
        issues.push(wrong.length === 1
          ? `Character ${wrong[0].at} is “${wrong[0].ch}”. ${p.name} needs ${p.size === 1 ? 'a letter' : `only ${kindOfChar(p)}s`}.`
          : `${p.name} “${p.text}” should be ${plural(p.size, kindOfChar(p))}.`);
      });
    } else {
      const gap = total - text.length;
      issues.push(`It has ${plural(text.length, 'character')}. ${idName} has ${total}, so ${Math.abs(gap)} ${Math.abs(gap) === 1 ? 'is' : 'are'} ${gap > 0 ? 'missing' : 'extra'}.`);
    }
    return { pieces, issues };
  }

  // O typed for 0, I for 1 and so on. Offered only if the fixed number is valid.
  function fixLookalikes(text, parts, check) {
    if (text.length !== parts.reduce((sum, p) => sum + p.size, 0)) return null;
    const fixed = cut(text, parts).map((p) =>
      [...p.text].map((ch) => (isRightKind(ch, p) ? ch : (p.digits ? TO_DIGIT : TO_LETTER)[ch] || ch)).join('')
    ).join('');
    return fixed !== text && check(fixed).valid ? fixed : null;
  }

  function checkCin(text, thisYear) {
    const { pieces, issues } = checkShape(text, CIN_PARTS, 'A CIN');
    const result = { kind: 'CIN', entity: 'Company', number: text, parts: pieces, issues, notes: [] };
    const get = (key) => pieces && pieces.find((p) => p.key === key);
    const fail = (part, message) => { part.ok = false; issues.push(message); };

    if (pieces) {
      const [listing, state, year, type, reg] = ['listing', 'state', 'year', 'type', 'reg'].map(get);

      if (listing.ok) {
        if (listing.text === 'L') result.listing = 'Listed';
        else if (listing.text === 'U') result.listing = 'Unlisted';
        else fail(listing, `The first letter is “${listing.text}”. It must be L (listed) or U (unlisted).`);
      }
      if (state.ok) {
        const found = STATES[state.text];
        if (found) [result.state, result.stateDetail] = found;
        else fail(state, `“${state.text}” is not a state code used in CINs. ${STATE_HINTS[state.text] || ''}`.trim());
      }
      if (year.ok) {
        const value = Number(year.text);
        if (value > thisYear) fail(year, `The year ${year.text} is in the future.`);
        else if (value < FIRST_COMPANY_LAW) fail(year, `The year ${year.text} is too early. India’s first companies law is from ${FIRST_COMPANY_LAW}.`);
        else result.year = year.text;
      }
      if (type.ok) {
        const found = TYPES[type.text];
        if (found) [result.type, result.typeDetail] = found;
        else fail(type, `“${type.text}” is not a known company type code.`);
      }
      if (reg.ok && reg.text === '000000') fail(reg, 'The registration number can’t be all zeros.');

      if (!issues.length) {
        result.industry = get('industry').text;
        result.reg = reg.text;
        if (listing.text === 'L' && TYPES[type.text][2]) {
          result.notes.push(`Unusual: it says listed, but ${type.text} companies don’t normally list shares. Check the first letter and the type.`);
        }
        if (type.text === 'OPC' && Number(year.text) < 2013) {
          result.notes.push('One-person companies began with the Companies Act, 2013, so this one was probably converted from another type.');
        }
        if (state.text === 'CG') result.notes.push('Chhattisgarh is usually CT in a CIN. Check the state code.');
      }
    }
    result.valid = issues.length === 0;
    if (!result.valid) result.suggestion = fixLookalikes(text, CIN_PARTS, (t) => checkCin(t, thisYear));
    return result;
  }

  function checkLlpin(text) {
    const { pieces, issues } = checkShape(text, LLPIN_PARTS, 'An LLPIN');
    const result = { kind: 'LLPIN', entity: 'LLP', parts: pieces, issues, notes: [], valid: !issues.length };
    result.number = pieces ? pieces.map((p) => p.text).join('-') : text;
    if (result.valid) {
      if (text[0] !== 'A') result.notes.push('The format is right, but LLPINs issued so far start with A. Check the letters.');
      if (text.endsWith('0000')) result.notes.push('The format is right, but a serial of 0000 is unusual. Check the digits.');
    } else {
      const fixed = fixLookalikes(text, LLPIN_PARTS, checkLlpin);
      result.suggestion = fixed && `${fixed.slice(0, 3)}-${fixed.slice(3)}`;
    }
    return result;
  }

  // Other Indian ID numbers people paste by mistake.
  const OTHER_IDS = [
    [/^F\d{5}$/, 'This looks like an FCRN, the number for a foreign company’s Indian office. It is not a CIN or an LLPIN.'],
    [/^[A-Z]{5}\d{4}[A-Z]$/, 'This looks like a PAN, a tax number. It is not a CIN or an LLPIN.'],
    [/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/, 'This looks like a GSTIN, a GST number. It is not a CIN or an LLPIN.'],
    [/^\d{8}$/, 'This looks like a DIN, a director’s number. It is not a CIN or an LLPIN.'],
    [/^\d{5,6}$/, 'This looks like only the registration number, the end of a CIN. Paste all 21 characters.'],
  ];

  function checkOne(text, thisYear = new Date().getFullYear()) {
    const cleaned = stripLabel(clean(text));
    const compact = cleaned.replace(/[\s-]/g, '');
    const other = (message) => ({ kind: 'Unknown', number: cleaned, parts: null, valid: false, issues: [message], notes: [] });

    const strange = [...new Set(compact.replace(/[A-Z0-9]/g, ''))];
    if (/\d/.test(compact) && strange.length) {
      return other(`It contains ${strange.slice(0, 3).map((c) => `“${c}”`).join(', ')}. Only the letters A to Z and digits 0 to 9 are allowed.`);
    }
    const match = OTHER_IDS.find(([pattern]) => pattern.test(compact));
    if (match) return other(match[1]);
    if (compact.length >= 12 && /\d/.test(compact)) return checkCin(compact, thisYear);
    if (/^[LU]\d{4,}/.test(compact)) return checkCin(compact, thisYear);
    if (/^[A-Z]{2}/.test(compact) && /\d/.test(compact) && compact.length <= 9) return checkLlpin(compact);
    return other('This doesn’t look like a CIN (21 characters) or an LLPIN (like AAA-1234).');
  }

  /* ---------- 3. Checking a whole list ---------- */

  function checkList(text, thisYear) {
    const seen = new Map();
    return splitInput(text).map((item) => {
      const result = { ...checkOne(item.text, thisYear), line: item.line, raw: item.raw };
      if (item.extraText) result.notes.push('Other text on this line was ignored.');
      if (result.valid) {
        if (seen.has(result.number)) result.notes.push(`Repeat of line ${seen.get(result.number)}.`);
        else seen.set(result.number, item.line);
      }
      return result;
    });
  }

  function toCsv(results) {
    const NOT_IN_LLPIN = 'Not in an LLPIN';
    const cell = (value) => {
      let text = String(value ?? '');
      if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // stops Excel running it as a formula
      return `"${text.replace(/"/g, '""')}"`;
    };
    const withDetail = (main, detail) => (main && detail ? `${main} (${detail})` : main);
    const rows = results.map((r) => {
      const llp = r.valid && r.kind === 'LLPIN';
      const known = (value) => (r.valid ? value : '');
      return [
        r.line, r.number, r.valid ? 'Valid' : 'Not valid', r.issues.join(' '), r.entity,
        llp ? 'Not applicable' : known(r.listing),
        llp ? NOT_IN_LLPIN : known(withDetail(r.state, r.stateDetail)),
        llp ? NOT_IN_LLPIN : known(r.year),
        llp ? 'LLP' : known(withDetail(r.type, r.typeDetail)),
        r.industry, r.notes.join(' '),
      ];
    });
    const header = ['Line', 'Number', 'Result', 'What is wrong', 'Company or LLP', 'Listed or unlisted', 'State', 'Year of incorporation', 'Type', 'Industry code', 'Notes'];
    return '\uFEFF' + [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
  }

  const api = { checkOne, checkList, splitInput, toCsv, STATES, TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; // tests
  else root.CinChecker = api; // browser
})(typeof window !== 'undefined' ? window : globalThis);
