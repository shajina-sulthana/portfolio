import test from 'node:test';
import assert from 'node:assert/strict';
import { buildResumePdfBytes } from './resumePdf';

test('buildResumePdfBytes emits a structurally valid PDF 1.4 document', () => {
  const bytes = buildResumePdfBytes();
  assert.ok(bytes.length > 1000);

  const text = new TextDecoder().decode(bytes);
  assert.ok(text.startsWith('%PDF-1.4\n'));
  assert.ok(text.includes('%%EOF'));
  assert.ok(text.includes('Shajina Sulthana K.'));
  assert.ok(text.includes('IFET College of Engineering'));
  assert.ok(text.includes('8.90 / 10'));
  assert.ok(text.includes('Macx Technology'));
  assert.ok(text.includes('Smart Health Screening and Triage Box'));
  assert.ok(text.includes('xref'));
  assert.ok(text.includes('startxref'));
});
