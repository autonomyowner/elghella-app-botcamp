import { query, mutation } from './_generated/server';
import { getAuthUserId } from '@convex-dev/auth/server';

export const profile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db.get(userId);
  },
});

export const myListings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query('sales')
      .withIndex('by_owner', (q) => q.eq('ownerId', userId))
      .collect();
  },
});

export const myBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query('bookings')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect();
  },
});

// Permanently delete the signed-in user's account and all associated data.
// Required by Google Play for any app that offers account creation. The client
// must call signOut() afterwards. Deletes app data + Convex Auth records so the
// account cannot authenticate again.
export const deleteAccount = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');

    // App data owned by the user.
    const sales = await ctx.db
      .query('sales')
      .withIndex('by_owner', (q) => q.eq('ownerId', userId))
      .collect();
    const bookings = await ctx.db
      .query('bookings')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect();
    const reports = await ctx.db
      .query('reports')
      .withIndex('by_reporter', (q) => q.eq('reporterId', userId))
      .collect();
    const blocks = await ctx.db
      .query('blocks')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect();
    for (const doc of [...sales, ...bookings, ...reports, ...blocks]) {
      await ctx.db.delete(doc._id);
    }

    // Convex Auth records: refresh tokens (per session) → sessions → accounts.
    const sessions = await ctx.db
      .query('authSessions')
      .withIndex('userId', (q) => q.eq('userId', userId))
      .collect();
    for (const session of sessions) {
      const refreshTokens = await ctx.db
        .query('authRefreshTokens')
        .withIndex('sessionId', (q) => q.eq('sessionId', session._id))
        .collect();
      for (const token of refreshTokens) await ctx.db.delete(token._id);
      await ctx.db.delete(session._id);
    }
    const accounts = await ctx.db
      .query('authAccounts')
      .withIndex('userIdAndProvider', (q) => q.eq('userId', userId))
      .collect();
    for (const account of accounts) {
      const codes = await ctx.db
        .query('authVerificationCodes')
        .withIndex('accountId', (q) => q.eq('accountId', account._id))
        .collect();
      for (const code of codes) await ctx.db.delete(code._id);
      await ctx.db.delete(account._id);
    }

    await ctx.db.delete(userId);
  },
});
