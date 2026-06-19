import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

const loc = v.object({ fr: v.string(), ar: v.string() });

export const list = query({
  args: { kind: v.optional(v.string()) },
  handler: async (ctx, { kind }) => {
    const rows = await ctx.db.query('machines').collect();
    // Newest first so a freshly-listed machine shows at the top.
    rows.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return kind && kind !== 'all' ? rows.filter((m) => m.kind.fr === kind) : rows;
  },
});

// List your own machine for rent. Map position is the wilaya centroid
// (x/y = 50,50 => exact centroid via itemCoord), since GPS is disabled.
export const create = mutation({
  args: {
    title: v.string(),
    kind: loc,
    price: v.number(),
    wilaya: loc,
    phone: v.optional(v.string()),
  },
  handler: async (ctx, { title, kind, price, wilaya, phone }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    if (!title.trim()) throw new Error('Title required');
    if (price <= 0) throw new Error('Price must be positive');
    const user = await ctx.db.get(userId);
    return await ctx.db.insert('machines', {
      fr: title,
      ar: title,
      kind,
      price,
      x: 50,
      y: 50,
      wilaya,
      dist: 0,
      owner: user?.name ?? 'Propriétaire',
      rating: 0,
      reviews: 0,
      avail: true,
      ownerId: userId,
      phone: phone?.trim() || user?.phone,
      createdAt: Date.now(),
    });
  },
});
