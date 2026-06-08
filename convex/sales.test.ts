/// <reference types="vite/client" />
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

const modules = import.meta.glob('./**/*.ts');

test('list filters by category', async () => {
  const t = convexTest(schema, modules);
  await t.mutation(api.seed.run, {});
  const irrig = await t.query(api.sales.list, { cat: 'irrig' });
  expect(irrig.every((s) => s.cat === 'irrig')).toBe(true);
  expect(irrig.length).toBeGreaterThan(0);
});

test('create requires auth', async () => {
  const t = convexTest(schema, modules);
  await expect(
    t.mutation(api.sales.create, {
      title: 'X', price: 1000, cat: 'tools',
      cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
    }),
  ).rejects.toThrow();
});

test('create sets owner and mirrors title to fr/ar', async () => {
  const t = convexTest(schema, modules);
  const uid = await t.run(async (ctx) =>
    ctx.db.insert('users', { name: 'Test', verified: false }));
  const asUid = t.withIdentity({ subject: uid });
  const id = await asUid.mutation(api.sales.create, {
    title: 'Pompe X', price: 5000, cat: 'pump',
    cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
  });
  const row = await asUid.run(async (ctx) => ctx.db.get(id));
  expect(row?.fr).toBe('Pompe X');
  expect(row?.ar).toBe('Pompe X');
  expect(row?.ownerId).toBe(uid);
});
