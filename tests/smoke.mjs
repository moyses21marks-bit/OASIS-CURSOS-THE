import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert.ok(html.includes('<title>OÁSIS CURSOS-THE</title>'), 'Missing app title');
assert.ok(html.includes('https://cadutltjbngvahywqgvw.supabase.co'), 'Supabase URL missing');
assert.ok(html.includes('sb_publishable_'), 'Supabase publishable key missing');
assert.ok(html.includes('auth.signInWithPassword'), 'Password login integration missing');
assert.ok(html.includes('oasis_app_state'), 'Shared cloud state integration missing');
assert.ok(html.includes('startRealtimeSync'), 'Realtime synchronization missing');
assert.ok(html.includes('student_documents'), 'Private student document integration missing');
assert.ok(html.includes('oasis-admin-users'), 'Admin user function integration missing');
assert.ok(html.includes('termsGate'), 'Terms gate missing');

const scripts = [...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)]
  .map(match => match[1]).filter(source => source.trim());
assert.ok(scripts.length > 0, 'No inline application script found');
for (const [index, source] of scripts.entries()) {
  // Compile only; do not execute browser code in CI.
  try { new Function(source); }
  catch (error) { throw new Error('Inline script ' + index + ' has a syntax error: ' + error.message); }
}

const ids = [...html.matchAll(/\\bid=["']([^"']+)["']/g)].map(match => match[1]).filter(id => !id.includes('${'));
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], 'Duplicate static HTML IDs found');

console.log('OASIS smoke checks passed: HTML markers, Supabase wiring, and inline JavaScript syntax.');
