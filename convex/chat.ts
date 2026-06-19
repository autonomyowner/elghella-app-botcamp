import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';
import type { Id } from './_generated/dataModel';

// Deterministic key so a pair of users maps to exactly one conversation,
// regardless of who opens it first.
const pairKeyOf = (a: Id<'users'>, b: Id<'users'>) =>
  a < b ? `${a}_${b}` : `${b}_${a}`;

// The signed-in user's inbox: one row per conversation, newest activity first,
// annotated with the other participant's name and the last message preview.
export const listConversations = query({
  args: {},
  handler: async (ctx) => {
    const me = await getAuthUserId(ctx);
    if (!me) return [];
    const as1 = await ctx.db
      .query('conversations')
      .withIndex('by_user1', (q) => q.eq('user1', me))
      .collect();
    const as2 = await ctx.db
      .query('conversations')
      .withIndex('by_user2', (q) => q.eq('user2', me))
      .collect();
    const all = [...as1, ...as2].sort((a, b) => b.lastAt - a.lastAt);
    return Promise.all(
      all.map(async (c) => {
        const otherId = c.user1 === me ? c.user2 : c.user1;
        const other = await ctx.db.get(otherId);
        return {
          _id: c._id,
          otherId,
          otherName: other?.name ?? 'Utilisateur',
          lastText: c.lastText ?? '',
          lastAt: c.lastAt,
          lastFromMe: c.lastSenderId === me,
        };
      }),
    );
  },
});

// Open (or create) the conversation between me and another user. Returns its id
// so the UI can navigate straight into the thread.
export const openConversation = mutation({
  args: { otherId: v.id('users') },
  handler: async (ctx, { otherId }) => {
    const me = await getAuthUserId(ctx);
    if (!me) throw new Error('Not authenticated');
    if (me === otherId) throw new Error('Cannot message yourself');
    const key = pairKeyOf(me, otherId);
    const existing = await ctx.db
      .query('conversations')
      .withIndex('by_pair', (q) => q.eq('pairKey', key))
      .unique();
    if (existing) return existing._id;
    return await ctx.db.insert('conversations', {
      user1: me,
      user2: otherId,
      pairKey: key,
      lastAt: Date.now(),
      createdAt: Date.now(),
    });
  },
});

// Messages in a thread, oldest first. Only a participant may read them.
export const listMessages = query({
  args: { conversationId: v.id('conversations') },
  handler: async (ctx, { conversationId }) => {
    const me = await getAuthUserId(ctx);
    if (!me) return [];
    const convo = await ctx.db.get(conversationId);
    if (!convo || (convo.user1 !== me && convo.user2 !== me)) return [];
    const rows = await ctx.db
      .query('messages')
      .withIndex('by_conversation', (q) => q.eq('conversationId', conversationId))
      .collect();
    return rows.map((m) => ({
      _id: m._id,
      text: m.text,
      createdAt: m.createdAt,
      fromMe: m.senderId === me,
    }));
  },
});

export const sendMessage = mutation({
  args: { conversationId: v.id('conversations'), text: v.string() },
  handler: async (ctx, { conversationId, text }) => {
    const me = await getAuthUserId(ctx);
    if (!me) throw new Error('Not authenticated');
    const body = text.trim();
    if (!body) throw new Error('Empty message');
    const convo = await ctx.db.get(conversationId);
    if (!convo || (convo.user1 !== me && convo.user2 !== me)) {
      throw new Error('Not a participant');
    }
    const now = Date.now();
    await ctx.db.insert('messages', {
      conversationId,
      senderId: me,
      text: body,
      createdAt: now,
    });
    await ctx.db.patch(conversationId, {
      lastText: body,
      lastSenderId: me,
      lastAt: now,
    });
  },
});
