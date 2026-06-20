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

/* Idempotent: insert any seed machines that aren't already in the DB (matched
   by FR title + wilaya). Safe to run on an already-seeded deployment to add
   newly-introduced listings without wiping user data. */
export const syncMachines = mutation({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query('machines').collect();
    const has = (fr: string, wilaya: string) =>
      rows.some((r) => r.fr === fr && r.wilaya.fr === wilaya);
    let added = 0;
    for (const m of MACHINES) {
      if (!has(m.fr, m.wilaya.fr)) {
        await ctx.db.insert('machines', m);
        added++;
      }
    }
    return { added };
  },
});
