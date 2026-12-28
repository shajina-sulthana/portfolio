import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidDocId,
  isValidOptionalUrl,
  validateCredential,
  validateEducation,
  validateExperience,
  validateMembership,
  validateProfile,
  validateProject,
  validateSkillGroup,
} from './portfolioValidation';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolio';

test('default portfolio passes all blueprint validators', () => {
  assert.equal(validateProfile(DEFAULT_PORTFOLIO_DATA.profile), null);
  assert.equal(validateMembership(DEFAULT_PORTFOLIO_DATA.membership), null);
  for (const s of DEFAULT_PORTFOLIO_DATA.skillGroups) {
    assert.equal(validateSkillGroup(s), null);
  }
  for (const p of DEFAULT_PORTFOLIO_DATA.projects) {
    assert.equal(validateProject(p), null);
  }
  for (const e of DEFAULT_PORTFOLIO_DATA.experience) {
    assert.equal(validateExperience(e), null);
  }
  for (const ed of DEFAULT_PORTFOLIO_DATA.education) {
    assert.equal(validateEducation(ed), null);
  }
  for (const c of DEFAULT_PORTFOLIO_DATA.credentials) {
    assert.equal(validateCredential(c), null);
  }
});

test('Dirty Dozen style adversarial inputs are rejected', () => {
  // ID poisoning
  assert.equal(isValidDocId('a'.repeat(129)), false);
  assert.equal(isValidDocId('bad id$'), false);
  assert.equal(isValidDocId('valid-id_01'), true);

  // Dangerous URL schemes blocked
  assert.equal(isValidOptionalUrl('javascript:alert(1)', 500), false);
  assert.equal(isValidOptionalUrl('data:text/html,<script>', 500), false);
  assert.equal(isValidOptionalUrl('https://github.com/shajina-sulthana', 500), true);

  // Oversized description rejected
  assert.notEqual(
    validateProject({
      ...DEFAULT_PORTFOLIO_DATA.projects[0],
      description: 'x'.repeat(2001),
    }),
    null
  );

  // Unbounded technologies rejected
  assert.notEqual(
    validateProject({
      ...DEFAULT_PORTFOLIO_DATA.projects[0],
      technologies: Array.from({ length: 21 }, (_, i) => `Tech ${i}`),
    }),
    null
  );

  // Empty categories rejected
  assert.notEqual(
    validateProject({
      ...DEFAULT_PORTFOLIO_DATA.projects[0],
      categories: [],
    }),
    null
  );
});
