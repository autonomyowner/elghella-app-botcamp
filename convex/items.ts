import { query } from './_generated/server';
import { v } from 'convex/values';
import { Id } from './_generated/dataModel';

export const get = query({
  args: {
    table: v.union(v.literal('sales'), v.literal('machines'), v.literal('coldrooms')),
    id: v.string(),
  },
  handler: async (ctx, { table, id }) => {
    const doc = await ctx.db.get(id as Id<typeof table>);
    if (!doc) return null;
    const photoIds = (doc as { photoIds?: Id<'_storage'>[] }).photoIds ?? [];
    const photoUrls = (
      await Promise.all(photoIds.map((p) => ctx.storage.getUrl(p)))
    ).filter((u): u is string => u !== null);
    return { ...doc, photoUrls };
  },
});
