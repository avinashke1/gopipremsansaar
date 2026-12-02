# Ojasvya Care: mobile design system

Read this before any UI change in `apps/mobile`. It records what the owner approved and where the tokens live.

## App Read

E-commerce (DTC Ayurveda store) for Indian repeat shoppers. Calm, sattvic, modern commerce-kit language. Android first-class, iOS best-effort, web none. Posture: unified brand over native navigation.

Dials: EXPRESSION 6 (branded content, custom cart button in the tab bar), MOTION 4 (one herb motif animates key moments), DENSITY 4.

## Direction history

| Date | Direction | Owner verdict |
|---|---|---|
| 2026-12-01 | Botanical green, cream, muted gold (brief) | Rejected: boring |
| 2026-12-01 | Pichwai lotus pond (night headers, rani pink, lotus borders) | Rejected: not modern or sleek |
| 2026-12-01 | Apothecary minimal (ink buttons, Instrument Serif) | Rejected the font |
| 2026-12-01 | **Tulsi & Kesar palette, Hind headings** | **Approved** |
| 2026-12-02 | Flat hairline layouts | Rejected: not the UI they want |
| 2026-12-02 | **Commerce-kit layouts from owner references** (`design_images/design_2.jpg` HyperMart, `design_3.jpg` Nectar; both are AVIF files) | Current |

## Tokens (`src/theme.ts`)

- **Colour `C`:** ground `#FAFAF6`, card `#FFFFFF`, sunk `#F0F1EA`, line `#E2E4DA`, ink `#1C2620` / inkSoft / inkMute. Primary tulsi `#2E5B46` (all buttons, active tab, selection), primaryTint, primaryDeep. Accent kesar `#D2691E` (fills only: cart button, progress, dots, current step); accentInk `#AD5212` for kesar text (offers, badges). success / danger / info (neel), each with a tint. `whatsapp` `#25D366` for the WhatsApp icon and toggles only. `stage` for packshot grounds.
- **`DYES`:** category stages (tulsi, haldi, kumkum, neel, chandan, neem): `tint` behind packshots and tiles, `ink`/`deep` for labels.
- **Type `T`:** Hind 600 for display, headline and title; Mukta for everything else. Roles: display, headline, title, titleSm, bodyLg, body, bodySm, button, label, labelMd, labelSm, tag, price, priceMd, priceLg. No literal font sizes in screens.
- **Space `S`:** 4 · 8 · 12 · 16 · 24 · 32. Screen padding 16.
- **Radius `R`:** xs 4 (tags), sm 8, md 12 (keys, thumbnails, inputs), lg 18 (cards, tiles, banners), xl 24 (sheet and footer tops), pill. Buttons are 16.
- **Elevation:** `lift` (cards and tiles, always with a hairline border), `shadow` (sticky footers), `fab` (centre cart button).

## Components (`src/components`)

- `ui.tsx`: Button (filled / tonal / outlined / text, 52 tall), IconButton, Chip, Field (focus border, prefix), AppBar, TabHeader, Price (one text paragraph, see below), Notice (info / danger / warn / success, optional iconColor), EmptyState (grows a tulsi motif), Skeleton and Loading (card-shaped placeholders), SectionTitle (with a "See all ›" link), the `card` style, Dots, Divider, DemoTag.
- `ProductCard.tsx`: ProductCard (white lifted card, packshot on a herb circle, rating, price left, rounded-square + right), StampAdd (+ that becomes a stepper; a tulsi sprig rises on add), QtyStepper (outlined minus, filled plus), WishHeart.
- `Motif.tsx`: the only drawn motif is **tulsi** (`sprig`, `leaf`, `seed`), plus BrandMark and `Grow`, which reveals a child upward from the ground.

## Patterns

- **Tab bar:** Home · Categories · **Cart** (raised kesar button) · Wishlist · Profile.
- **Home:** brand row, pin-chip location, filled search, promo banners, bordered pastel category tiles, Trending now carousel, Order again card, rails.
- **Sticky footers** (cart, checkout, product, address form): white with rounded top and the `shadow` token, and a big primary button with the total inside it.
- **Grouped content:** `card` sections. In lists, separate rows with hairlines rather than stacking cards.
- **Motion (tulsi only):** the intro grows a sprig; add to cart sends a sprig rising out of +; order placed grows a sprig in a tulsi circle with a kesar tick; empty states grow their motif; order steps show leaf for done and current (kesar), seed for pending. Everything respects reduced motion.

## Android gotchas found on device

- Sibling `Text`s in a row clip their last word. Write mixed price strings as one `Txt` with nested spans (see `Price`).
- Edge-to-edge does not resize for the keyboard. Wrap forms in `KeyboardAvoidingView behavior="padding"` on every platform, chain fields with `returnKeyType="next"`, and pin primary actions above `insets.bottom`.
- Tab and FAB screens need about 50px of bottom padding so the raised cart button never covers content.

## Navigation (unchanged routes)

`index → onboarding | (tabs)/home`; tabs `home, categories, cart, wishlist, profile`; pushes `category/[id]`, `product/[id]`, `search`, `checkout`, `order/[id]`, `orders`, `addresses`, `address-new`, `help`, `login`, `register`, `forgot-password`. Deep links: `/product/:id`, `/category/:id`, `/order/:id`. Android back is the default pop.
