// Rewrite deployment URLs in the Pages staging copy after validating the source site.
import fs from 'node:fs';
import path from 'node:path';

const {GITHUB_REPOSITORY: repo, SITE_URL, SITE_BASE_PATH = ''} = process.env;
if (!repo || !SITE_URL) throw new Error('Set GITHUB_REPOSITORY and SITE_URL before preparing Pages.');

const origin = SITE_URL.replace(/\/$/, '');
const base = SITE_BASE_PATH.replace(/\/$/, '');

function rewrite(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      rewrite(file);
      continue;
    }
    if (!/\.(?:html|js|css|xml|txt|webmanifest)$/.test(file)) continue;
    const source = fs.readFileSync(file, 'utf8');
    const deployed = source.replaceAll('https://sparestack.naishaldave.com', origin)
      .replaceAll('OWNER/sparestack', repo)
      .replace(/(\b(?:href|src|poster|srcset)="|"(?:src|start_url|scope|id)"\s*:\s*"|url\(["']?)\/(?!\/)/g, `$1${base}/`);
    if (deployed !== source) fs.writeFileSync(file, deployed);
  }
}

rewrite('site');
