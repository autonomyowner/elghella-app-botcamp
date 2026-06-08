# Elghella — Convex MVP Backend (Design Spec)

**Date:** 2026-06-08
**Status:** Approved — proceeding to implementation plan
**Goal:** Turn the static UI port (mock data, no backend) into a working MVP with a real Convex backend: email/password accounts, persistent listings & bookings, seeded from the existing `mock.ts` so the app is never empty. End deliverable: an installable Android **APK** (EAS `preview` profile) pointed at a real Convex deployment.

## 1. Scope decisions (from brainstorming)

| Decision | Choice |
|---|---|
| Target | MVP / beta with real data, seeded from start |
| Auth | Convex Auth — **Password** provider (email + password) |
| Listing photos | Keep colored `tone` placeholders (no upload) |
| Bookings | Record a request (`status: 'requested'`) + show in profile. No conflict-checking, no owner approval |
| User-creatable listings | **Sales only** (matches current Sell UI). Rentals (machines) & cold-rooms are seeded-only |
| Sell form location | Add a **wilaya picker** (gives FR/AR names + map-ready coords) |
| Convex deployment | Account already authenticated; create project, develop, then deploy and build APK against it |

## 2. Architecture

- **Backend:** Convex (reactive document DB + serverless functions). `useQuery` auto-subscribes, so a newly posted listing appears live with no manual refetch.
- **Auth:** `@convex-dev/auth` Password provider. Tokens persisted via `expo-secure-store`. App sits behind an auth gate — unauthenticated users see only the Auth screen.
- **Client:** `ConvexAuthProvider` wraps the tree in `App.tsx`; existing providers (LangProvider, gesture handler, safe-area) remain. Screens call `useQuery`/`useMutation`.
- **New dependencies:** `convex`, `@convex-dev/auth`, `expo-secure-store`. (Installed via `npx expo install` to get SDK-56-compatible versions.)
- **Unchanged:** visual design, theme tokens, i18n/RTL, navigation structure, Mapbox/SVG map-swap logic. `mock.ts` stays as the seed source.

## 3. Data model (`convex/schema.ts`)

- **users** — base table from Convex Auth (`authTables`), extended with: `name: string`, `wilaya: {fr, ar}` (optional), `verified: boolean` (default false).
- **sales** — `cat`, `fr`, `ar`, `price`, `cond: {fr, ar}`, `wilaya: {fr, ar}`, `tone`, `ownerId: Id<'users'>?` (null for seeded), `seller: string`, `rating: number`, `createdAt: number`.
  Seeded rows keep both languages. User-posted rows write the typed title into **both** `fr` and `ar` (renders correctly in either language mode).
- **machines** — full `Machine` fields incl. `x`, `y`, `wilaya {fr,ar}`, `kind {fr,ar}`, `dist`, `owner`, `rating`, `reviews`, `avail`. Seeded only.
- **coldrooms** — full `ColdRoom` fields incl. `x`, `y`, `m3`, `temp`, `unit {fr,ar}`, `wilaya {fr,ar}`, etc. Seeded only.
- **bookings** — `itemId: string`, `itemType: 'machine' | 'coldroom'`, `userId: Id<'users'>`, `startDate: string`, `endDate: string`, `capacity: number`, `status: 'requested'`, `createdAt: number`.

Indexes: `sales.by_cat`, `sales.by_owner`, `machines.by_kind`, `bookings.by_user`.

## 4. Backend functions (`convex/`)

**Queries**
- `sales.list({ cat? })` — all sales, optional category filter, newest first.
- `machines.list({ kind? })` — all machines, optional kind filter.
- `coldrooms.list()` — all cold rooms.
- `items.get({ table, id })` — single sale/machine/coldroom for detail screens.
- `me.myListings()` — current user's sales.
- `me.myBookings()` — current user's bookings, joined with the item title.
- `me.profile()` — current user doc (name, wilaya, verified, counts).

**Mutations**
- `sales.create({ title, price, cat, cond, wilaya })` — auth-required; sets `ownerId`, `seller` (= profile name), `fr`=`ar`=title, default `tone`, `rating` 0, `createdAt`.
- `bookings.create({ itemId, itemType, startDate, endDate, capacity })` — auth-required.
- `seed.run()` — idempotent: if `sales` already has rows, no-op; else insert all `mock.ts` SALES / MACHINES / COLDROOMS. Run once after deploy.

**Auth** — `convex/auth.ts` configures the Password provider; sign-up captures `name` and `wilaya` into the user doc via the auth `profile` callback.

## 5. Screen changes (`src/screens/`)

- **AuthScreen (new)** — toggled sign-up (name, email, password, wilaya picker) / sign-in. Styled with existing components (`GradientButton`, `Glass`, `Txt`, `DirectionView`). Shown when unauthenticated.
- **HomeScreen / SalesScreen / MapBrowseScreen / SaleDetailScreen** — replace `mock.ts` imports with Convex queries; add loading + empty states.
- **SellScreen** — replace placeholder `Txt` rows with real `TextInput`s (title, price), add a wilaya picker, wire submit → `sales.create`, navigate back to a now-live list.
- **BookDetailScreen** — confirm → `bookings.create`.
- **MeScreen** — real signed-in user (name, wilaya, verified badge), real stat counts (listings / bookings), "Mes annonces" → my listings, "Mes réservations" → my bookings, working **Sign out**. Language toggle unchanged. Favoris/Messages/Paiement rows stay decorative.

A small shared helper resolves a wilaya choice → `{fr, ar}` (and is reused by the seed for coordinates), sourced from the existing `WILAYA_COORDS` / mock wilaya list.

## 6. Out of scope (explicit — later iterations)

Payments, messaging/Favoris, reviews & rating writes, photo uploads, booking conflict-checking, owner approval workflow, content moderation, push notifications, phone/Google auth.

## 7. Deployment & APK

1. `npx convex dev` (account already authenticated) → creates project + dev deployment, writes `EXPO_PUBLIC_CONVEX_URL` to `.env.local`.
2. Develop & test against the dev deployment; run `seed.run()` once.
3. `npx convex deploy` → production deployment; run `seed.run()` against prod.
4. EAS `preview` build with `EXPO_PUBLIC_CONVEX_URL` (prod) → installable APK. (Mapbox download-token EAS secret already present.)

## 8. Testing strategy

- Convex functions: lightweight unit tests with `convex-test` where practical (seed idempotency, sales.create sets owner, bookings.create requires auth).
- Manual end-to-end on the dev deployment: sign up → post a sale → see it live in the list → book a rental → see it in profile → sign out / sign in persists.
- Type safety: `npx tsc --noEmit` must stay green (it is today).
