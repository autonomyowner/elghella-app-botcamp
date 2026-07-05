/// <reference types="vite/client" />
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

const modules = import.meta.glob('./**/*.ts');

test('seed inserts all rows once and is idempotent', async () => {
  const t = convexTest(schema, modules);
  await t.mutation(api.seed.run, {});
  const m1 = await t.query(api.machines.list, { kind: 'all' });
  expect(m1.length).toBeGreaterThan(0);
  await t.mutation(api.seed.run, {}); // second run must not duplicate
  const m2 = await t.query(api.machines.list, { kind: 'all' });
  expect(m2.length).toBe(m1.length);
});
