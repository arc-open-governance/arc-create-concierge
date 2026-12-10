# `@arc-open-governance/create-concierge`

Turn any static or web-framework site into a governed **ARC Relational Concierge** (`schema: arc-relational-web/1`) in 10 seconds.

```bash
npx @arc-open-governance/create-concierge \
  --dir ./dist \
  --name "Acme Industrial" \
  --origin https://acme-industrial.example \
  --concierge "Acme Technical Concierge" \
  --industry enterprise
```

Generates `relational-web-manifest.json` with all 9 declared ARC Relational Web SDK interface components, prints the 1-line SDK embed snippet, and pairs with `npx @arc-open-governance/check --register` to verify your concierge's Ed25519 identity on the ARC Public Exchange.
