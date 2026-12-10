#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { buildRelationalWebManifest, renderEmbedSnippet } from '../lib/scanner.mjs';

function parseArgs(argv) {
  const opts = {
    dir: process.cwd(),
    name: basename(process.cwd()) || 'My Site',
    origin: 'https://example.com',
    concierge: 'Site Concierge',
    industry: 'general',
    out: null,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--dir' && argv[i + 1]) opts.dir = resolve(argv[++i]);
    else if (a === '--name' && argv[i + 1]) opts.name = argv[++i];
    else if (a === '--origin' && argv[i + 1]) opts.origin = argv[++i];
    else if (a === '--concierge' && argv[i + 1]) opts.concierge = argv[++i];
    else if (a === '--industry' && argv[i + 1]) opts.industry = argv[++i];
    else if (a === '--out' && argv[i + 1]) opts.out = resolve(argv[++i]);
  }
  if (!opts.out) opts.out = join(opts.dir, 'relational-web-manifest.json');
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(`@arc-open-governance/create-concierge — Turn any website into a Relational Concierge

Usage:
  npx @arc-open-governance/create-concierge --dir ./dist --name "Acme" --origin https://acme.com

Options:
  --dir <path>         Website HTML directory to scan (default: cwd)
  --name <name>        Institution or website name
  --origin <url>       Public website origin URL
  --concierge <name>   Concierge identity name (default: "Site Concierge")
  --industry <tag>     Industry profile (financial, retail, travel, education, museum, enterprise, general)
  --out <path>         Manifest output path (default: <dir>/relational-web-manifest.json)
  --json               Output machine-readable JSON
  -h, --help           Show help
`);
    process.exit(0);
  }

  const manifest = buildRelationalWebManifest({
    siteDir: opts.dir,
    siteName: opts.name,
    origin: opts.origin,
    conciergeName: opts.concierge,
    industry: opts.industry,
  });

  mkdirSync(dirname(opts.out), { recursive: true });
  writeFileSync(opts.out, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  const embed = renderEmbedSnippet();

  if (opts.json) {
    console.log(JSON.stringify({ manifestPath: opts.out, pageCount: manifest.contentManifest.pageCount, manifest, embed }, null, 2));
  } else {
    console.log(`\nΛRC RELATIONAL CONCIERGE FACTORY`);
    console.log(`  Site:      ${manifest.institution.name} (${manifest.institution.origin})`);
    console.log(`  Concierge: ${manifest.institution.conciergeIdentity}`);
    console.log(`  Pages:     ${manifest.contentManifest.pageCount} routes discovered`);
    console.log(`  Manifest:  ${opts.out} (schema: ${manifest.schema})`);
    console.log(`\nPaste before </body>:\n\n${embed}\n`);
    console.log(`Next step — register your site's concierge identity on the ARC Exchange:`);
    console.log(`  npx @arc-open-governance/check --agent "${manifest.institution.name}" --register\n`);
  }
}

main();
