# Journey — Design System

Visual language for the Journey web app: the marketing site, the leaders admin, and the leader invite flow. Everything here is taken from the code. If the code changes, update this file.

- **Tokens:** `app/globals.css`
- **Fonts:** `app/layout.tsx`
- **Admin primitives:** `components/admin/ui.tsx`
- **Section wrapper:** `components/ui/section.tsx`

---

## 1. Personality

Warm, calm, and personal, like a church Life Group rather than a SaaS product. The site uses cream paper, deep coffee-brown ink, and a rose accent with amber warmth. Headings use a soft serif (Fraunces) and body copy uses a clean sans (Geist). Corners are generous, shadows are soft and brown-tinted (never grey-black), and motion is gentle.

---

## 2. Color

All brand colors are Tailwind theme tokens, so you can use them as `bg-*`, `text-*`, `border-*`, and `ring-*` utilities, with opacity modifiers like `bg-rose/10`.

| Token | Hex | Role |
|---|---|---|
| `cream` | `#fbf6ef` | Page background, text on dark surfaces |
| `sand` | `#f3e9dc` | Borders, chips, muted fills, section tints (`bg-sand/25`) |
| `clay` | `#3b2a20` | Primary text, dark surfaces (footer, admin sidebar, toasts), primary button |
| `muted` | `#6b5648` | Secondary text, captions, inactive nav |
| `rose` | `#e05a7a` | Brand accent: CTAs, highlights, focus ring, `theme-color` |
| `rose-deep` | `#c4456a` | Rose hover state, eyebrow text, danger text |
| `amber` | `#e8a23d` | Warmth accent, gradient partner to rose |
| `sage` | `#7c9a82` | Success and "live" states |
| `sky-brand` | `#5b8bb0` | Informational state |

`background` and `foreground` alias `cream` and `clay`. `body` uses `bg-cream text-clay`.

### Tones (status colors)

Use these for pills and icon chips (`TONES` in `components/admin/ui.tsx`). Text on a tint uses a darker hand-picked shade so it stays readable:

| Tone | Classes |
|---|---|
| sage | `bg-sage/15 text-[#4d6b54] ring-sage/30` |
| amber | `bg-amber/15 text-[#9a6412] ring-amber/35` |
| rose | `bg-rose/10 text-rose-deep ring-rose/25` |
| sky | `bg-sky-brand/12 text-[#3f6a8d] ring-sky-brand/25` |
| muted | `bg-sand text-muted ring-clay/10` |

### Signature gradient

`rose → amber` at 135° (`linear-gradient(135deg, #e05a7a, #e8a23d)` or `bg-gradient-to-br from-rose to-amber`). It appears on the download CTA band, the "J" brand mark, and the loading bar (`from-rose via-rose-deep to-amber`).

### Rules

- Tint whites and shadows warm. Shadows use `rgba(59,42,32,…)` (clay), never pure black.
- Text on dark `clay` surfaces uses `cream` at reduced opacity for hierarchy: `/80` body, `/65` inactive, `/55` secondary, `/35` labels.
- There is no dark mode. The palette is light-only by design.

---

## 3. Typography

| Family | Variable | Utility | Use |
|---|---|---|---|
| Fraunces (variable serif) | `--font-fraunces` | `font-display` | Headings, stat numbers, brand wordmark, modal and overlay titles |
| Geist Sans | `--font-geist-sans` | `font-sans` (default) | Body, UI, buttons, forms |
| Geist Mono | `--font-geist-mono` | `font-mono` | Codes and tokens (rare) |

Prefer `font-display` over the older inline `style={{ fontFamily: "var(--font-display)" }}` that some marketing sections still use.

### Scale in use

| Element | Classes |
|---|---|
| Hero H1 | `text-[2.75rem] sm:text-5xl md:text-[3.5rem] font-semibold leading-[1.1] tracking-tight` |
| Section H2 | `text-3xl sm:text-4xl font-semibold` |
| Admin page title | `font-display text-3xl sm:text-4xl tracking-tight` |
| Card title | `font-display text-lg font-semibold` |
| Stat value | `font-display text-4xl tracking-tight` |
| Body / lead | `text-base sm:text-lg text-muted leading-relaxed` |
| UI text | `text-sm` |
| Caption / hint | `text-xs text-muted` |

### Eyebrows

Short uppercase labels above headings:

- Marketing: `text-[11px] font-bold uppercase tracking-[0.14em] text-muted`
- Admin and invite: `text-xs font-semibold uppercase tracking-[0.14em] text-rose-deep`
- Footer and sidebar group labels: `text-[10px]–[11px] uppercase tracking-[0.15–0.16em] text-cream/35–50`

Accent phrases in headings use `text-rose`, as in "Grow in faith. **One day at a time.**"

---

## 4. Layout and spacing

- **Content width:** `max-w-6xl mx-auto`. Narrow flows (the invite form, the CTA band) use `max-w-2xl` or `max-w-3xl`.
- **Gutters:** `px-4 sm:px-6` on marketing pages and `px-4 sm:px-8 lg:px-12` in the admin main area.
- **Section rhythm:** `SectionWrapper` gives `py-16 sm:py-24`. Alternate `bg-cream` and `bg-sand/25` between sections.
- **Header:** sticky, `h-16`, `bg-cream/90 backdrop-blur-md border-b border-sand/60`.
- **Admin shell:** at `lg` and up, a two-column grid `grid-cols-[264px_minmax(0,1fr)]` with a sticky full-height `clay` sidebar. Below `lg`, the sidebar collapses into a top bar with horizontally scrolling nav.
- **Grids:** feature and stat grids use `grid md:grid-cols-3 gap-6`.
- **Breakpoints:** Tailwind defaults. Design mobile-first. The marketing hero stacks below `md`, and the admin collapses below `lg`.

---

## 5. Shape and elevation

### Radius

| Radius | Use |
|---|---|
| `rounded-lg` | Small icon buttons (h-8/h-9) |
| `rounded-xl` | Buttons, inputs, nav items, brand mark |
| `rounded-2xl` | Admin cards, toasts, icon tiles |
| `rounded-3xl` | Marketing feature cards, loading card, modals |
| `rounded-full` | Pills, chips, avatars, dots |

### Shadows

- **Admin card:** `shadow-[0_1px_2px_rgba(59,42,32,0.05),0_12px_32px_-16px_rgba(59,42,32,0.18)]`
- **Marketing card:** `box-shadow: 0 4px 28px 0 rgba(59,42,32,0.06)`
- **Raised or floating:** `shadow-[0_12px_40px_-12px_rgba(59,42,32,0.35)]` and `shadow-[0_24px_48px_-20px_rgba(59,42,32,0.35)]`
- **Toasts and overlays:** `shadow-2xl ring-1 ring-clay/10` (or `ring-black/10`)
- **Brand glow:** `shadow-lg shadow-rose/30`

Borders are `border-sand` on white cards. Accent cards use `border-{accent}/20`, which becomes `/40` on hover.

---

## 6. Components

### Buttons (`components/admin/ui.tsx`)

All buttons share this base: `inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition active:scale-[0.98] disabled:opacity-60`.

| Variant | Look | Use |
|---|---|---|
| `btnPrimary` | `bg-clay text-cream` | Default confirm or save |
| `btnRose` | `bg-rose text-white`, hover `rose-deep` | Brand or approval action |
| `btnGhost` | white with `border-sand` | Secondary or cancel |
| `btnDanger` | white with `border-rose/30 text-rose-deep` | Destructive actions |

The marketing CTA ("Get the App") is `bg-rose text-cream font-semibold rounded-xl`, hover `bg-rose-deep`.

### Inputs

- `inputCls`: `rounded-xl border-sand bg-white px-3.5 py-2.5 text-sm`, focus `border-rose ring-4 ring-rose/15`. The browser outline is removed inside `.admin`.
- `labelCls`: `text-sm font-medium text-clay`
- Placeholder: `text-muted/60`

### Cards

- Admin: the `card` constant (white, `rounded-2xl`, `border-sand`, layered clay shadow).
- Marketing feature card: white, `rounded-3xl p-7`, accent border, lifts `-translate-y-0.5` on hover, with a 52px `rounded-2xl` tinted icon tile.

### Pills and chips

- `Pill`: `rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset` plus a tone. Pass `dot` to add a status dot.
- Tag chips: `rounded-full bg-sand px-2.5 py-1 text-xs text-clay`. Clickable chips invert on hover to `bg-clay text-cream`.

### Page header (admin)

`PageHeader` stacks a rose-deep eyebrow, a display title, and a `text-sm text-muted` description, with an actions slot on the right that wraps on mobile.

### Stat card

The `card` style with a label, a tone icon chip (`h-9 w-9 rounded-xl`), a `font-display text-4xl` value, and an `xs` hint.

### Modal

- Fixed overlay `bg-clay/50 backdrop-blur-sm` with `animate-overlay-in`.
- The panel is a bottom sheet on mobile (`items-end`, `animate-sheet-in`) and centered from `sm` up (`animate-pop-in`).
- It focuses the close button on open, closes on Escape (layered: a nested photo view closes first), locks body scroll, restores focus on close, and won't close while busy.

### Toast

Bottom-center stack showing at most 3, with a 4s auto-dismiss. Each toast is a `clay` card on `rounded-2xl`. Icons sit in a `sage` circle for success or a `rose` circle for error. Errors use `role="alert"` and successes use `role="status"`.

### Loading overlay

A `bg-clay/30 backdrop-blur-sm` scrim with a `rounded-3xl bg-cream` card. Inside: a dual-color spinner (`rose-deep` and `amber` arcs on a `sand` track), the label in display type with three bouncing dots, and a sliding rose→amber bar. Use `fixed` for the whole screen or `contained` for inside a modal.

### Notice (empty or error state)

A centered `card` with a `h-14 w-14 rounded-2xl bg-sand` icon tile, a `font-display text-2xl` title, and `max-w-sm text-sm text-muted` copy.

### Brand marks

- **Marketing logo:** the app icon (`rounded-[8px]`) plus the "Grow Together" wordmark in display type. Use `variant="dark"` on clay backgrounds.
- **Admin and invite mark:** a "J" on a 40px `rounded-xl` rose→amber gradient with a rose glow, beside "Journey" in display type.

### Icons

Inline SVGs from `components/admin/icons.tsx`, sized `h-[18px] w-[18px]` in nav and `h-4 w-4` in icon buttons. Marketing sections use emoji (🌱) as decorative icons with `aria-hidden`.

---

## 7. Surfaces by area

| Area | Chrome | Background | Notes |
|---|---|---|---|
| Marketing `(site)` | Sticky header and `clay` footer | `cream`, alternating `sand/25` | Warm radial glows in the hero, gradient CTA band with a dot-grid texture |
| Admin `admin/(panel)` | `clay` sidebar | `cream` | Cards on cream, toasts, modals |
| Leader invite | Minimal "J" header | `cream` | `max-w-2xl` single column, no nav |

The admin and invite trees are wrapped in `.admin`, which scopes the focus-ring overrides.

---

## 8. Motion

Use the ease curve `cubic-bezier(0.22, 1, 0.36, 1)` for entrances.

| Class | Effect | Use |
|---|---|---|
| `animate-fade-up` | 24px rise and fade, 0.65s | Hero copy |
| `animate-fade-in` | Fade, 0.55s | Badges, mockups |
| `animate-pulse-glow` | Slow 4s breathe | Background glows |
| `delay-100`…`delay-500` | Stagger in 100ms steps | Sequenced entrances |
| `animate-overlay-in` | Fade, 0.2s | Scrims |
| `animate-pop-in` | Rise, scale 0.97→1, 0.28s | Modals, toasts, loading card |
| `animate-sheet-in` | 40px rise, 0.3s | Mobile bottom sheet |
| `animate-loader-dot` / `animate-loader-bar` | Loop | Loading overlay |

Micro-interactions: `transition` on hover colors, `active:scale-[0.98]` on buttons, and `hover:-translate-y-0.5` on marketing cards.

All entrance and loader animations turn off under `prefers-reduced-motion: reduce`. New animations must do the same.

---

## 9. Accessibility

- **Focus:** a global `:focus-visible` outline, `2px solid rose` with offset 3px. Inside `.admin` it keeps each element's own radius. Inputs show the rose ring instead of the outline.
- **Contrast:** status text on tints uses the darker shades from §2. Don't put `text-sage` or `text-amber` body copy on white.
- **Semantics:** `aria-current="page"` on active nav, `aria-label` on icon-only buttons, `role="dialog" aria-modal` on modals, and `aria-live` regions for toasts and loading.
- **Decoration:** glows, textures, and emoji carry `aria-hidden`.

---

## 10. Do and don't

**Do**
- Use the tokens (`bg-rose`, `text-muted`) instead of raw hex values.
- Reuse `card`, the `btn*` variants, `inputCls`, `Pill`, and `PageHeader` in admin and invite screens.
- Pair a display-serif heading with a small uppercase eyebrow.
- Keep one rose call to action per view, and make secondary actions ghost buttons or text links.

**Don't**
- Use grey or black shadows, pure white page backgrounds, or cool greys.
- Introduce new accent colors or fonts.
- Use rose for both "primary" and "error" in the same component. Use `btnDanger` or the rose tone for errors and `btnRose` for affirmative actions.
- Add an animation without a reduced-motion fallback.
