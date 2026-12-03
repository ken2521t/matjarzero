import JSZip from 'jszip';
import type { StoreProject } from '../types/store';
import { compileStorefrontHtml, type CompileOptions } from './storeCompiler';

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadStandaloneHtml(
  store: StoreProject,
  options: CompileOptions
): void {
  const html = compileStorefrontHtml(store, options);
  const slug =
    store.nameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'storefront';
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  triggerBlobDownload(blob, `${slug}-index.html`);
}

export async function downloadDeployZipBundle(
  store: StoreProject,
  options: CompileOptions
): Promise<void> {
  const html = compileStorefrontHtml(store, options);
  const zip = new JSZip();

  zip.file('index.html', html);
  zip.file(
    'robots.txt',
    `User-agent: *\nAllow: /\n`
  );

  if (options.isPro && store.customDomain.trim()) {
    const cleanDomain = store.customDomain
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/.*$/, '');
    if (cleanDomain) {
      zip.file('CNAME', `${cleanDomain}\n`);
    }
  }

  const deployGuide = [
    `=== ${store.nameEn} / ${store.nameAr} ===`,
    `Built with MatjarZero — Zero Monthly Subscription Storefront`,
    ``,
    `HOW TO PUBLISH ONLINE FOR $0 FOREVER:`,
    `Option A — Netlify Drop (15 seconds, no account needed initially):`,
    `1. Unzip this folder.`,
    `2. Open https://app.netlify.com/drop and drag the extracted folder onto the page.`,
    `3. Your live HTTPS store link is ready immediately!`,
    ``,
    `Option B — GitHub Pages (Free forever):`,
    `1. Create a new public repository on GitHub (e.g. my-store).`,
    `2. Upload index.html (and CNAME if you set a custom domain).`,
    `3. Go to Settings -> Pages -> Deploy from branch (main / root) -> Save.`,
    `4. Share your live link and QR code with customers!`,
  ].join('\n');

  zip.file('DEPLOY-FREE-GUIDE.txt', deployGuide);

  const blob = await zip.generateAsync({ type: 'blob' });
  const slug =
    store.nameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'storefront';
  triggerBlobDownload(blob, `${slug}-github-pages-bundle.zip`);
}
