import test from 'node:test';
import assert from 'node:assert/strict';
import { churchConfig } from '../church.config';
import sitemap from '../app/sitemap';

const paths = () => sitemap().map(({ url }) => new URL(url).pathname);

test('the fellowship switch controls the sitemap', () => {
  const before = churchConfig.features.fellowship;
  churchConfig.features.fellowship = false;
  assert.ok(!paths().includes('/fellowship'));
  churchConfig.features.fellowship = true;
  assert.ok(paths().includes('/fellowship'));
  churchConfig.features.fellowship = before;
});

test('the thank-you page is not in the sitemap, and the give page is', () => {
  assert.ok(paths().includes('/give'));
  assert.ok(!paths().some((path) => path.startsWith('/give/')));
});
