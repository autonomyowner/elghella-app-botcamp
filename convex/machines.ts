import { query } from './_generated/server';
import { v } from 'convex/values';

export const list = query({
  args: { kind: v.optional(v.string()) },
  handler: async (ctx, { kind }) => {
    const rows = await ctx.db.query('machines').collect();
    return kind && kind !== 'all' ? rows.filter((m) => m.kind.fr === kind) : rows;
  },
});
