# `@arc-open-governance/create-concierge`

Turn any static or web-framework site into a governed **ARC Relational Concierge** (`schema: arc-relational-web/1`) in 10 seconds.

This package is **not published to npm** (`@arc-open-governance/create-concierge` returns 404 on the npm registry), so run it from a clone. Requires Node.js 20 or newer.

```bash
git clone https://github.com/arc-open-governance/arc-create-concierge
node arc-create-concierge/bin/create-concierge.mjs \
  --dir ./dist \
  --name "Acme Industrial" \
  --origin https://acme-industrial.example \
  --concierge "Acme Technical Concierge" \
  --industry enterprise
```

Generates `relational-web-manifest.json` with all 9 declared ARC Relational Web SDK interface components, prints the 1-line SDK embed snippet, and pairs with [`arc-check`](https://github.com/arc-open-governance/arc-check) (`--register`, also run from a clone, since it is not on npm either) to verify your concierge's Ed25519 identity on the ARC Public Exchange.
