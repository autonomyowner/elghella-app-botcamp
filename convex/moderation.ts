import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

// Report objectionable content or a user. Required by the Google Play UGC policy.
export const reportContent = mutation({
  args: {
    targetType: v.union(v.literal('sale'), v.literal('user')),
    targetId: v.string(),
    reason: v.string(),
  },
  handler: async (ctx, { targetType, targetId, reason }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    return await ctx.db.insert('reports', {
      reporterId: userId,
      targetType,
      targetId,
      reason: reason.slice(0, 1000),
      createdAt: Date.now(),
    });
  },
});

// Block a user so their listings no longer appear for the caller. Idempotent.
export const blockUser = mutation({
  args: { blockedUserId: v.id('users') },
  handler: async (ctx, { blockedUserId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    if (userId === blockedUserId) throw new Error('Cannot block yourself');
    const existing = await ctx.db
      .query('blocks')
      .withIndex('by_user_and_blocked', (q) =>
        q.eq('userId', userId).eq('blockedUserId', blockedUserId),
      )
      .first();
    if (existing) return existing._id;
    return await ctx.db.insert('blocks', { userId, blockedUserId, createdAt: Date.now() });
  },
});

export const unblockUser = mutation({
  args: { blockedUserId: v.id('users') },
  handler: async (ctx, { blockedUserId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const existing = await ctx.db
      .query('blocks')
      .withIndex('by_user_and_blocked', (q) =>
        q.eq('userId', userId).eq('blockedUserId', blockedUserId),
      )
      .first();
    if (existing) await ctx.db.delete(existing._id);
  },
});

// The set of users the caller has blocked (empty when signed out).
export const myBlocks = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const rows = await ctx.db
      .query('blocks')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .collect();
    return rows.map((r) => r.blockedUserId);
  },
});
