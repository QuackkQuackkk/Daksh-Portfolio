import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWorkMetaLine,
  filterWorks,
  formatSlideCounter,
  formatTimecode,
  getGridTracks,
  getTileBadgeAccent,
  nextWorkIndex,
  prevWorkIndex,
  validateContactBrief,
  type WorkItem,
} from './portfolioLogic';

const sampleWorks: WorkItem[] = [
  {
    id: 'w1',
    title: 'La Grasse Matinée',
    year: '2020',
    context: 'Bachelor graduation',
    role: 'Concept, Design, Animation',
    tools: ['AE', 'C4D'],
    description: 'Film',
    category: 'personal',
    featured: true,
    durationSec: 24,
    visual: { bg: '#E3E3E3', fg: '#0A0A0A', accent: '#FF1FCB', secondary: '#A9ACB4', pattern: 'blocks' },
  },
  {
    id: 'w2',
    title: 'TV5 Monde — Rebrand',
    year: '2025',
    context: 'Broadcast rebrand',
    role: 'Animation systems',
    tools: ['AE', 'Cavalry'],
    description: 'Rebrand',
    category: 'broadcast',
    featured: false,
    durationSec: 18,
    visual: { bg: '#1592FF', fg: '#0A0A0A', accent: '#FAFAFA', secondary: '#0A0A0A', pattern: 'stripes' },
  },
  {
    id: 'w3',
    title: 'Paris-CDG — Explainer',
    year: '2026',
    context: 'Airport film',
    role: 'Concept, Design, Animation',
    tools: ['AE'],
    description: 'Explainer',
    category: 'commercial',
    featured: false,
    durationSec: 20,
    visual: { bg: '#0A0A0A', fg: '#FAFAFA', accent: '#FF4B12', secondary: '#1592FF', pattern: 'prism' },
  },
];

test('getGridTracks returns equal 3x2 grid when collapsed or work tile selected', () => {
  assert.deepEqual(getGridTracks(null), { columns: '1fr 1fr 1fr', rows: '1fr 1fr' });
  assert.deepEqual(getGridTracks(1), { columns: '1fr 1fr 1fr', rows: '1fr 1fr' });
});

test('getGridTracks expands focal tile across correct row and column', () => {
  const t0 = getGridTracks(0);
  assert.ok(t0.columns.startsWith('4.15fr'));
  assert.ok(t0.rows.startsWith('4.15fr'));

  const t2 = getGridTracks(2);
  assert.ok(t2.columns.endsWith('4.15fr'));
  assert.ok(t2.rows.startsWith('4.15fr'));

  const t3 = getGridTracks(3);
  assert.ok(t3.columns.startsWith('4.15fr'));
  assert.ok(t3.rows.endsWith('4.15fr'));

  const t4 = getGridTracks(4);
  assert.equal(t4.columns, '1fr 4.15fr 1fr');
  assert.ok(t4.rows.endsWith('4.15fr'));

  const t5 = getGridTracks(5);
  assert.ok(t5.columns.endsWith('4.15fr'));
  assert.ok(t5.rows.endsWith('4.15fr'));
});

test('carousel index wrap-around handles boundaries', () => {
  assert.equal(nextWorkIndex(6, 7), 0);
  assert.equal(nextWorkIndex(0, 7), 1);
  assert.equal(prevWorkIndex(0, 7), 6);
  assert.equal(prevWorkIndex(3, 7), 2);
  assert.equal(nextWorkIndex(0, 0), 0);
  assert.equal(prevWorkIndex(0, 0), 0);
});

test('formatSlideCounter formats zero-padded indices', () => {
  assert.equal(formatSlideCounter(0, 7), '01 / 07');
  assert.equal(formatSlideCounter(6, 7), '07 / 07');
  assert.equal(formatSlideCounter(-1, 7), '07 / 07');
  assert.equal(formatSlideCounter(0, 0), '00 / 00');
});

test('filterWorks filters by category accurately', () => {
  assert.equal(filterWorks(sampleWorks, 'all').length, 3);
  assert.equal(filterWorks(sampleWorks, 'personal').length, 1);
  assert.equal(filterWorks(sampleWorks, 'broadcast')[0].id, 'w2');
  assert.equal(filterWorks(sampleWorks, 'commercial')[0].id, 'w3');
});

test('formatTimecode and buildWorkMetaLine format cleanly', () => {
  assert.equal(formatTimecode(0), '00:00');
  assert.equal(formatTimecode(75.8), '01:15');
  assert.equal(formatTimecode(-4), '00:00');
  assert.equal(
    buildWorkMetaLine(sampleWorks[0]),
    '2020 · Bachelor graduation · Concept, Design, Animation · AE · C4D'
  );
});

test('getTileBadgeAccent matches reference active badge hues', () => {
  assert.equal(getTileBadgeAccent(0).bg, '#FF4B12');
  assert.equal(getTileBadgeAccent(2).bg, '#FF1FCB');
  assert.equal(getTileBadgeAccent(4).bg, '#1592FF');
  assert.equal(getTileBadgeAccent(5).bg, '#00A63C');
});

test('validateContactBrief catches missing/invalid fields', () => {
  const bad = validateContactBrief('', 'nope', 'hi');
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.message);

  const ok = validateContactBrief('Alex', 'alex@studio.fr', 'Would love to collaborate on a rebrand.');
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});
