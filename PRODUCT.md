# Product

<!-- impeccable:product-schema 1 -->

> Source: `Ayurvedic_Ecommerce_Claude_Code_Project_Brief.pdf` plus the owner's kickoff message. The owner asked to proceed on recommendations without an interview, so every line marked *(inferred)* comes from the brief alone and has not been confirmed.

## Platform

android

(Single Expo codebase also ships to iOS; Android is the primary demo device.)

## Stack

Brief-specified: Expo + React Native + TypeScript + Expo Router (mobile), NestJS + PostgreSQL/Prisma (API), Next.js (admin). Frontend is built first; backend follows.

## Users

Indian shoppers buying Ayurvedic medicine and wellness products on their phone, in English first (Hindi later). *(inferred)* Mostly repeat, need-led purchases (a known oil, churna, tea), plus browsing by wellness concern.

## Product Purpose

A new brand's own store for Ayurvedic wellness products: browse 20 concern/format categories, check delivery to a PIN code, see transparent GST and shipping before paying, pay via PhonePe (or a manually verified QR), and track the order.

## Positioning

A new brand, not a marketplace. It wins on trust and calm: honest pricing breakdowns, clear regulatory notices, no fabricated claims. *(inferred)*

## Capabilities and Constraints

- Catalogue: 20 categories, ~100 synthetic DEMO products; product records carry MRP, selling price, pack size, HSN/GST, ingredients, prescription/medical-supervision flags.
- Checkout: PIN-code serviceability, zone shipping (demo ₹40/₹60/₹90, free above ₹999), CGST/SGST vs IGST breakdown.
- Payments: PhonePe gateway; QR fallback stays "Pending verification" until an admin approves. Merchant QR not supplied yet.
- Orders: lifecycle timeline, shipment tracking, PDF invoice, WhatsApp notifications (mock mode until credentials exist).
- Currency INR; money in paise. Brand name, logo, colors, support details are configurable settings.

## Brand Commitments

- Name: **Ojasvya Care** (owner-supplied). Logo not yet supplied.
- Visual direction: modern, calm, sattvic (owner, 2026-12-01). Approved system: Tulsi & Kesar palette (tulsi green primary, kesar accent, herb-tinted white ground, chandan/haldi/kumkum/neel product stages), Hind headings with Mukta body, light mode, tulsi sprig as the single motif and animation herb. Rejected earlier: botanical green/cream/gold (boring), Pichwai lotus-pond (not sleek).

## Evidence on Hand

None real. No product photography, logo, reviews, GSTIN, address, support contacts or merchant QR. All catalogue content, ratings and reviews are synthetic and must be labelled DEMO / sample. Do not fabricate efficacy claims, certifications, approvals, dosage advice or manufacturers.

## Product Principles

1. Show the real price story: MRP, discount, GST, shipping, total — never hidden.
2. Honesty over persuasion: mock data and mock integrations are labelled as such.
3. Regulatory notices (prescription, medical supervision) are visible, not buried.
4. Calm and fast: a repeat buyer reaches cart in a few taps.

## Accessibility & Inclusion

Hindi-ready copy structure; legible at large system font sizes; 48dp touch targets. *(inferred)*
