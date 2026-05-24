# DaKar Rentals

Production-quality real estate rental website for the Dakar, Sénégal market. Built with Next.js 15, Framer Motion, GSAP, Lenis smooth scroll, and a fully custom design system.

## Setup

```bash
cd dakar-rentals
npm install
```

### Environment Variables

Create `.env.local` at the project root:

```env
# Optional — enables interactive Mapbox map views
# Get a free token at https://mapbox.com
NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here
```

Without the token, maps render as a branded placeholder with coordinates.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server at `http://localhost:3000` |
| `npm run build` | Production build (Turbopack) |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint check |

## Routes

| Route | Type | Description |
|-------|------|-------------|
| `/` | Static | Home — hero, featured properties, neighborhood showcase, numbers, editorial, testimonials |
| `/proprietes` | Static | Listings — filter bar, grid/map toggle, URL-synced params |
| `/proprietes/[slug]` | SSG (16 paths) | Property detail — gallery, specs, map, related properties, visit dialog |
| `/quartiers` | Static | Neighborhood atlas — 3-col image grid |
| `/quartiers/[slug]` | Dynamic | Neighborhood detail — editorial + filtered listings |
| `/a-propos` | Static | About — manifesto, values grid, team |
| `/contact` | Static | Contact — form + info + map |

## Components

| Component | Location |
|-----------|----------|
| `Header` | `src/components/Header.tsx` — fixed, scroll-driven fade, mobile sheet |
| `Footer` | `src/components/Footer.tsx` — deep blue, newsletter, tagline reveal |
| `Cursor` | `src/components/Cursor.tsx` — 12px dot + 32px lagging ring, hover scale |
| `SmoothScroll` | `src/components/SmoothScroll.tsx` — Lenis wrapper, GSAP ticker sync |
| `Loader` | `src/components/Loader.tsx` — first-visit count animation, session-gated |
| `PageTransition` | `src/components/PageTransition.tsx` — opacity fade between routes |
| `LanguageToggle` | `src/components/LanguageToggle.tsx` — FR/EN context switcher |
| `Marquee` | `src/components/Marquee.tsx` — infinite scroll, pause on hover |
| `RevealText` | `src/components/RevealText.tsx` — clip-mask line-by-line reveal |
| `RevealImage` | `src/components/RevealImage.tsx` — horizontal wipe overlay |
| `NumberCounter` | `src/components/NumberCounter.tsx` — scroll-triggered animated count |
| `PropertyCard` | `src/components/PropertyCard.tsx` — hover lift, image scale, price slide |
| `PropertyGallery` | `src/components/PropertyGallery.tsx` — Embla lightbox |
| `PropertyFilters` | `src/components/PropertyFilters.tsx` — sticky bar, URL-synced |
| `PropertyMap` | `src/components/PropertyMap.tsx` — Mapbox GL or placeholder |

## Design Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--color-ivory` | `#F5F1EA` | Primary background |
| `--color-bone` | `#EAE3D6` | Alternate surface, borders |
| `--color-brown-deep` | `#2A1810` | Near-black text |
| `--color-brown-rich` | `#4A2F1F` | Editorial section background |
| `--color-brown-warm` | `#8B6F47` | Secondary text, captions |
| `--color-brown-soft` | `#C4A57B` | Accents, highlights, reveal overlays |
| `--color-blue-ink` | `#0A1E3F` | Primary brand — headlines, header, CTAs, footer |
| `--color-blue-royal` | `#1E3A5F` | Secondary blue |
| `--color-blue-dusty` | `#4A6B8A` | Hover states |
| `--color-blue-mist` | `#D6DFEA` | Map placeholder background |
| `--font-fraunces` | Variable serif | Display / headlines |
| `--font-inter` | Variable sans | Body / UI |
| `--font-mono` | JetBrains Mono variable | Prices, codes, labels |
| `--ease-out-expo` | `cubic-bezier(0.65, 0.05, 0.36, 1)` | All easing |

## Screenshot Checklist

### Home `/`
- [ ] Loader plays on first visit (counter 000→100, ivory curtain lifts)
- [ ] Hero headline renders at large size with clip-reveal animation
- [ ] Hero image shows Almadies villa with slow Ken Burns zoom
- [ ] Property info card overlays bottom of hero image
- [ ] "Explorer les biens" CTA → `/proprietes`
- [ ] Neighborhood marquee scrolls at bottom
- [ ] Featured Properties — asymmetric 7/5 grid with brown hover overlay
- [ ] Neighborhood Showcase — 6 cards with image + description + count
- [ ] Numbers strip — counters animate on scroll
- [ ] Editorial — brown-rich background, portrait image, manifesto text
- [ ] Testimonials — italic Fraunces quotes
- [ ] Footer — deep blue, tagline slide-up, newsletter input

### Properties `/proprietes`
- [ ] Sticky filter bar with type/neighborhood/bedrooms/price/furnished
- [ ] Grid view — 3-col responsive, property cards with hover states
- [ ] Map view — list left 40%, placeholder/Mapbox right 60%
- [ ] Empty state — shimmer animation, no spinner

### Property Detail `/proprietes/villa-prestige-almadies`
- [ ] Full-bleed hero gallery with thumbnail strip
- [ ] Click gallery → Embla lightbox
- [ ] Specs grid with icons
- [ ] Sticky aside with price + "Demander une visite" CTA
- [ ] Dialog opens on CTA click, submits form
- [ ] Map embed (or placeholder)
- [ ] Related properties section

### Neighborhoods `/quartiers`
- [ ] 3-col image grid with name/count overlay
- [ ] Click → neighborhood detail

### Neighborhood Detail `/quartiers/almadies`
- [ ] Editorial hero with large Fraunces name
- [ ] Description paragraph
- [ ] Property grid filtered to neighborhood

### About `/a-propos`
- [ ] Manifesto headline + two-column body
- [ ] Values grid (4 columns)
- [ ] Team grid (3 members)

### Contact `/contact`
- [ ] Split layout — form left, info + map right
- [ ] Form submits → success state

### Cross-cutting
- [ ] Custom cursor (desktop only)
- [ ] Language toggle FR↔EN updates all text
- [ ] Smooth scroll (Lenis)
- [ ] Mobile hamburger menu opens full-screen sheet
- [ ] `prefers-reduced-motion` disables animations
- [ ] Focus rings visible on keyboard nav
- [ ] All images load via next/image with proper sizes

## Architecture

```
src/
  app/
    _sections/        # Home page sections (collocated)
    a-propos/
    contact/
    proprietes/
      [slug]/
    quartiers/
      [slug]/
    layout.tsx        # Root layout — providers, fonts, Header, Footer
    page.tsx          # Home
    globals.css       # Design system tokens + base styles
  components/         # Shared components
  context/
    LanguageContext.tsx
    FavoritesContext.tsx
  data/
    properties.ts     # 16 typed property listings
  lib/
    constants.ts      # NEIGHBORHOODS, formatXOF, EASE_OUT_EXPO
```
