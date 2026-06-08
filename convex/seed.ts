import { mutation } from './_generated/server';
import { SALES, MACHINES, COLDROOMS } from './seedData';

export const run = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query('sales').first();
    if (existing) return { seeded: false };
    const now = Date.now();
    for (const s of SALES) await ctx.db.insert('sales', { ...s, createdAt: now });
    for (const m of MACHINES) await ctx.db.insert('machines', m);
    for (const c of COLDROOMS) await ctx.db.insert('coldrooms', c);
    return { seeded: true };
  },
});
