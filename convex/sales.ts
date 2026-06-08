import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

const loc = v.object({ fr: v.string(), ar: v.string() });

export const list = query({
  args: { cat: v.optional(v.string()) },
  handler: async (ctx, { cat }) => {
    const rows =
      cat && cat !== 'all'
        ? await ctx.db
            .query('sales')
            .withIndex('by_cat', (q) => q.eq('cat', cat))
            .collect()
        : await ctx.db.query('sales').collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    price: v.number(),
    cat: v.string(),
    cond: loc,
    wilaya: loc,
  },
  handler: async (ctx, { title, price, cat, cond, wilaya }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const user = await ctx.db.get(userId);
    return await ctx.db.insert('sales', {
      cat,
      fr: title,
      ar: title,
      price,
      cond,
      wilaya,
      tone: '#1f7a52',
      seller: user?.name ?? 'Vendeur',
      rating: 0,
      ownerId: userId,
      createdAt: Date.now(),
    });
  },
});
