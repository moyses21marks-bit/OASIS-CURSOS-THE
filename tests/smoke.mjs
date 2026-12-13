import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const marker of [
  '<title>OÁSIS CURSOS-THE</title>',
  'https://cadutltjbngvahywqgvw.supabase.co',
  'sb_publishable_',
  'auth.signInWithPassword',
  'id="authGate" class="oasis-login"',
  'id="authForm"',
  'id="authEmail"',
  'id="authPassword"',
  'id="forgotPasswordBtn"',
  'id="toggleLoginPassword"',
  'id="rememberAccess"',
  'Versão Beta 2.0',
  'oasis_app_state',
  'startRealtimeSync',
  'student_documents',
  'oasis-admin-users',
  'oasis-public-applications',
  'termsGate',
  'renderPublicRegistration',
  'loadApplicationsPage',
  'loadTeacherDashboard'
]) assert.ok(html.includes(marker), 'Missing app marker: ' + marker);

const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1]).filter(source => source.trim());
assert.ok(scripts.length > 0, 'No inline application script found');
for (const [index, source] of scripts.entries()) {
  try { new Function(source); }
  catch (error) { throw new Error('Inline script ' + index + ' syntax error: ' + error.message); }
}

const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]).filter(id => !id.includes('${'));
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], 'Duplicate static HTML IDs found');

assert.ok(!/SUPABASE_SERVICE_ROLE_KEY|sb_secret_|service_role/i.test(html), 'A privileged Supabase key/reference must never appear in the public client');
console.log('OASIS smoke checks passed.');
