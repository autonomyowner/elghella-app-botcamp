import { query } from './_generated/server';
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
