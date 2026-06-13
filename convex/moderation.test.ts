/// <reference types="vite/client" />
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

const modules = import.meta.glob('./**/*.ts');

const mkUser = (t: ReturnType<typeof convexTest>, name: string) =>
  t.run(async (ctx) => ctx.db.insert('users', { name, verified: false }));

test('report and block require auth', async () => {
  const t = convexTest(schema, modules);
  await expect(
    t.mutation(api.moderation.reportContent, { targetType: 'sale', targetId: 'x', reason: 'spam' }),
  ).rejects.toThrow();
});

test('blockUser is idempotent and hides blocked sellers from sales.list', async () => {
  const t = convexTest(schema, modules);
  const me = await mkUser(t, 'Me');
  const seller = await mkUser(t, 'Seller');
  const asMe = t.withIdentity({ subject: me });
  const asSeller = t.withIdentity({ subject: seller });

  await asSeller.mutation(api.sales.create, {
    title: 'Pompe', price: 5000, cat: 'pump',
    cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
  });

  // Visible before blocking.
  expect((await asMe.query(api.sales.list, {})).length).toBe(1);

  await asMe.mutation(api.moderation.blockUser, { blockedUserId: seller });
  await asMe.mutation(api.moderation.blockUser, { blockedUserId: seller }); // idempotent
  const blocks = await asMe.query(api.moderation.myBlocks, {});
  expect(blocks).toEqual([seller]);

  // Hidden after blocking; still visible to a signed-out viewer.
  expect((await asMe.query(api.sales.list, {})).length).toBe(0);
  expect((await t.query(api.sales.list, {})).length).toBe(1);

  await asMe.mutation(api.moderation.unblockUser, { blockedUserId: seller });
  expect((await asMe.query(api.sales.list, {})).length).toBe(1);
});

test('cannot block yourself', async () => {
  const t = convexTest(schema, modules);
  const me = await mkUser(t, 'Me');
  const asMe = t.withIdentity({ subject: me });
  await expect(asMe.mutation(api.moderation.blockUser, { blockedUserId: me })).rejects.toThrow();
});

test('deleteAccount removes app data and auth records', async () => {
  const t = convexTest(schema, modules);
  const me = await mkUser(t, 'Me');
  const asMe = t.withIdentity({ subject: me });

  await asMe.mutation(api.sales.create, {
    title: 'Pompe', price: 5000, cat: 'pump',
    cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
  });
  // Seed an auth account + session + refresh token to verify the cascade.
  await t.run(async (ctx) => {
    const accountId = await ctx.db.insert('authAccounts', {
      userId: me, provider: 'password', providerAccountId: 'me@x.com',
    });
    const sessionId = await ctx.db.insert('authSessions', { userId: me, expirationTime: 0 });
    await ctx.db.insert('authRefreshTokens', { sessionId, expirationTime: 0 });
    await ctx.db.insert('authVerificationCodes', {
      accountId, provider: 'password', code: 'c', expirationTime: 0,
    });
  });

  await asMe.mutation(api.me.deleteAccount, {});

  const leftovers = await t.run(async (ctx) => ({
    user: await ctx.db.get(me),
    sales: await ctx.db.query('sales').collect(),
    sessions: await ctx.db.query('authSessions').collect(),
    accounts: await ctx.db.query('authAccounts').collect(),
    refresh: await ctx.db.query('authRefreshTokens').collect(),
    codes: await ctx.db.query('authVerificationCodes').collect(),
  }));
  expect(leftovers.user).toBeNull();
  expect(leftovers.sales).toHaveLength(0);
  expect(leftovers.sessions).toHaveLength(0);
  expect(leftovers.accounts).toHaveLength(0);
  expect(leftovers.refresh).toHaveLength(0);
  expect(leftovers.codes).toHaveLength(0);
});

test('deleteAccount requires auth', async () => {
  const t = convexTest(schema, modules);
  await expect(t.mutation(api.me.deleteAccount, {})).rejects.toThrow();
});
