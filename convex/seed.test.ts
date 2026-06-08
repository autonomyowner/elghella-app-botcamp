/// <reference types="vite/client" />
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

const modules = import.meta.glob('./**/*.ts');

test('seed inserts all rows once and is idempotent', async () => {
  const t = convexTest(schema, modules);
  await t.mutation(api.seed.run, {});
  const sales1 = await t.query(api.sales.list, {});
  expect(sales1.length).toBe(8);
  await t.mutation(api.seed.run, {}); // second run must not duplicate
  const sales2 = await t.query(api.sales.list, {});
  expect(sales2.length).toBe(8);
});
