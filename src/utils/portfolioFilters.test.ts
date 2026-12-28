import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../data/portfolio';
import {
  buildMailtoHref,
  filterProjects,
  getSafeExternalUrl,
  isConfiguredValue,
  validateContactForm,
} from './portfolioFilters';

test('isConfiguredValue distinguishes placeholders from real values', () => {
  assert.equal(isConfiguredValue('[YOUR EMAIL]'), false);
  assert.equal(isConfiguredValue('  [GITHUB REPO URL]  '), false);
  assert.equal(isConfiguredValue(''), false);
  assert.equal(isConfiguredValue('https://github.com/shajina-sulthana'), true);
  assert.equal(isConfiguredValue('hello@example.com'), true);
});

test('filterProjects returns accurate subsets per category', () => {
  assert.equal(filterProjects(PROJECTS, 'all').length, 4);
  assert.equal(filterProjects(PROJECTS, 'iot').length, 2);
  assert.equal(filterProjects(PROJECTS, 'web').length, 1);
  assert.equal(filterProjects(PROJECTS, 'ai-ml').length, 3);
});

test('validateContactForm rejects missing and malformed inputs', () => {
  const emptyErrors = validateContactForm({
    name: '',
    email: 'invalid-email',
    subject: '   ',
    message: 'Hi',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.subject);
  assert.ok(emptyErrors.message);

  const validErrors = validateContactForm({
    name: 'Ananya',
    email: 'ananya@example.com',
    subject: 'AI/ML Engineering Opportunity',
    message: 'Would love to connect about an upcoming role.',
  });
  assert.deepEqual(validErrors, {});
});

test('buildMailtoHref returns null for unconfigured placeholder email', () => {
  const values = {
    name: 'Ananya',
    email: 'ananya@example.com',
    subject: 'Hello',
    message: 'Checking in about your portfolio.',
  };
  assert.equal(buildMailtoHref('[YOUR EMAIL]', values), null);

  const href = buildMailtoHref('shajina@example.com', values);
  assert.ok(href?.startsWith('mailto:shajina@example.com?subject=Hello'));
});

test('getSafeExternalUrl blocks javascript URLs and placeholders', () => {
  assert.equal(getSafeExternalUrl('[YOUR LINKEDIN URL]'), null);
  assert.equal(getSafeExternalUrl('javascript:alert(1)'), null);
  assert.equal(
    getSafeExternalUrl('https://github.com/shajina-sulthana'),
    'https://github.com/shajina-sulthana'
  );
});
