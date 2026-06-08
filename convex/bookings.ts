import { mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

const loc = v.object({ fr: v.string(), ar: v.string() });

export const create = mutation({
  args: {
    itemId: v.string(),
    itemType: v.union(v.literal('machine'), v.literal('coldroom')),
    itemTitle: loc,
    startDate: v.string(),
    endDate: v.string(),
    capacity: v.number(),
  },
  handler: async (ctx, a) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    return await ctx.db.insert('bookings', {
      ...a,
      userId,
      status: 'requested',
      createdAt: Date.now(),
    });
  },
});
