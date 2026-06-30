# Elghella Design System — Light Teal "Paper"

The official design system for the app, sampled from the source plate in
`Colored plate extraction/`. Implemented in **`src/theme/theme.ts`** — that file is
the single source of truth. Everything below documents what those tokens mean and
how to use them. **Do not hardcode hex values in screens/components — import from
`theme.ts`.**

## Principles

- **Light "paper" surfaces, not dark glass.** The page is mist; cards are solid
  white with a hairline border. No translucent glass-morphism.
- **Deep-teal ink on mist.** Text is deep teal (`#213A37`), never pure black.
- **Teal accent + Pine→Mist gradients** for CTAs, active states, heroes.
- **White text only on teal.** On light surfaces, use `colors.tx`. Reserve `#fff`
  for content sitting on the teal hero/gradient (icons, hero titles).
- **Fonts:** Sora (display/numbers) + Plus Jakarta Sans (body) + IBM Plex Sans
  Arabic (RTL). Loaded in `src/theme/typography.ts` — already correct.

## Color tokens (`colors`)

| token | hex | use |
|---|---|---|
| `bg` | `#EEF3F0` | page / screen background (mist) |
| `bg2` | `#D7E0DC` | deeper mist |
| `surface` | `#FFFFFF` | cards |
| `surface2` | `#EEF3F0` | inset / track / filter chip |
| `glass` | `#FFFFFF` | card fill (legacy name; now solid white) |
| `glass2` | `#F4F8F6` | subtle alt surface |
| `line` | `#E4ECE8` | hairline border |
| `line2` | `#D7E0DC` | stronger border |
| `lime` (= `accent`) | `#4E7975` | **primary accent (teal)** — links, active, prices |
| `limeSoft` | `#5D8A84` | softer teal |
| `emerald900/700/500` | `#2E4B49` / `#446D6B` / `#5D8A84` | hero/gradient teals |
| `glow` | `rgba(33,58,55,0.18)` | shadow tint |
| `tx` | `#213A37` | primary text (deep-teal ink) |
| `txDim` | `#5F736F` | secondary text |
| `txMut` | `#8A9C97` | muted text / placeholders |
| `gold` | `#E0A23B` | star ratings |
| `onAcc` | `#FFFFFF` | text/icons sitting on the teal accent/gradient |
| `danger` | `#C8746E` | destructive (sign out) |
| `dangerLine` | `#F0DADA` | destructive border |

## Gradients (`gradients`)

| token | stops | use |
|---|---|---|
| `acc` | `#446D6B → #5D8A84 → #6A938D` | buttons, pills, active chips/segments, avatars |
| `hero` | `#2E4B49 → #446D6B → #5D8A84` | full hero backgrounds |
| `deep` | `#2E4B49 → #446D6B` | detail headers / compact heroes |

Use `gradDir(rtl)` for the start/end vector (flips for RTL). Active states pair a
gradient fill with `colors.onAcc` (white) text.

## Radii (`radii`)

`lg: 24` · `md: 18` · `sm: 14` — cards 18–24, pills 999, inputs 14.

## Component conventions

- **Cards:** `Glass` = solid white + `line` border; `Glass strong` adds a soft
  shadow (`0 10px 26px -18px rgba(33,58,55,0.30)`).
- **Tag (default):** white pill `rgba(255,255,255,0.92)` + `#2E4B49` text — sits on
  teal photos. **Tag `ok`:** teal gradient + white text.
- **Active vs inactive:** active = `gradients.acc` + `onAcc`; inactive = white
  surface + `txDim`.
- **Hero buttons** (over teal): translucent `rgba(255,255,255,0.12)` + white icon,
  NOT `Glass` (which is white and would disappear).
- **Status bar:** `dark` content (set in `App.tsx`).
- **Maps:** Mapbox uses the **Light** base; markers are white pills + deep-teal
  text; the stylized fallback map uses mist fields + teal plots.

## Rule of thumb

> White text vanishes on white cards. If text/icon is on a card or the mist page →
> `colors.tx`. If it's on the teal hero/gradient → `#fff` / `colors.onAcc`.
