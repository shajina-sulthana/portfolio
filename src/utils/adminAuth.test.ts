import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAdminRoutePath,
  isAuthorizedAdminClaims,
  sanitizeSlugId,
} from './adminAuth';

test('isAuthorizedAdminClaims requires verified email or active admin doc', () => {
  assert.equal(
    isAuthorizedAdminClaims({
      email: 'sshajinkareem@gmail.com',
      emailVerified: true,
      hasActiveAdminDoc: false,
    }),
    true
  );

  // Unverified spoof attempt must be denied
  assert.equal(
    isAuthorizedAdminClaims({
      email: 'sshajinkareem@gmail.com',
      emailVerified: false,
      hasActiveAdminDoc: false,
    }),
    false
  );

  // Non-admin verified user must be denied
  assert.equal(
    isAuthorizedAdminClaims({
      email: 'visitor@example.com',
      emailVerified: true,
      hasActiveAdminDoc: false,
    }),
    false
  );

  // Active admin doc grants access regardless of email list
  assert.equal(
    isAuthorizedAdminClaims({
      email: 'custom-admin@domain.com',
      emailVerified: true,
      hasActiveAdminDoc: true,
    }),
    true
  );
});

test('isAdminRoutePath detects /admin and nested /admin paths only', () => {
  assert.equal(isAdminRoutePath('/admin'), true);
  assert.equal(isAdminRoutePath('/admin/'), true);
  assert.equal(isAdminRoutePath('/admin/projects'), true);
  assert.equal(isAdminRoutePath('/'), false);
  assert.equal(isAdminRoutePath('/administrator'), false);
});

test('sanitizeSlugId produces rule-safe Firestore document IDs', () => {
  assert.equal(sanitizeSlugId('My AI Project! #1'), 'my-ai-project-1');
  assert.match(sanitizeSlugId('   ', 'project'), /^project-\d+$/);
  assert.ok(sanitizeSlugId('a'.repeat(200)).length <= 80);
});
