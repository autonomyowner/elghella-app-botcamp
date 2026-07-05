import { mutation } from './_generated/server';

export const all = mutation({
  args: {},
  handler: async (ctx) => {
    const machines = await ctx.db.query('machines').collect();
    for (const doc of machines) await ctx.db.delete(doc._id);
  },
});
