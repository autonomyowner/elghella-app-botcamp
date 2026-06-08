# Elghella Convex MVP Backend — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the static `mock.ts` data layer with a real Convex backend — email/password auth, persistent user-posted sales listings, persistent rental bookings, all seeded from `mock.ts` — and ship it as an Android APK.

**Architecture:** Convex reactive DB + serverless functions. `@convex-dev/auth` Password provider gates the app; tokens persist in `expo-secure-store`. Screens swap `mock.ts` imports for `useQuery`/`useMutation`. Sales are user-creatable; machines & cold-rooms are seeded-only. Visual design, i18n/RTL, navigation, and the Mapbox/SVG map swap are untouched.

**Tech Stack:** Expo SDK 56, React Native 0.85, React 19.2, TypeScript; Convex, `@convex-dev/auth`, `expo-secure-store`; Vitest + `convex-test` for backend tests.

**Reference docs (read before coding):** Expo v56 — https://docs.expo.dev/versions/v56.0.0/ · Convex Auth — https://labs.convex.dev/auth · Convex schema/functions — https://docs.convex.dev

**Conventions:**
- Every task ends green: `npx tsc --noEmit` exits 0, and any new tests pass.
- Commit after each task. Commit message style matches repo (imperative subject, Co-Authored-By trailer).
- Bilingual wilaya values come from a single source of truth (`WILAYA_COORDS` keys in `src/data/mock.ts` + an FR/AR name map) so seed and Sell form agree.

---

## Phase 0 — Dependencies & Convex project

### Task 0.1: Install backend dependencies

**Files:**
- Modify: `package.json` (via installer)

- [ ] **Step 1: Install Convex + auth + secure store with SDK-compatible versions**

Run:
```bash
npx expo install convex @convex-dev/auth expo-secure-store
```
Expected: `package.json` gains `convex`, `@convex-dev/auth`, `expo-secure-store`. (`@convex-dev/auth` pulls `@auth/core` as a peer — if a peer warning appears, run `npm install @auth/core@0.37.0`.)

- [ ] **Step 2: Install dev/test deps**

Run:
```bash
npm install -D vitest@^2 convex-test @edge-runtime/vm
```
Expected: devDependencies updated.

- [ ] **Step 3: Verify typecheck still green**

Run: `npx tsc --noEmit`
Expected: exit 0 (no app code changed yet).

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "Add Convex, Convex Auth, secure-store and test deps"
```

### Task 0.2: Initialize the Convex project

**Files:**
- Create: `convex/` (generated), `.env.local` (gains `EXPO_PUBLIC_CONVEX_URL`)

- [ ] **Step 1: Create the deployment** (account already authenticated)

Run:
```bash
npx convex dev --once --configure=new
```
This creates a new Convex project + dev deployment and writes `CONVEX_DEPLOYMENT` + `CONVEX_URL` to `.env.local`. If the env var is named `CONVEX_URL`, add an alias line `EXPO_PUBLIC_CONVEX_URL=<same https url>` to `.env.local` (Expo only exposes `EXPO_PUBLIC_*` to the client).

- [ ] **Step 2: Confirm env var**

Run: `grep EXPO_PUBLIC_CONVEX_URL .env.local`
Expected: one line `EXPO_PUBLIC_CONVEX_URL=https://<name>.convex.cloud`

- [ ] **Step 3: Commit** (do NOT commit `.env.local` — confirm it is git-ignored)

```bash
git status --short        # .env.local must NOT appear
git add convex/ 2>/dev/null || true
git commit -m "Initialize Convex project" --allow-empty
```

---

## Phase 1 — Schema & shared wilaya helper

### Task 1.1: Wilaya FR/AR name map (single source of truth)

**Files:**
- Create: `src/data/wilayas.ts`

- [ ] **Step 1: Create the map** — pull every wilaya already used in `mock.ts` (both `SALES[].wilaya` and `WILAYA_COORDS` keys) into one FR→{fr,ar,coord} table.

```ts
// src/data/wilayas.ts
import { WILAYA_COORDS } from './mock';

export interface Wilaya { fr: string; ar: string; coord: [number, number]; }

// FR (matches WILAYA_COORDS keys) -> Arabic name. Extend as needed.
const AR: Record<string, string> = {
  Mostaganem: 'مستغانم', Biskra: 'بسكرة', Tipaza: 'تيبازة', Sétif: 'سطيف',
  Relizane: 'غليزان', Adrar: 'أدرار', Blida: 'البليدة', Mascara: 'معسكر',
  Tiaret: 'تيارت', 'Aïn Defla': 'عين الدفلى', Médéa: 'المدية', Bouira: 'البويرة',
  Boumerdès: 'بومرداس', Alger: 'الجزائر', 'Tizi Ouzou': 'تيزي وزو',
};

export const WILAYAS: Wilaya[] = Object.keys(WILAYA_COORDS).map((fr) => ({
  fr,
  ar: AR[fr] ?? fr,
  coord: WILAYA_COORDS[fr],
}));

export const wilayaByFr = (fr: string): Wilaya | undefined =>
  WILAYAS.find((w) => w.fr === fr);
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0. (If a wilaya in `WILAYA_COORDS` is missing from `AR`, it falls back to the FR name — acceptable; fill in real Arabic later.)

- [ ] **Step 3: Commit**

```bash
git add src/data/wilayas.ts
git commit -m "Add wilaya FR/AR/coord lookup table"
```

### Task 1.2: Convex schema

**Files:**
- Create: `convex/schema.ts`

- [ ] **Step 1: Define schema** — extend `authTables`, add domain tables.

```ts
// convex/schema.ts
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
    ownerId: v.optional(v.id('users')), // null/undefined for seeded
    createdAt: v.number(),
  })
    .index('by_cat', ['cat'])
    .index('by_owner', ['ownerId']),

  machines: defineTable({
    fr: v.string(), ar: v.string(), kind: loc, price: v.number(),
    x: v.number(), y: v.number(), wilaya: loc, dist: v.number(),
    owner: v.string(), rating: v.number(), reviews: v.number(), avail: v.boolean(),
  }).index('by_kind', ['kind.fr']),

  coldrooms: defineTable({
    fr: v.string(), ar: v.string(), x: v.number(), y: v.number(), m3: v.number(),
    temp: v.string(), price: v.number(), unit: loc, wilaya: loc, dist: v.number(),
    owner: v.string(), rating: v.number(), reviews: v.number(), avail: v.boolean(),
  }),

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
});
```

- [ ] **Step 2: Push schema to dev deployment**

Run: `npx convex dev --once`
Expected: "Convex functions ready" with no schema errors. Generates `convex/_generated/`.

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add convex/schema.ts convex/_generated
git commit -m "Add Convex schema: users, sales, machines, coldrooms, bookings"
```

---

## Phase 2 — Auth backend

### Task 2.1: Configure Convex Auth (Password provider)

**Files:**
- Create: `convex/auth.ts`, `convex/auth.config.ts`, `convex/http.ts`

- [ ] **Step 1: Run the Convex Auth initializer** (sets JWT keys + env on the deployment)

Run:
```bash
npx @convex-dev/auth --skip-git-check
```
This generates `convex/auth.config.ts` and `convex/http.ts` and sets `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL` on the deployment. If it also generates a starter `convex/auth.ts`, overwrite it in Step 2.

- [ ] **Step 2: Write `convex/auth.ts` with the Password provider + profile fields**

```ts
// convex/auth.ts
import { convexAuth } from '@convex-dev/auth/server';
import { Password } from '@convex-dev/auth/providers/Password';
import { DataModel } from './_generated/dataModel';

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password<DataModel>({
      profile(params) {
        return {
          email: params.email as string,
          name: (params.name as string) ?? '',
          wilayaFr: (params.wilayaFr as string) ?? undefined,
          wilayaAr: (params.wilayaAr as string) ?? undefined,
          verified: false,
        };
      },
    }),
  ],
});
```

- [ ] **Step 3: Push + typecheck**

Run: `npx convex dev --once && npx tsc --noEmit`
Expected: both succeed.

- [ ] **Step 4: Commit**

```bash
git add convex/auth.ts convex/auth.config.ts convex/http.ts convex/_generated
git commit -m "Configure Convex Auth with email/password provider"
```

---

## Phase 3 — Backend functions (TDD)

### Task 3.1: Test harness for Convex functions

**Files:**
- Create: `vitest.config.ts`, `convex/seedData.ts`

- [ ] **Step 1: Vitest config (edge-runtime for convex-test)**

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { environment: 'edge-runtime', server: { deps: { inline: ['convex-test'] } } },
});
```

- [ ] **Step 2: Extract seed data into a backend-importable module** — Convex functions cannot import from `src/` reliably across the function bundle, so copy the three arrays into `convex/seedData.ts`. Keep field names identical to the schema (drop the `id`/`cat` id-only helpers not needed server-side; `sales` keep `cat`).

```ts
// convex/seedData.ts  (ported verbatim from src/data/mock.ts arrays)
export const SALES = [/* ...the 8 SALES objects, minus `id`, plus seller/rating already present... */];
export const MACHINES = [/* ...the 6 MACHINES objects, minus `id`... */];
export const COLDROOMS = [/* ...the 5 COLDROOMS objects, minus `id`... */];
```
(Engineer: copy the literal arrays from `src/data/mock.ts`. Remove the `id` field from each object — Convex assigns `_id`. Every other field maps 1:1 to the schema.)

- [ ] **Step 3: Add test script to package.json**

In `package.json` `scripts`, add: `"test": "vitest run"`.

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 5: Commit**

```bash
git add vitest.config.ts convex/seedData.ts package.json
git commit -m "Add Vitest + convex-test harness and seed data module"
```

### Task 3.2: Seed mutation (idempotent)

**Files:**
- Create: `convex/seed.ts`, `convex/seed.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// convex/seed.test.ts
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

test('seed inserts all rows once and is idempotent', async () => {
  const t = convexTest(schema);
  await t.mutation(api.seed.run, {});
  const sales1 = await t.query(api.sales.list, {});
  expect(sales1.length).toBe(8);
  await t.mutation(api.seed.run, {}); // second run must not duplicate
  const sales2 = await t.query(api.sales.list, {});
  expect(sales2.length).toBe(8);
});
```

- [ ] **Step 2: Run test, expect failure**

Run: `npx vitest run convex/seed.test.ts`
Expected: FAIL — `api.seed.run` / `api.sales.list` do not exist yet.

- [ ] **Step 3: Implement seed**

```ts
// convex/seed.ts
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
```

- [ ] **Step 4: Implement the `sales.list` query needed by the test** (full version in Task 3.3; minimal here)

Create `convex/sales.ts` per Task 3.3 Step 3 now so the test can run.

- [ ] **Step 5: Run test, expect pass**

Run: `npx vitest run convex/seed.test.ts`
Expected: PASS (both assertions).

- [ ] **Step 6: Commit**

```bash
git add convex/seed.ts convex/seed.test.ts convex/sales.ts
git commit -m "Add idempotent seed mutation with test"
```

### Task 3.3: Sales queries + create mutation (TDD)

**Files:**
- Create/Modify: `convex/sales.ts`, `convex/sales.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
// convex/sales.test.ts
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

test('list filters by category', async () => {
  const t = convexTest(schema);
  await t.mutation(api.seed.run, {});
  const irrig = await t.query(api.sales.list, { cat: 'irrig' });
  expect(irrig.every((s) => s.cat === 'irrig')).toBe(true);
  expect(irrig.length).toBeGreaterThan(0);
});

test('create requires auth', async () => {
  const t = convexTest(schema);
  await expect(
    t.mutation(api.sales.create, {
      title: 'X', price: 1000, cat: 'tools',
      cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
    }),
  ).rejects.toThrow();
});

test('create sets owner and mirrors title to fr/ar', async () => {
  const t = convexTest(schema);
  const asUser = t.withIdentity({ name: 'Test', subject: 'user1' });
  // create a user row the mutation can read
  const uid = await asUser.run(async (ctx) =>
    ctx.db.insert('users', { name: 'Test', verified: false }));
  const asUid = t.withIdentity({ subject: uid });
  const id = await asUid.mutation(api.sales.create, {
    title: 'Pompe X', price: 5000, cat: 'pump',
    cond: { fr: 'Neuf', ar: 'جديد' }, wilaya: { fr: 'Blida', ar: 'البليدة' },
  });
  const row = await asUid.run(async (ctx) => ctx.db.get(id));
  expect(row?.fr).toBe('Pompe X');
  expect(row?.ar).toBe('Pompe X');
  expect(row?.ownerId).toBe(uid);
});
```

- [ ] **Step 2: Run tests, expect failure**

Run: `npx vitest run convex/sales.test.ts`
Expected: FAIL — `create` not defined.

- [ ] **Step 3: Implement `convex/sales.ts`**

```ts
// convex/sales.ts
import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

const loc = v.object({ fr: v.string(), ar: v.string() });

export const list = query({
  args: { cat: v.optional(v.string()) },
  handler: async (ctx, { cat }) => {
    const rows = cat
      ? await ctx.db.query('sales').withIndex('by_cat', (q) => q.eq('cat', cat)).collect()
      : await ctx.db.query('sales').collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const create = mutation({
  args: {
    title: v.string(), price: v.number(), cat: v.string(),
    cond: loc, wilaya: loc,
  },
  handler: async (ctx, { title, price, cat, cond, wilaya }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    const user = await ctx.db.get(userId);
    return await ctx.db.insert('sales', {
      cat, fr: title, ar: title, price, cond, wilaya,
      tone: '#1f7a52', seller: user?.name ?? 'Vendeur', rating: 0,
      ownerId: userId, createdAt: Date.now(),
    });
  },
});
```

- [ ] **Step 4: Run tests, expect pass**

Run: `npx vitest run convex/sales.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add convex/sales.ts convex/sales.test.ts
git commit -m "Add sales.list (category filter) and sales.create with tests"
```

### Task 3.4: Rentals queries + item.get

**Files:**
- Create: `convex/machines.ts`, `convex/coldrooms.ts`, `convex/items.ts`

- [ ] **Step 1: Implement machines/coldrooms list + items.get** (no new test infra — covered by manual + tsc; logic is trivial reads)

```ts
// convex/machines.ts
import { query } from './_generated/server';
import { v } from 'convex/values';
export const list = query({
  args: { kind: v.optional(v.string()) },
  handler: async (ctx, { kind }) => {
    const rows = await ctx.db.query('machines').collect();
    return kind && kind !== 'all' ? rows.filter((m) => m.kind.fr === kind) : rows;
  },
});
```

```ts
// convex/coldrooms.ts
import { query } from './_generated/server';
export const list = query({ args: {}, handler: (ctx) => ctx.db.query('coldrooms').collect() });
```

```ts
// convex/items.ts
import { query } from './_generated/server';
import { v } from 'convex/values';
export const get = query({
  args: { table: v.union(v.literal('sales'), v.literal('machines'), v.literal('coldrooms')), id: v.string() },
  handler: async (ctx, { id }) => ctx.db.get(id as any),
});
```

- [ ] **Step 2: Push + typecheck**

Run: `npx convex dev --once && npx tsc --noEmit`
Expected: both succeed.

- [ ] **Step 3: Commit**

```bash
git add convex/machines.ts convex/coldrooms.ts convex/items.ts
git commit -m "Add machines.list, coldrooms.list, items.get queries"
```

### Task 3.5: Bookings + me (profile/listings/bookings) (TDD on bookings auth)

**Files:**
- Create: `convex/bookings.ts`, `convex/me.ts`, `convex/bookings.test.ts`

- [ ] **Step 1: Write failing test**

```ts
// convex/bookings.test.ts
import { convexTest } from 'convex-test';
import { expect, test } from 'vitest';
import { api } from './_generated/api';
import schema from './schema';

test('booking create requires auth and shows in myBookings', async () => {
  const t = convexTest(schema);
  await expect(t.mutation(api.bookings.create, {
    itemId: 'x', itemType: 'machine', itemTitle: { fr: 'T', ar: 'ت' },
    startDate: '2026-06-10', endDate: '2026-06-12', capacity: 1,
  })).rejects.toThrow();

  const uid = await t.run(async (ctx) => ctx.db.insert('users', { name: 'U', verified: false }));
  const asUid = t.withIdentity({ subject: uid });
  await asUid.mutation(api.bookings.create, {
    itemId: 'x', itemType: 'machine', itemTitle: { fr: 'T', ar: 'ت' },
    startDate: '2026-06-10', endDate: '2026-06-12', capacity: 1,
  });
  const mine = await asUid.query(api.me.myBookings, {});
  expect(mine.length).toBe(1);
});
```

- [ ] **Step 2: Run test, expect failure**

Run: `npx vitest run convex/bookings.test.ts`
Expected: FAIL — functions not defined.

- [ ] **Step 3: Implement bookings + me**

```ts
// convex/bookings.ts
import { mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

const loc = v.object({ fr: v.string(), ar: v.string() });

export const create = mutation({
  args: {
    itemId: v.string(),
    itemType: v.union(v.literal('machine'), v.literal('coldroom')),
    itemTitle: loc, startDate: v.string(), endDate: v.string(), capacity: v.number(),
  },
  handler: async (ctx, a) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Not authenticated');
    return await ctx.db.insert('bookings', {
      ...a, userId, status: 'requested', createdAt: Date.now(),
    });
  },
});
```

```ts
// convex/me.ts
import { query } from './_generated/server';
import { getAuthUserId } from '@convex-dev/auth/server';

export const profile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    return await ctx.db.get(userId);
  },
});

export const myListings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db.query('sales').withIndex('by_owner', (q) => q.eq('ownerId', userId)).collect();
  },
});

export const myBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db.query('bookings').withIndex('by_user', (q) => q.eq('userId', userId)).collect();
  },
});
```

- [ ] **Step 4: Run test, expect pass**

Run: `npx vitest run convex/bookings.test.ts`
Expected: PASS.

- [ ] **Step 5: Full test suite + typecheck**

Run: `npx vitest run && npx tsc --noEmit`
Expected: all tests pass, tsc exit 0.

- [ ] **Step 6: Commit**

```bash
git add convex/bookings.ts convex/me.ts convex/bookings.test.ts
git commit -m "Add bookings.create and me.profile/myListings/myBookings with tests"
```

---

## Phase 4 — Client provider, auth gate, AuthScreen

### Task 4.1: Convex client + auth provider in App.tsx

**Files:**
- Create: `src/convex.ts`
- Modify: `App.tsx`

- [ ] **Step 1: Create the client + secure-store wrapper**

```ts
// src/convex.ts
import { ConvexReactClient } from 'convex/react';
import * as SecureStore from 'expo-secure-store';

export const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

export const secureStorage = {
  getItem: SecureStore.getItemAsync,
  setItem: (k: string, v: string) => SecureStore.setItemAsync(k, v),
  removeItem: SecureStore.deleteItemAsync,
};
```

- [ ] **Step 2: Wrap the tree** — read current `App.tsx`, then wrap the existing root (inside `GestureHandlerRootView`, outside `LangProvider`) with `ConvexAuthProvider`.

```tsx
// App.tsx — add imports
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { convex, secureStorage } from './src/convex';
// ...wrap: <ConvexAuthProvider client={convex} storage={secureStorage}> {existing tree} </ConvexAuthProvider>
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/convex.ts App.tsx
git commit -m "Wrap app in ConvexAuthProvider with secure-store storage"
```

### Task 4.2: Auth gate + AuthScreen

**Files:**
- Create: `src/screens/AuthScreen.tsx`
- Modify: `src/navigation/RootNavigator.tsx` (or `App.tsx`, wherever the navigator mounts)

- [ ] **Step 1: Build AuthScreen** — sign-in/sign-up toggle using existing components (`DirectionView`, `Glass`, `Txt`, `GradientButton`, `Icon`) + a wilaya picker on sign-up. Uses `useAuthActions().signIn('password', {...})`.

```tsx
// src/screens/AuthScreen.tsx
import React, { useState } from 'react';
import { View, TextInput, ScrollView, StyleSheet, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthActions } from '@convex-dev/auth/react';
import { DirectionView } from '../components/DirectionView';
import { Txt } from '../components/Txt';
import { GradientButton } from '../components/GradientButton';
import { Tappable } from '../components/Tappable';
import { WilayaPicker } from '../components/WilayaPicker';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import { wilayaByFr } from '../data/wilayas';

export function AuthScreen() {
  const { signIn } = useAuthActions();
  const { lang } = useL();
  const insets = useSafeAreaInsets();
  const [flow, setFlow] = useState<'signIn' | 'signUp'>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [wilayaFr, setWilayaFr] = useState<string>('Blida');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      const w = wilayaByFr(wilayaFr);
      await signIn('password', flow === 'signUp'
        ? { email, password, flow, name, wilayaFr: w?.fr, wilayaAr: w?.ar }
        : { email, password, flow });
    } catch (e) {
      Alert.alert(lang === 'ar' ? 'خطأ' : 'Erreur',
        flow === 'signIn'
          ? (lang === 'ar' ? 'تعذّر تسجيل الدخول' : 'Connexion impossible')
          : (lang === 'ar' ? 'تعذّر إنشاء الحساب' : 'Inscription impossible'));
    } finally { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <DirectionView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 40, paddingHorizontal: 22, paddingBottom: 40 }}>
          <Txt role="display" weight={800} size={30} color="#fff" style={{ marginBottom: 6 }}>Elghella</Txt>
          <Txt size={14} color={colors.txDim} style={{ marginBottom: 24 }}>
            {flow === 'signIn'
              ? (lang === 'ar' ? 'مرحبا بعودتك' : 'Bon retour')
              : (lang === 'ar' ? 'أنشئ حسابك' : 'Créez votre compte')}
          </Txt>

          {flow === 'signUp' && (
            <TextInput style={styles.input} placeholder={lang === 'ar' ? 'الاسم' : 'Nom'}
              placeholderTextColor={colors.txMut} value={name} onChangeText={setName} />
          )}
          <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address"
            placeholderTextColor={colors.txMut} value={email} onChangeText={setEmail} />
          <TextInput style={styles.input} placeholder={lang === 'ar' ? 'كلمة السر' : 'Mot de passe'} secureTextEntry
            placeholderTextColor={colors.txMut} value={password} onChangeText={setPassword} />
          {flow === 'signUp' && (
            <WilayaPicker value={wilayaFr} onChange={setWilayaFr} />
          )}

          <GradientButton onPress={submit} disabled={busy} style={{ paddingVertical: 15, marginTop: 8 }}>
            <Txt role="display" weight={700} size={15} color={colors.onAcc}>
              {flow === 'signIn'
                ? (lang === 'ar' ? 'دخول' : 'Se connecter')
                : (lang === 'ar' ? 'إنشاء حساب' : "S'inscrire")}
            </Txt>
          </GradientButton>

          <Tappable onPress={() => setFlow(flow === 'signIn' ? 'signUp' : 'signIn')} style={{ marginTop: 18, alignItems: 'center' }}>
            <Txt size={13.5} color={colors.lime}>
              {flow === 'signIn'
                ? (lang === 'ar' ? 'ليس لديك حساب؟ سجّل' : "Pas de compte ? S'inscrire")
                : (lang === 'ar' ? 'لديك حساب؟ ادخل' : 'Déjà un compte ? Se connecter')}
            </Txt>
          </Tappable>
        </ScrollView>
      </DirectionView>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { paddingHorizontal: 15, paddingVertical: 14, borderRadius: 14, backgroundColor: colors.glass,
    borderWidth: 1, borderColor: colors.line, color: '#fff', fontSize: 15, marginBottom: 12 },
});
```

- [ ] **Step 2: Gate the navigator** — render `AuthScreen` when unauthenticated, the tabs when authenticated, a splash while loading. Use `<Authenticated>`, `<Unauthenticated>`, `<AuthLoading>` from `convex/react`.

```tsx
// in the file that renders RootNavigator (App.tsx or RootNavigator.tsx)
import { Authenticated, Unauthenticated, AuthLoading } from 'convex/react';
import { AuthScreen } from '../screens/AuthScreen';
// <AuthLoading>{splash}</AuthLoading>
// <Unauthenticated><AuthScreen /></Unauthenticated>
// <Authenticated>{<RootNavigator/> tabs}</Authenticated>
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0 (WilayaPicker created next task — if tsc fails only on its import, do Task 4.3 first then re-run).

- [ ] **Step 4: Commit**

```bash
git add src/screens/AuthScreen.tsx src/navigation/RootNavigator.tsx App.tsx
git commit -m "Add AuthScreen and auth gate"
```

### Task 4.3: Reusable WilayaPicker component

**Files:**
- Create: `src/components/WilayaPicker.tsx`

- [ ] **Step 1: Build a horizontal chip picker over `WILAYAS`** (matches the app's existing `Chips` aesthetic; reuse `Chips` from `ui.tsx` if its shape fits, else a thin wrapper).

```tsx
// src/components/WilayaPicker.tsx
import React from 'react';
import { ScrollView } from 'react-native';
import { Tappable } from './Tappable';
import { Txt } from './Txt';
import { useL } from '../i18n/LangProvider';
import { WILAYAS } from '../data/wilayas';
import { colors } from '../theme/theme';

export function WilayaPicker({ value, onChange }: { value: string; onChange: (fr: string) => void }) {
  const { lang } = useL();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
      {WILAYAS.map((w) => {
        const active = w.fr === value;
        return (
          <Tappable key={w.fr} onPress={() => onChange(w.fr)}
            style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, marginRight: 8,
              backgroundColor: active ? colors.lime : colors.glass, borderWidth: 1, borderColor: colors.line }}>
            <Txt size={13} weight={600} color={active ? colors.onAcc : '#fff'}>
              {lang === 'ar' ? w.ar : w.fr}
            </Txt>
          </Tappable>
        );
      })}
    </ScrollView>
  );
}
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 3: Commit**

```bash
git add src/components/WilayaPicker.tsx
git commit -m "Add reusable WilayaPicker chip component"
```

---

## Phase 5 — Wire read screens to Convex

> Pattern for every screen below: delete the `import { X } from '../data/mock'` data import (keep the `loc`, `fmtDZD`, type imports), add `const data = useQuery(api.<fn>, args)`, render a loading state when `data === undefined`, and map over `data` instead of the mock array. Convex rows use `_id` instead of `id`.

### Task 5.1: HomeScreen

**Files:**
- Modify: `src/screens/HomeScreen.tsx`

- [ ] **Step 1: Read the file** to see exactly which mock arrays it consumes (likely `SALES`, `MACHINES`, `COLDROOMS` for previews).

- [ ] **Step 2: Replace mock arrays with queries**

```tsx
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
// const sales = useQuery(api.sales.list, {}) ?? [];
// const machines = useQuery(api.machines.list, {}) ?? [];
// const coldrooms = useQuery(api.coldrooms.list, {}) ?? [];
// replace `.id` keys with `._id`
```

- [ ] **Step 3: Typecheck + manual smoke** (after the deployment is seeded — Phase 7; until then queries return `[]`).

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/screens/HomeScreen.tsx
git commit -m "Wire HomeScreen to Convex queries"
```

### Task 5.2: SalesScreen (category filter)

**Files:**
- Modify: `src/screens/SalesScreen.tsx`

- [ ] **Step 1: Read the file**, note the category-filter state variable name.

- [ ] **Step 2: Replace `SALES` with `useQuery(api.sales.list, { cat: activeCat === 'all' ? undefined : activeCat })`.** Keep `SALE_CATS` imported from mock (static UI categories). Replace `.id`→`._id`. Add a loading state (`data === undefined`).

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/screens/SalesScreen.tsx
git commit -m "Wire SalesScreen to Convex sales.list with category filter"
```

### Task 5.3: MapBrowseScreen (machines + coldrooms)

**Files:**
- Modify: `src/screens/MapBrowseScreen.tsx`

- [ ] **Step 1: Read the file** — it consumes `MACHINES`/`COLDROOMS` and a kind filter; markers use `x`/`y`.

- [ ] **Step 2: Replace with `useQuery(api.machines.list, { kind })` and `useQuery(api.coldrooms.list, {})`.** Keep `MACHINE_KINDS` from mock. Replace `.id`→`._id`. The map marker code (`x`/`y` or wilaya-coord) is unchanged — same fields exist on Convex rows.

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/screens/MapBrowseScreen.tsx
git commit -m "Wire MapBrowseScreen to Convex machines/coldrooms"
```

### Task 5.4: SaleDetailScreen

**Files:**
- Modify: `src/screens/SaleDetailScreen.tsx`, `src/navigation/types.ts` (if it passes the full item by value)

- [ ] **Step 1: Read the file + the nav param types** — determine whether detail screens receive the full item object or just an id. If full object (from a Convex list), no query needed — it already has the data. If only an id, use `useQuery(api.items.get, { table: 'sales', id })`.

- [ ] **Step 2: Adjust** — prefer passing the already-fetched row from the list screen (simplest, no extra query). Update the nav param type to the Convex row shape (`Doc<'sales'>`) and replace `.id`→`._id` where referenced.

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/screens/SaleDetailScreen.tsx src/navigation/types.ts
git commit -m "Wire SaleDetailScreen to Convex row shape"
```

---

## Phase 6 — Wire write screens + profile

### Task 6.1: SellScreen → real form + sales.create

**Files:**
- Modify: `src/screens/SellScreen.tsx`

- [ ] **Step 1: Replace placeholder `Txt` field rows with controlled `TextInput`s** for title and price; add a `WilayaPicker`. Keep category `Chips` and condition `Seg` (already stateful).

```tsx
import { TextInput } from 'react-native';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { WilayaPicker } from '../components/WilayaPicker';
import { wilayaByFr } from '../data/wilayas';
// state: title, priceText, wilayaFr; const createSale = useMutation(api.sales.create);
```

- [ ] **Step 2: Wire submit** — replace `onPress={() => nav.goBack()}` on the submit button:

```tsx
const onSubmit = async () => {
  const w = wilayaByFr(wilayaFr)!;
  const price = parseInt(priceText.replace(/\s/g, ''), 10) || 0;
  const condLoc = cond === 'new'
    ? { fr: 'Neuf', ar: 'جديد' } : { fr: 'Occasion', ar: 'مستعمل' };
  await createSale({ title, price, cat, cond: condLoc, wilaya: { fr: w.fr, ar: w.ar } });
  nav.goBack();
};
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/screens/SellScreen.tsx
git commit -m "Make SellScreen a real form that creates sales listings"
```

### Task 6.2: BookDetailScreen → bookings.create

**Files:**
- Modify: `src/screens/BookDetailScreen.tsx`

- [ ] **Step 1: Read the file** — note how it receives the item (machine/coldroom) and the selected dates/capacity state.

- [ ] **Step 2: Wire confirm** to `useMutation(api.bookings.create)`:

```tsx
const createBooking = useMutation(api.bookings.create);
// on confirm:
await createBooking({
  itemId: item._id, itemType: isColdroom ? 'coldroom' : 'machine',
  itemTitle: { fr: item.fr, ar: item.ar },
  startDate, endDate, capacity,
});
nav.goBack(); // or navigate to a confirmation / Me screen
```
(If the screen has no real date state yet, derive `startDate`/`endDate` from the existing calendar selection; if that is also placeholder, use the selected day(s) the calendar already tracks. Do NOT invent a new calendar — wire whatever state exists.)

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 4: Commit**

```bash
git add src/screens/BookDetailScreen.tsx
git commit -m "Wire BookDetailScreen to create bookings"
```

### Task 6.3: MeScreen → real identity, listings, bookings, sign out

**Files:**
- Modify: `src/screens/MeScreen.tsx`

- [ ] **Step 1: Replace hardcoded identity** with `const me = useQuery(api.me.profile, {})`. Render `me?.name`, avatar initial from name, `me?.wilayaFr`/`wilayaAr`, verified badge from `me?.verified`.

- [ ] **Step 2: Real stats** — `const listings = useQuery(api.me.myListings, {}) ?? []; const bookings = useQuery(api.me.myBookings, {}) ?? [];` Stat tiles show `listings.length`, rating (static `'—'` for MVP), `bookings.length`.

- [ ] **Step 3: Wire menu rows** — "Mes annonces" and "Mes réservations" navigate to lightweight list views (reuse existing card components rendering `listings` / `bookings`). If adding new routes is heavy, render them inline as expandable sections. Favoris/Messages/Paiement stay decorative.

- [ ] **Step 4: Add Sign out** — append a row using `const { signOut } = useAuthActions();` → `onPress={signOut}`.

```tsx
import { useAuthActions } from '@convex-dev/auth/react';
// const { signOut } = useAuthActions();
// <Tappable onPress={signOut}> ... 'Déconnexion' / 'تسجيل الخروج' ... </Tappable>
```

- [ ] **Step 5: Typecheck**

Run: `npx tsc --noEmit`
Expected: exit 0.

- [ ] **Step 6: Commit**

```bash
git add src/screens/MeScreen.tsx
git commit -m "Wire MeScreen to real profile, listings, bookings, sign out"
```

---

## Phase 7 — Deploy, seed, verify, build APK

### Task 7.1: Deploy backend to production + seed

**Files:** none (deployment ops)

- [ ] **Step 1: Deploy functions to production**

Run: `npx convex deploy -y`
Expected: prints the production deployment URL. Capture it.

- [ ] **Step 2: Seed production**

Run: `npx convex run seed:run --prod`
Expected: `{ seeded: true }`. Running again prints `{ seeded: false }`.

- [ ] **Step 3: Point the build env at production** — set `EXPO_PUBLIC_CONVEX_URL` in `.env.local` to the **production** URL for the APK build (dev URL is for `convex dev`). Note both URLs in a comment.

### Task 7.2: Manual end-to-end verification (dev client or Expo Go won't show Convex Auth secure-store on web — use a dev build or the EAS preview build)

- [ ] **Step 1:** Launch against production backend, sign up a new account (name + wilaya), confirm it lands on the tabs.
- [ ] **Step 2:** Home/Sales show seeded listings; category filter works.
- [ ] **Step 3:** Post a sale via Sell → it appears at the top of Sales live.
- [ ] **Step 4:** Open a rental → book it → it appears under Me → Mes réservations.
- [ ] **Step 5:** Me shows your name/wilaya and listing/booking counts; Sign out returns to AuthScreen; sign back in shows your data persisted.
- [ ] **Step 6:** Toggle عربية — whole app flips RTL, seeded + user data render in Arabic.

### Task 7.3: Build the APK

**Files:** none (EAS build)

- [ ] **Step 1: Ensure the env var is available to EAS** — add `EXPO_PUBLIC_CONVEX_URL` (production) to `eas.json` `build.preview.env`, or as an EAS env var: `eas env:create --environment preview --name EXPO_PUBLIC_CONVEX_URL --value <prod-url>`.

- [ ] **Step 2: Build**

Run: `eas build -p android --profile preview`
Expected: cloud build succeeds (~10–20 min), outputs an installable `.apk` with a shareable link/QR. (Mapbox download-token EAS secret already present.)

- [ ] **Step 3: Smoke the artifact** — install the APK, repeat the Task 7.2 happy path on a real device. Confirm the real Mapbox map renders (native build) and data round-trips.

- [ ] **Step 4: Final commit**

```bash
git add eas.json
git commit -m "Configure EAS preview build env for Convex URL"
```

---

## Self-review notes

- **Spec coverage:** every spec section maps to tasks — auth (P2, 4), schema/seed (P1, 3.1–3.2), queries/mutations (3.3–3.5), all six screen changes (P5–P6: Home 5.1, Sales 5.2, Map 5.3, SaleDetail 5.4, Sell 6.1, BookDetail 6.2, Me 6.3, Auth 4.2), deploy/APK (P7). Wilaya picker = Task 4.3 + 6.1. Out-of-scope items intentionally have no tasks.
- **Type consistency:** `sales.list`/`sales.create`/`bookings.create`/`me.*` signatures are identical across their definition and call sites; `loc = {fr,ar}` used uniformly; Convex rows use `_id` (called out in every screen task).
- **Known verification points for the engineer:** exact env-var name from `npx convex dev` (Step 0.2.1), whether detail screens pass full row vs id (Step 5.4.1), and the real date-state in BookDetail (Step 6.2.2) — each task says to read the file first rather than assume.
