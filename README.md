# Hustlers Mindset

A responsive, dependency-free storefront preview for G365 and Magik Lady, built around the six supplied product images.

## Local checks

Requires Node.js 22 or later. No dependencies or environment variables are required.

```sh
npm test
npm run check
npm run build
```

Serve `dist/` with a static web server to preview. Vercel builds `dist/` using the committed `vercel.json` configuration.

## Included

- Six product styles, collection filters, product details, and color switching.
- A saved-pieces bag persisted in localStorage, with a session-only fallback when storage is unavailable.
- Responsive layouts, native accessible modal dialogs, keyboard focus states, and reduced-motion support.

## Before opening for orders

This is a catalog preview, **not a transactional store**. Prices, sizes, inventory, payment processing, shipping, returns, and order fulfillment have not been supplied or connected. The bag saves styles only; it does not reserve stock or place orders. Add verified product information and a secure commerce integration before enabling checkout. No analytics, external APIs, accounts, or tracking are configured.

Images are provided project assets. Descriptions reflect the supplied imagery and do not claim unverified materials or technical specifications.
