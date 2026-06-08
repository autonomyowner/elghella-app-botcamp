import { query } from './_generated/server';
import { v } from 'convex/values';
import { Id } from './_generated/dataModel';

export const get = query({
  args: {
    table: v.union(v.literal('sales'), v.literal('machines'), v.literal('coldrooms')),
    id: v.string(),
  },
  handler: async (ctx, { table, id }) => ctx.db.get(id as Id<typeof table>),
});
