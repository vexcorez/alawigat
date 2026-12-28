import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const oldUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const oldKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-public-key';
let admin = true;
let validSession = true;
let rpcError = null;
let roleWrites = 0;
const client = {
  auth: { getUser: async () => ({ data: { user: validSession ? { id: 'admin-id' } : null }, error: null }) },
  from: () => ({
    select: () => ({ eq: () => ({ single: async () => ({ data: { is_admin: admin } }) }) }),
    update: () => ({ eq: async () => { roleWrites++; return { error: null }; } }),
  }),
  rpc: async () => ({ data: [{ id: 'student-id', practiceAttempts: 4, mockAttempts: 12, mockExamsCompleted: 1, siteTimeSeconds: 600 }], error: rpcError }),
};
try {
  const source = readFileSync(new URL('../src/app/api/admin/users/route.ts', import.meta.url), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const route = {};
  new Function('require', 'exports', code)(name => name === 'next/server' ? { NextResponse: Response } : { createClient: () => client }, route);
  const request = (token = true, method = 'GET') => new Request('https://site.example/api/admin/users', { method, headers: token ? { authorization: 'Bearer test-token' } : {}, ...(method === 'PATCH' ? { body: JSON.stringify({ userId: 'student-id', isAdmin: false }) } : {}) });
  assert.equal((await route.GET(request(false))).status, 401);
  assert.equal((await route.PATCH(request(false, 'PATCH'))).status, 401);
  assert.equal(roleWrites, 0);
  validSession = false;
  assert.equal((await route.GET(request())).status, 401);
  validSession = true;
  admin = false;
  assert.equal((await route.GET(request())).status, 403);
  admin = true;
  const response = await route.GET(request());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal((await response.json()).users[0].mockExamsCompleted, 1);
  rpcError = { message: 'Statistics unavailable' };
  assert.equal((await route.GET(request())).status, 500, 'Database errors cannot masquerade as zero activity');
  assert.equal((await route.PATCH(request(true, 'PATCH'))).status, 200);
  assert.equal(roleWrites, 1);
  console.log('Admin checks passed: authentication, admin authorization, statistics response, no caching, explicit database failures, protected role updates.');
} finally {
  if (oldUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL; else process.env.NEXT_PUBLIC_SUPABASE_URL = oldUrl;
  if (oldKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = oldKey;
}
