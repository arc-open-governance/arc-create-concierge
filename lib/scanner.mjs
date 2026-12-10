import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const SKIP_DIRS = new Set(['node_modules', '.git', '.next', 'coverage']);

function stripTags(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function walkHtml(dir, rootDir, out = [], depth = 0, maxPages = 100) {
  if (depth > 4 || out.length >= maxPages || !existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (out.length >= maxPages) break;
    if (SKIP_DIRS.has(name) || name.startsWith('.')) continue;
    const full = join(dir, name);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      walkHtml(full, rootDir, out, depth + 1, maxPages);
    } else if (st.isFile() && extname(name).toLowerCase() === '.html') {
      out.push(full);
    }
  }
  return out;
}

export function extractPageMetadata(htmlText, relPath) {
  const cleanRel = relPath.replace(/\\/g, '/');
  const route = cleanRel === 'index.html'
    ? '/'
    : '/' + cleanRel.replace(/\/index\.html$/, '').replace(/\.html$/, '');

  const titleMatch = htmlText.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch = htmlText.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)
    || htmlText.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);

  const anchors = [];
  const headingRe = /<(h[1-3]|section)[^>]*\bid=["']([^"']+)["'][^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = headingRe.exec(htmlText)) !== null && anchors.length < 16) {
    const id = m[2].trim();
    const label = stripTags(m[3]).slice(0, 80) || id;
    if (id && !anchors.some((a) => a.id === id)) {
      anchors.push({ id, label });
    }
  }

  return {
    path: route,
    title: titleMatch ? stripTags(titleMatch[1]).slice(0, 120) : route,
    description: descMatch ? descMatch[1].trim().slice(0, 220) : '',
    anchors,
  };
}

/**
 * Generates a canonical arc-relational-web/1 manifest from a local HTML website directory.
 */
export function buildRelationalWebManifest({
  siteDir,
  siteName = 'Relational Website',
  origin = 'https://example.com',
  conciergeName = 'Site Concierge',
  industry = 'general',
} = {}) {
  const htmlFiles = walkHtml(siteDir, siteDir);
  const pages = htmlFiles.map((file) => {
    const html = readFileSync(file, 'utf8');
    return extractPageMetadata(html, relative(siteDir, file));
  });

  if (pages.length === 0) {
    pages.push({ path: '/', title: siteName, description: `${siteName} homepage`, anchors: [] });
  }

  const normalizedOrigin = origin.replace(/\/$/, '');
  return {
    schema: 'arc-relational-web/1',
    generatedAt: new Date().toISOString(),
    institution: {
      name: siteName,
      origin: normalizedOrigin,
      industry,
      conciergeIdentity: conciergeName,
      poweredBy: 'ARC Relational Web SDK',
    },
    contentManifest: {
      pageCount: pages.length,
      pages: pages.map((p) => ({
        path: p.path,
        title: p.title,
        description: p.description,
      })),
    },
    navigationGraph: {
      entryPoint: pages[0].path,
      routes: pages.map((p) => ({
        path: p.path,
        anchors: p.anchors,
      })),
    },
    compositionInstruments: [
      { id: 'focus-highlight', mode: 'read-only', description: 'Scroll to and highlight declared sections' },
      { id: 'guided-summary', mode: 'read-only', description: 'Summarize page content bound to declared routes' },
    ],
    actionRegistry: [
      { id: 'navigate', band: 'green', description: 'Navigate visitor between declared routes' },
      { id: 'focus-section', band: 'green', description: 'Scroll and highlight a declared anchor' },
      { id: 'submit-inquiry', band: 'red', description: 'Submit external form or inquiry (requires explicit consent)' },
    ],
    authorityManifest: {
      consequentialBand: 'red',
      requiresExplicitHumanApproval: true,
      protocol: 'GMAP',
      anonymousAccessRequired: true,
    },
    disclosureInterface: {
      mode: 'selective-purpose-bound',
      anonymousBrowsingDefault: true,
      requiredFields: [],
      optionalScopedFields: ['visitorPurpose', 'accessibilityPreference'],
      retentionPolicy: 'session-only-ephemeral',
      revocationSupported: true,
    },
    sessionContinuity: {
      crossPagePersistence: true,
      storage: 'client-session-storage',
    },
    evidenceReceipts: {
      hashAlgorithm: 'SHA-256',
      canonicalization: 'RFC-8785-JCS',
      emitsReceiptsForDisclosureAndActions: true,
    },
    accessibilityControls: {
      textModeSupported: true,
      manualBrowsingPreserved: true,
      keyboardNavigationShortcut: 'Cmd/Ctrl+K',
    },
  };
}

export function renderEmbedSnippet({ manifestPath = '/relational-web-manifest.json', sdkUrl = 'https://recursive-settlement.com/assets/arc-relational-web-sdk.js' } = {}) {
  return [
    `<script src="${sdkUrl}" defer></script>`,
    `<script>`,
    `  window.addEventListener('DOMContentLoaded', () => {`,
    `    window.ARCRelationalWeb?.init({ manifestUrl: '${manifestPath}' });`,
    `  });`,
    `</script>`,
  ].join('\n');
}
