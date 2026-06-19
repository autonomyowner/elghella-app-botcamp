import { defineSchema, defineTable } from 'convex/server';
import { authTables } from '@convex-dev/auth/server';
import { v } from 'convex/values';

const loc = v.object({ fr: v.string(), ar: v.string() });

export default defineSchema({
  ...authTables,
  // Override users to add profile fields (keep all auth default fields).
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    wilayaFr: v.optional(v.string()),
    wilayaAr: v.optional(v.string()),
    verified: v.optional(v.boolean()),
  }).index('email', ['email']),

  sales: defineTable({
    cat: v.string(),
    fr: v.string(),
    ar: v.string(),
    price: v.number(),
    cond: loc,
    wilaya: loc,
    tone: v.string(),
    seller: v.string(),
    rating: v.number(),
    ownerId: v.optional(v.id('users')), // undefined for seeded rows
    photoIds: v.optional(v.array(v.id('_storage'))),
    phone: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index('by_cat', ['cat'])
    .index('by_owner', ['ownerId']),

  machines: defineTable({
    fr: v.string(),
    ar: v.string(),
    kind: loc,
    price: v.number(),
    priceUnit: v.optional(loc), // billing unit; defaults to per-day when absent
    x: v.number(),
    y: v.number(),
    wilaya: loc,
    dist: v.number(),
    owner: v.string(),
    rating: v.number(),
    reviews: v.number(),
    avail: v.boolean(),
    ownerId: v.optional(v.id('users')), // undefined for seeded rows
    phone: v.optional(v.string()),
    createdAt: v.optional(v.number()),
  })
    .index('by_kind', ['kind.fr'])
    .index('by_owner', ['ownerId']),

  coldrooms: defineTable({
    fr: v.string(),
    ar: v.string(),
    x: v.number(),
    y: v.number(),
    m3: v.number(),
    temp: v.string(),
    price: v.number(),
    unit: loc,
    wilaya: loc,
    dist: v.number(),
    owner: v.string(),
    rating: v.number(),
    reviews: v.number(),
    avail: v.boolean(),
    ownerId: v.optional(v.id('users')), // undefined for seeded rows
    phone: v.optional(v.string()),
    createdAt: v.optional(v.number()),
  }).index('by_owner', ['ownerId']),

  bookings: defineTable({
    itemId: v.string(),
    itemType: v.union(v.literal('machine'), v.literal('coldroom')),
    itemTitle: loc,
    userId: v.id('users'),
    startDate: v.string(),
    endDate: v.string(),
    capacity: v.number(),
    status: v.literal('requested'),
    createdAt: v.number(),
  }).index('by_user', ['userId']),

  // 1:1 chat between two users. pairKey = sorted user ids joined, so a pair has
  // exactly one conversation. lastAt drives recency sort in the inbox.
  conversations: defineTable({
    user1: v.id('users'),
    user2: v.id('users'),
    pairKey: v.string(),
    lastText: v.optional(v.string()),
    lastSenderId: v.optional(v.id('users')),
    lastAt: v.number(),
    createdAt: v.number(),
  })
    .index('by_pair', ['pairKey'])
    .index('by_user1', ['user1', 'lastAt'])
    .index('by_user2', ['user2', 'lastAt']),

  messages: defineTable({
    conversationId: v.id('conversations'),
    senderId: v.id('users'),
    text: v.string(),
    createdAt: v.number(),
  }).index('by_conversation', ['conversationId', 'createdAt']),

  // UGC moderation: reports of objectionable listings or users (Play policy).
  reports: defineTable({
    reporterId: v.id('users'),
    targetType: v.union(v.literal('sale'), v.literal('user')),
    targetId: v.string(),
    reason: v.string(),
    createdAt: v.number(),
  }).index('by_reporter', ['reporterId']),

  // UGC moderation: a user hiding another user's listings (Play policy).
  blocks: defineTable({
    userId: v.id('users'),
    blockedUserId: v.id('users'),
    createdAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_user_and_blocked', ['userId', 'blockedUserId']),
});
