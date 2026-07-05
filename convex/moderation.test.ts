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
    t.mutation(api.moderation.reportContent, { targetType: 'user', targetId: 'x', reason: 'spam' }),
  ).rejects.toThrow();
});

test('blockUser is idempotent and lists blocked users', async () => {
  const t = convexTest(schema, modules);
  const me = await mkUser(t, 'Me');
  const other = await mkUser(t, 'Other');
  const asMe = t.withIdentity({ subject: me });

  await asMe.mutation(api.moderation.blockUser, { blockedUserId: other });
  await asMe.mutation(api.moderation.blockUser, { blockedUserId: other }); // idempotent
  const blocks = await asMe.query(api.moderation.myBlocks, {});
  expect(blocks).toEqual([other]);

  await asMe.mutation(api.moderation.unblockUser, { blockedUserId: other });
  expect((await asMe.query(api.moderation.myBlocks, {}))).toEqual([]);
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

  await asMe.mutation(api.machines.create, {
    title: 'Tracteur', kind: { fr: 'Tracteur', ar: 'جرار' }, price: 5000,
    wilaya: { fr: 'Blida', ar: 'البليدة' },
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
    machines: await ctx.db.query('machines').collect(),
    sessions: await ctx.db.query('authSessions').collect(),
    accounts: await ctx.db.query('authAccounts').collect(),
    refresh: await ctx.db.query('authRefreshTokens').collect(),
    codes: await ctx.db.query('authVerificationCodes').collect(),
  }));
  expect(leftovers.user).toBeNull();
  expect(leftovers.machines).toHaveLength(0);
  expect(leftovers.sessions).toHaveLength(0);
  expect(leftovers.accounts).toHaveLength(0);
  expect(leftovers.refresh).toHaveLength(0);
  expect(leftovers.codes).toHaveLength(0);
});

test('deleteAccount requires auth', async () => {
  const t = convexTest(schema, modules);
  await expect(t.mutation(api.me.deleteAccount, {})).rejects.toThrow();
});
