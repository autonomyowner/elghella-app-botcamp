import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

const loc = v.object({ fr: v.string(), ar: v.string() });

export const list = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query('coldrooms').collect();
    rows.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return rows;
  },
});

// List your own cold-room for rent. Map position is the wilaya centroid
// (x/y = 50,50 => exact centroid via itemCoord), since GPS is disabled.
export const create = mutation({
  args: {
    title: v.string(),
    m3: v.number(),
    temp: v.string(),
    price: v.number(),
    wilaya: loc,
    phone: v.optional(v.string()),
  },
  handler: async (ctx, { title, m3, temp, price, wilaya, phone }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    if (!title.trim()) throw new Error('Title required');
    if (price <= 0) throw new Error('Price must be positive');
    const user = await ctx.db.get(userId);
    return await ctx.db.insert('coldrooms', {
      fr: title,
      ar: title,
      x: 50,
      y: 50,
      m3,
      temp,
      price,
      unit: { fr: 'm³ · jour', ar: 'م³ · يوم' },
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
