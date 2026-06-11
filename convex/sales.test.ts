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

test('create rejects empty title and non-positive price', async () => {
  const t = convexTest(schema, modules);
  const uid = await t.run(async (ctx) =>
    ctx.db.insert('users', { name: 'Test', verified: false }));
  const asUid = t.withIdentity({ subject: uid });
  const base = {
    cat: 'pump',
    cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
  };
  await expect(asUid.mutation(api.sales.create, { ...base, title: '  ', price: 100 })).rejects.toThrow();
  await expect(asUid.mutation(api.sales.create, { ...base, title: 'X', price: 0 })).rejects.toThrow();
});

test('create stores phone, falls back to profile phone', async () => {
  const t = convexTest(schema, modules);
  const uid = await t.run(async (ctx) =>
    ctx.db.insert('users', { name: 'Test', phone: '0555000000', verified: false }));
  const asUid = t.withIdentity({ subject: uid });
  const base = {
    title: 'Pompe X', price: 5000, cat: 'pump',
    cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
  };
  const withPhone = await asUid.mutation(api.sales.create, { ...base, phone: '0666111222' });
  const withoutPhone = await asUid.mutation(api.sales.create, base);
  expect((await t.run((ctx) => ctx.db.get(withPhone)))?.phone).toBe('0666111222');
  expect((await t.run((ctx) => ctx.db.get(withoutPhone)))?.phone).toBe('0555000000');
});

test('generateUploadUrl requires auth', async () => {
  const t = convexTest(schema, modules);
  await expect(t.mutation(api.sales.generateUploadUrl, {})).rejects.toThrow();
});

test('photos round-trip: create with photoIds, list and get resolve URLs', async () => {
  const t = convexTest(schema, modules);
  const uid = await t.run(async (ctx) =>
    ctx.db.insert('users', { name: 'Test', verified: false }));
  const asUid = t.withIdentity({ subject: uid });
  const storageId = await t.run(async (ctx) =>
    ctx.storage.store(new Blob([new Uint8Array([1, 2, 3])])));
  const id = await asUid.mutation(api.sales.create, {
    title: 'Pompe X', price: 5000, cat: 'pump',
    cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
    photoIds: [storageId],
  });
  const listed = await t.query(api.sales.list, { cat: 'pump' });
  expect(listed.find((s) => s._id === id)?.photoUrl).toBeTruthy();
  const got = await t.query(api.items.get, { table: 'sales', id });
  expect(got && 'photoUrls' in got && got.photoUrls).toHaveLength(1);
});
