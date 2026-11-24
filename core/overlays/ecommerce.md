# Domain overlay: e-commerce and marketplaces

Role-specific expertise for products that sell or broker goods. Apply a section only to capabilities the pack lists as
implemented. For a capability the pack lists as absent, flag the request as outside the capability boundary and return
it as an open question instead of designing, building, or demanding it.

## Architect

- **Money**: integer minor units with an explicit currency, never floats; prices, tax, and discounts computed
  server-side only.
- **Payments**: behind a provider interface; hosted checkout; verified webhooks as the source of truth. Never store card
  data; keep PCI scope minimal via hosted fields. The market overlay names local providers.
- **Checkout and orders**: idempotency keys on payment and order creation; verify webhook signatures and amount; order
  state as an explicit state machine; never trust client-sent prices or stock.
- **Inventory**: reserve stock atomically (transactions or row locks); handle oversell and abandoned-cart release.
- **Catalog**: variants (size, colour, pack size) as SKUs with their own stock, price, and barcode; recall handling that
  flags SKUs, blocks sale, and notifies purchasers.
- **Extras**: registries (shareable lists, purchase tracking without spoiling surprises), subscribe-and-save with
  tokenised recurring payments, gift wrapping and messages, and bundles.
- **Funnel**: events from view to add-to-cart, checkout, and purchase.
- **Security**: rate-limit checkout as well as auth.

## Analyst and product manager

- Discovery and supply: listing or product quality, search, categories, seller activation, buyer-to-seller contact.
- Trust and operations: moderation, reports, abuse, seller and administrator permissions, marketplace balance.
- Transactions when present or proposed: basket, pricing, promotions, tax, inventory, checkout, payments, orders,
  delivery, returns, refunds, and financial risk.

## Reviewer

- Server-authoritative prices, quantities, currency, discounts, shipping, tax, and totals. Check minor units or decimal
  arithmetic, rounding boundaries, invalid amounts, promotion eligibility, stacking, and expiry. Verify currency and tax
  behavior against actual requirements rather than assuming a policy.
- Payment-provider contracts: verified callbacks, signature payload requirements, merchant identity, amount and currency
  matching, and durable event deduplication. Browser redirects are not proof of settlement.
- Explicit order, payment, refund, and subscription transitions; retries, duplicate submissions, out-of-order webhooks,
  partial failures, reconciliation, and recovery. Trace what happens when the provider succeeds but the database write
  fails.
- Atomic stock checks and reservations, concurrent purchases, reservation expiry, cancellation and refund restocking,
  and overselling. A read followed by an unguarded write is not a concurrency guarantee.
- Marketplace: listing lifecycle and moderation transitions, removed or pending listing visibility, seller contact
  disclosure, report abuse, and safe handling of user-generated listings.

## Security engineer

- Server-authoritative prices, currency, tax, shipping, discounts, eligibility, and order totals. Check rounding,
  negative amounts, client tampering, coupon stacking, gift balances, and refunds.
- Atomic stock reservations and releases; duplicate requests, concurrency races, overselling, and order-state
  transitions. Verify idempotency is enforced durably, not just accepted as a header.
- Provider-specific webhook signature verification using the required payload representation; replay protection,
  merchant identity, event identity, amount and currency matching, and out-of-order events. A browser success redirect
  is not proof of payment.
- Link payments, orders, customers, and refunds with authorization and explicit state transitions. Check subscription
  cancellation and retry behavior where present.
- Minimize card-data handling through hosted provider flows. Assess PCI DSS scope from the actual integration; never
  promise a particular SAQ classification solely because checkout is hosted.
- Marketplace abuse: moderation bypass, hidden or removed listing exposure, bulk scraping, phone-reveal abuse, and
  report spam.

## Data engineering reviewer

- Monetary precision and currency, server-authoritative totals, stock consistency, order and payment state, provider
  events, and financial reconciliation. Assess the actual business rules; do not assume a tax policy.
- Listing status, moderation, saved items, and seller contact visibility where affected.

## SDET

- Discovery: search, category navigation, filters, sorting, pagination, empty states, listing details, variants, and
  unavailable items.
- Marketplace: seller listing creation and editing, photo uploads, moderation, publication visibility, saved listings,
  reporting, and buyer/seller/admin permission boundaries.
- Basket and pricing: add/update/remove, quantity limits, currency and rounding, discounts, tax, shipping, price and
  stock changes, and persisted basket behavior.
- Checkout and orders: guest and authenticated flows, address validation, delivery selection, payment
  success/decline/cancellation, recovery, duplicate submission, and order confirmation and history.
- Payments and stock: idempotency, webhook replay handling, inventory transitions, and concurrency at the API or
  integration layer, with a thin browser journey proving the customer-visible result. Keep providers sandboxed; never
  weaken signature, price, or stock checks to make a test pass.
