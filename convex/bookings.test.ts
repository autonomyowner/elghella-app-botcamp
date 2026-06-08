/// <reference types="vite/client" />
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

const modules = import.meta.glob('./**/*.ts');

test('booking create requires auth and shows in myBookings', async () => {
  const t = convexTest(schema, modules);
  await expect(
    t.mutation(api.bookings.create, {
      itemId: 'x', itemType: 'machine', itemTitle: { fr: 'T', ar: 'ت' },
      startDate: '2026-06-10', endDate: '2026-06-12', capacity: 1,
    }),
  ).rejects.toThrow();

  const uid = await t.run(async (ctx) =>
    ctx.db.insert('users', { name: 'U', verified: false }));
  const asUid = t.withIdentity({ subject: uid });
  await asUid.mutation(api.bookings.create, {
    itemId: 'x', itemType: 'machine', itemTitle: { fr: 'T', ar: 'ت' },
    startDate: '2026-06-10', endDate: '2026-06-12', capacity: 1,
  });
  const mine = await asUid.query(api.me.myBookings, {});
  expect(mine.length).toBe(1);
});
