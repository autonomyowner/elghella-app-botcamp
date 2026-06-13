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

    // Hide listings from sellers the signed-in user has blocked (UGC policy).
    const userId = await getAuthUserId(ctx);
    let visible = rows;
    if (userId) {
      const blocks = await ctx.db
        .query('blocks')
        .withIndex('by_user', (q) => q.eq('userId', userId))
        .collect();
      if (blocks.length) {
        const blocked = new Set(blocks.map((b) => b.blockedUserId));
        visible = rows.filter((r) => !r.ownerId || !blocked.has(r.ownerId));
      }
    }

    const sorted = visible.sort((a, b) => b.createdAt - a.createdAt);
    return Promise.all(
      sorted.map(async (row) => ({
        ...row,
        photoUrl: row.photoIds?.[0] ? await ctx.storage.getUrl(row.photoIds[0]) : null,
      })),
    );
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    return await ctx.storage.generateUploadUrl();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    price: v.number(),
    cat: v.string(),
    cond: loc,
    wilaya: loc,
    phone: v.optional(v.string()),
    photoIds: v.optional(v.array(v.id('_storage'))),
  },
  handler: async (ctx, { title, price, cat, cond, wilaya, phone, photoIds }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    if (!title.trim()) throw new Error('Title required');
    if (price <= 0) throw new Error('Price must be positive');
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
      phone: phone?.trim() || user?.phone,
      photoIds,
      createdAt: Date.now(),
    });
  },
});
