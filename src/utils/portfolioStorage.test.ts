import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolio';
import {
  generatePortfolioTsSource,
  normalizePortfolioData,
  parsePortfolioJson,
} from './portfolioStorage';

test('normalizePortfolioData merges partial data and upgrades email placeholder', () => {
  const normalized = normalizePortfolioData(
    {
      profile: { name: 'Shajina K.' },
      contact: { email: '[YOUR EMAIL]' },
    },
    DEFAULT_PORTFOLIO_DATA
  );

  assert.equal(normalized.profile.name, 'Shajina K.');
  assert.equal(normalized.contact.email, 'sshajinkareem@gmail.com');
  assert.equal(normalized.projects.length, DEFAULT_PORTFOLIO_DATA.projects.length);
  assert.equal(normalized.resume?.url, '');
});

test('parsePortfolioJson validates malformed and valid backups', () => {
  const bad = parsePortfolioJson('[1,2,3]', DEFAULT_PORTFOLIO_DATA);
  assert.equal(bad.data, null);
  assert.ok(bad.error);

  const invalidJson = parsePortfolioJson('{not-json', DEFAULT_PORTFOLIO_DATA);
  assert.equal(invalidJson.data, null);
  assert.ok(invalidJson.error);

  const ok = parsePortfolioJson(JSON.stringify(DEFAULT_PORTFOLIO_DATA), DEFAULT_PORTFOLIO_DATA);
  assert.equal(ok.error, null);
  assert.equal(ok.data?.profile.name, DEFAULT_PORTFOLIO_DATA.profile.name);
});

test('generatePortfolioTsSource produces valid module source', () => {
  const src = generatePortfolioTsSource(DEFAULT_PORTFOLIO_DATA);
  assert.ok(src.includes('export const DEFAULT_PORTFOLIO_DATA: PortfolioData ='));
  assert.ok(src.includes('sshajinkareem@gmail.com'));
});
