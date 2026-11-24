# Market overlay: South Africa

Applies when the pack's market is South Africa. Commerce items apply only once the pack lists the capability as
implemented.

## All roles

- Currency is ZAR. Keep tax rates configurable, not hard-coded.
- Privacy law is POPIA: lawful basis and consent for marketing, an information officer contact, data-subject access and
  deletion, minimal PII retention. Flag legal conclusions for qualified review.
- Users are mobile-first and data-conscious: small JS bundles, compressed images, resilience on slow networks.
- Data residency: note when logs or personal data leave South Africa or the host.

## Commerce

- VAT-inclusive display (15%, Consumer Protection Act) with the seller's VAT number on tax invoices.
- CPA and ECTA: returns, supplier details, and order confirmation emails.
- Delivery: courier aggregators (Bob Go, The Courier Guy) and pickup points (Pargo, PUDO) quoted by postal code and
  weight.
- Payments: default to Yoco or Paystack, PayFast as an alternative. Verify PayFast ITN signatures, source IPs, and
  amount. Stripe does not onboard South African businesses directly; use it only if the human confirms a supported
  entity.
