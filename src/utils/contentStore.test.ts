import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PORTFOLIO_CONTENT } from '../data/defaultPortfolioContent';
import {
  createNewWorkItem,
  deleteWorkById,
  getFeaturedWorks,
  mergeWithDefaults,
  parseContentJson,
  parseLinesInput,
  parseToolsInput,
  serializeContent,
  updateWorkById,
} from './contentStore';

test('parseToolsInput trims whitespace and drops empties', () => {
  assert.deepEqual(parseToolsInput(' AE , C4D,, Blender  '), ['AE', 'C4D', 'Blender']);
  assert.deepEqual(parseToolsInput('   '), []);
});

test('parseLinesInput splits lines and falls back when empty', () => {
  assert.deepEqual(parseLinesInput('HELLO\nWORLD', ['A']), ['HELLO', 'WORLD']);
  assert.deepEqual(parseLinesInput('  \n  ', ['FALLBACK']), ['FALLBACK']);
});

test('mergeWithDefaults safely hydrates partial user edits', () => {
  const merged = mergeWithDefaults(
    { brand: { fullName: 'Maya Patel' }, about: { intro: 'Hi!' } },
    DEFAULT_PORTFOLIO_CONTENT
  );
  assert.equal(merged.brand.fullName, 'Maya Patel');
  assert.equal(merged.brand.role, DEFAULT_PORTFOLIO_CONTENT.brand.role);
  assert.equal(merged.about.intro, 'Hi!');
  assert.equal(merged.about.highlight1, DEFAULT_PORTFOLIO_CONTENT.about.highlight1);
  assert.equal(merged.works.length, DEFAULT_PORTFOLIO_CONTENT.works.length);
});

test('mergeWithDefaults strips legacy gedeon.com link from journey stages', () => {
  const merged = mergeWithDefaults(
    {
      journey: [
        {
          id: 'gedeon',
          shortTitle: 'Gedeon',
          shortMeta: '2020 → now',
          kicker: '2020 → NOW',
          title: 'GEDEON, PARIS',
          subtitle: 'Broadcast design',
          description: 'Studio',
          link: { label: 'gedeon.com', href: 'https://gedeon.com/' },
        },
      ],
    },
    DEFAULT_PORTFOLIO_CONTENT
  );
  assert.equal(merged.journey[0].link, undefined);
});

test('parseContentJson round-trips serialized content and rejects invalid JSON', () => {
  const copy = mergeWithDefaults(
    { brand: { fullName: 'Alex Rivera' } },
    DEFAULT_PORTFOLIO_CONTENT
  );
  const res = parseContentJson(serializeContent(copy), DEFAULT_PORTFOLIO_CONTENT);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.content.brand.fullName, 'Alex Rivera');
  }

  const bad = parseContentJson('{not-json', DEFAULT_PORTFOLIO_CONTENT);
  assert.equal(bad.ok, false);

  const arr = parseContentJson('[]', DEFAULT_PORTFOLIO_CONTENT);
  assert.equal(arr.ok, false);
});

test('work CRUD helpers add, update, delete, and resolve featured fallback', () => {
  const added = createNewWorkItem(2);
  const list = [added, ...DEFAULT_PORTFOLIO_CONTENT.works];
  assert.equal(list.length, DEFAULT_PORTFOLIO_CONTENT.works.length + 1);

  const updated = updateWorkById(list, added.id, { title: 'MY REEL', year: '2027' });
  assert.equal(updated[0].title, 'MY REEL');
  assert.equal(updated[0].year, '2027');

  const removed = deleteWorkById(updated, added.id);
  assert.equal(removed.length, DEFAULT_PORTFOLIO_CONTENT.works.length);

  // If no works marked featured, getFeaturedWorks falls back to all works
  const noneFeatured = removed.slice(0, 2).map((w) => ({ ...w, featured: false }));
  assert.equal(getFeaturedWorks(noneFeatured).length, 2);
});
