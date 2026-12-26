// Run with: npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkOne, checkList, toCsv, STATES, TYPES } = require('../js/cin.js');

const YEAR = 2026;
const one = (text) => checkOne(text, YEAR);
const bad = (text, pattern) => {
  const r = one(text);
  assert.equal(r.valid, false, `${text} should not be valid`);
  assert.match(r.issues.join(' '), pattern);
  return r;
};

test('reads every part of a real CIN', () => {
  const r = one('L17110MH1973PLC019786');
  assert.equal(r.valid, true);
  assert.deepEqual(
    [r.entity, r.listing, r.state, r.year, r.type, r.industry, r.reg],
    ['Company', 'Listed', 'Maharashtra', '1973', 'Public limited', '17110', '019786']
  );
});

test('real CINs seen on public sites are valid', () => {
  for (const cin of ['U72900KA2010PTC086596', 'U62099KA2024PTC194183', 'L85110KA1981PLC013115', 'U72200TN2004PTC053982', 'U46909DL2026PTC554593', 'L01631KA2010PTC096843']) {
    assert.equal(one(cin).valid, true, cin);
  }
});

test('every state and type code is accepted', () => {
  for (const s of Object.keys(STATES)) assert.equal(one(`U62099${s}2024PTC194183`).valid, true, s);
  for (const t of Object.keys(TYPES)) assert.equal(one(`U62099KA2024${t}194183`).valid, true, t);
});

test('LLPINs: with, without and with a spaced hyphen', () => {
  for (const id of ['AAA-1234', 'aaa1234', 'AAA 1234', 'AAA – 1234', 'ACC-0023']) {
    const r = one(id);
    assert.equal(r.valid, true, id);
    assert.equal(r.entity, 'LLP');
    assert.equal(r.state, undefined);
    assert.equal(r.year, undefined);
  }
  assert.equal(one('aaa1234').number, 'AAA-1234');
});

test('LLPIN mistakes are named', () => {
  bad('AAA-123', /Serial number “123” has 3 digits. It needs 4/);
  bad('AAAA-1234', /Letter series “AAAA” has 4 letters. It needs 3/);
  bad('AA-1234', /has 2 letters/);
  assert.equal(bad('AAA-12O4', /Character 6 is “O”/).suggestion, 'AAA-1204');
  assert.match(one('ZZZ-9999').notes[0], /start with A/);
});

test('messy but correct input is cleaned', () => {
  for (const text of ['  l17110mh1973plc019786 ', 'L17110 MH 1973 PLC 019786', 'L17110-MH-1973-PLC-019786', 'CIN: L17110MH1973PLC019786', 'CIN No. L17110MH1973PLC019786', '"L17110MH1973PLC019786"', '1. L17110MH1973PLC019786.', '\u200BL17110MH1973PLC019786\uFEFF', 'Ｌ17110MH1973PLC019786']) {
    const [r] = checkList(text, YEAR);
    assert.equal(r.valid, true, text);
    assert.equal(r.number, 'L17110MH1973PLC019786');
  }
});

test('says exactly which part is wrong', () => {
  bad('X17110MH1973PLC019786', /first letter is “X”/);
  bad('L1711MH1973PLC019786', /Industry code “1711” has 4 digits. It needs 5/);
  bad('L17110MH1973PLC19786', /Registration number “19786” has 5 digits. It needs 6/);
  bad('L17110MH1973PLC0197861', /has 7 digits/);
  bad('L17110XX1973PLC019786', /“XX” is not a state code/);
  bad('U62099UK2024PTC194183', /UR or UT/);
  bad('L17110MH2027PLC019786', /in the future/);
  bad('L17110MH1700PLC019786', /too early/);
  bad('L17110MH1973ABC019786', /“ABC” is not a known company type/);
  bad('L17110MH1973PLC000000', /all zeros/);
});

test('reports several mistakes at once', () => {
  assert.equal(one('X17110ZZ2099ABC000000').issues.length, 5);
});

test('suggests a fix for look-alike characters', () => {
  assert.equal(bad('L1711OMH1973PLC019786', /Character 6 is “O”/).suggestion, 'L17110MH1973PLC019786');
  assert.equal(bad('L17110MH1973PLCO19786', /./).suggestion, 'L17110MH1973PLC019786');
  assert.equal(one('L1711OXX1973PLC019786').suggestion, null);
});

test('a look-alike letter from another alphabet is caught', () => {
  bad('L17110МH1973PLC019786', /Only the letters A to Z/); // Cyrillic М
});

test('other ID numbers are recognised', () => {
  bad('F01234', /FCRN/);
  bad('ABCDE1234F', /PAN/);
  bad('27ABCDE1234F1Z5', /GSTIN/);
  bad('03287473', /DIN/);
  bad('019786', /only the registration number/);
  bad('hello', /doesn’t look like/);
});

test('unusual but possible numbers are valid with a note', () => {
  assert.match(one('L17110MH1973PTC019786').notes[0], /Unusual/);
  assert.match(one('U62099KA2005OPC194183').notes[0], /converted/);
});

test('lists: blank lines, repeats, names, commas and Windows line ends', () => {
  const r = checkList('L17110MH1973PLC019786\r\n\r\nAAA-1234\r\nl17110mh1973plc019786\nReliance Industries, L17110MH1973PLC019786\nU72900KA2010PTC086596, AAB-5678', YEAR);
  assert.equal(r.length, 6);
  assert.deepEqual(r.map((x) => x.line), [1, 3, 4, 5, 6, 6]);
  assert.ok(r.every((x) => x.valid));
  assert.match(r[2].notes[0], /Repeat of line 1/);
  assert.deepEqual(checkList(' \n\n ', YEAR), []);
});

test('a bad number next to a good one is not hidden', () => {
  const r = checkList('L17110MH1973PLC019786, U123', YEAR);
  assert.equal(r.length, 2);
  assert.equal(r[1].valid, false);
});

test('a column title copied from a spreadsheet is skipped', () => {
  assert.equal(checkList('CIN\nL17110MH1973PLC019786', YEAR).length, 1);
  assert.equal(checkList('CIN Number\nAAA-1234', YEAR).length, 1);
});

test('extra text on a line is mentioned', () => {
  const [r] = checkList('Reliance L17110MH1973PLC019786 (Mumbai)', YEAR);
  assert.equal(r.valid, true);
  assert.match(r.notes[0], /ignored/);
});

test('CSV cannot carry spreadsheet formulas', () => {
  assert.match(toCsv(checkList('=1+1', YEAR)), /"'=1\+1"/);
});

test('ten thousand lines take under two seconds', () => {
  const start = Date.now();
  assert.equal(checkList('L17110MH1973PLC019786\n'.repeat(10000), YEAR).length, 10000);
  assert.ok(Date.now() - start < 2000);
});
