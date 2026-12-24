# Gopi Prem Sansaar: mobile design system

Read this before any UI change in `apps/mobile`.

## App Read

One app, three shops, for Indian shoppers on Android. **Gopi Prem Ayurveda** (Ayurvedic products, need-led repeat buying) and **Gopi Prem Jhula** (gold plated swings for Laddu Gopal, considered gift and seva buying). **Gopi Prem Collection** (Braj and Krishna seva essentials, in **Pitambar** haldi ochre; added 2026-12-24). Dials: EXPRESSION 7, MOTION 4, DENSITY 4.

Layout "B" (two doors, floating dock) approved on 2026-12-23. Then, same day, the owner asked for: Care first and in **green**, **Sindoor** kept for Jhula, a **soothing** overall palette (we use "Yamuna" soft blue) and no black bars. Logo (approved): option D with a bansuri added and Shree Radha charan in place of the tilak (`BrandMark`, `design_images/Main_App_Design_Images/logo-final.png`). Rejected before: botanical green/cream/gold, Pichwai lotus/night/rani pink, navy with marigold, plum with apricot, Instrument Serif, flat hairline layouts, near-black ribbon.

## Tokens (`src/theme.ts`)

- **Palettes** `PALETTES.care | jhula | collection | sansaar`, same keys. A screen wraps itself in `<Pal value={...}>`; parts read `usePal()`. `C` is the neutral Sansaar palette (cart, checkout, orders, account). In mixed lists the colour comes from the **product's** world.
- `accent` is a fill only; write accent text with `accentInk`. Sindoor is close to `danger`, so errors always carry an icon or words.
- **Type:** Sora for headings, Manrope for everything else.
- **Radius:** cards 22, sheets 28, buttons and dock pill.

## Components

`ProductCard` (two-up grid in every shop), `Carousel` (information cards on Sansaar and Ayurveda, top products on Collection and its search), `ProductRails` (Sansaar best sellers, daily routine, new, recently viewed), `Herbs` (Care's swaying art, partner of `Jhula`), `Sky` (home greeting; a foggy Vrindavan winter morning with falling petals, change it with the season), `WelcomeToast`, `Avatar`, `ProductArt`, `Dock`, `WorldHeader`, `SearchPill`, `OrderAgain`, `Jhula` (drawn swing; `sway` for large art only, off under reduced motion), `Packshot` (drawn packs and jhulas, placeholders until real photos arrive; real ones are listed in `data/photos.ts`).

## Navigation

Tabs `home` (Sansaar, no dock), `care`, `jhula`, `collection`, `cart`; dock shows Sansaar, Care, Jhula, Collection, Search, Cart (Care always first; the active name is hidden below 400dp). Pushes: `category/[id]`, `product/[id]`, `search?world=`, `categories`, `wishlist`, `profile`, `checkout`, `order/[id]`, `orders`, `addresses`, `address-new` (`?id=` edits), `account-edit`, `help`, `policies`, `policy/[id]`, `login`, `register`, `forgot-password`.

## The cart is the Matki

Shoppers see "Matki" everywhere, with `MatkiIcon` (`Icon name="matki"`). The pot is clay (`CLAY`), never the palette colour: open and empty with nothing in it, heaped with makhan otherwise. Code, store and route names stay `cart`.

## Android gotchas

- Sibling `Text`s in a row clip their last word: write mixed price strings as one `Txt` with nested spans.
- Edge-to-edge does not resize for the keyboard: wrap forms in `KeyboardAvoidingView behavior="padding"`, pin primary actions above `insets.bottom`.
- No `fontVariant: ['tabular-nums']`: Android measures Manrope's tabular figures narrower than it draws them and cuts amounts.
- Keep `predictiveBackGestureEnabled` false: React Native only handles that callback from Android 16, so Back closed the app on 13–15.
- Reviews: verified buyers with a delivered order only, one per product (all sizes of a jhula or Collection item share). No sample ratings. Offensive words block posting (`lib/profanity.ts`). The check is on-device until the server owns it.
- Seva Mandal card on Sansaar opens https://gopipremsevamandal.org in the browser.
- Adding to the cart pops a small mor pankh on that item's own picture only (`AddedPop`, inside `ProductArt`; on the product page it rises above the Add button); no screen-wide add animation.
- Invoice: `lib/invoice.ts` HTML saved as a PDF straight to Downloads (`lib/saveInvoice.ts` + `modules/save-download`); below Android 10 it opens the print screen instead. Marked demo until a GSTIN and real payments exist.

## Logo and accounts

- Logo shapes live in `src/lib/logo.ts`; the app and the invoice both draw from it. Launcher and splash PNGs are separate files.
- Orders, addresses, wishlist and recently viewed belong to one account and are put away on sign-out (`src/lib/account.ts`). The cart and PIN code stay with the phone.

## Language (English / हिन्दी)

- Switch: Account → Settings. Data stays English; `Txt` translates at draw time (`content/hi.ts`, `hiCatalog.ts`). Raw `<Text>`, placeholders and labels need `useT()`.
- Gopi Prem names are translated; gender reads गोपी / ग्वाला.
- The invoice and legal policy text are English only. Never pass translated text into them.
- Devanagari uses the system font (`hindiFont` in `theme.ts`) plus a trailing space in `Txt`, or Android drops the last word.
