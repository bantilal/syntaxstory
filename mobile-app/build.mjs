// Bundles the app into www/. It reuses the website's tool components from ../src.
import { build, context } from 'esbuild';
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '../src');
const www = path.join(here, 'www');
const require = createRequire(import.meta.url);
const serve = process.argv.includes('--serve');

// Website-only parts that the app replaces.
const SHIMS = { 'next/link': 'shims/link.tsx', '@/components/site/GenerateAd': 'shims/generate-ad.tsx' };
const resolveFile = (base) => ['', '.ts', '.tsx', '.js', '/index.ts', '/index.tsx'].map((x) => base + x).find((f) => existsSync(f) && /\.\w+$/.test(f));
const alias = {
  name: 'alias',
  setup(b) {
    b.onResolve({ filter: /^(next\/link|@\/components\/site\/GenerateAd)$/ }, (a) => ({ path: path.join(here, 'src', SHIMS[a.path]) }));
    b.onResolve({ filter: /^@\// }, (a) => ({ path: resolveFile(path.join(site, a.path.slice(2))) }));
  },
};

rmSync(www, { recursive: true, force: true });
mkdirSync(path.join(www, 'pdfjs-dist/build'), { recursive: true });
cpSync(path.join(here, 'src/index.html'), path.join(www, 'index.html'));
// PDF to image needs its worker as a separate file. It is renamed to .js because Android's local server
// (like many servers) does not send .mjs files as scripts.
cpSync(require.resolve('pdfjs-dist/build/pdf.worker.min.mjs'), path.join(www, 'pdfjs-dist/build/pdf.worker.min.js'));

const workerName = {
  name: 'worker-name',
  setup(b) {
    b.onLoad({ filter: /PdfToImageTool\.tsx$/ }, async (a) => ({ contents: (await readFile(a.path, 'utf8')).replace('pdf.worker.min.mjs', 'pdf.worker.min.js'), loader: 'tsx' }));
  },
};

const options = {
  entryPoints: { app: path.join(here, 'src/main.tsx') },
  outdir: www, bundle: true, splitting: true, format: 'esm', target: 'es2022', jsx: 'automatic',
  minify: !serve, plugins: [alias, workerName], loader: { '.woff2': 'file' }, assetNames: 'assets/[name]',
  define: { 'process.env.NODE_ENV': serve ? '"development"' : '"production"' }, logLevel: 'warning',
};

if (serve) {
  const ctx = await context(options);
  await ctx.watch();
  await ctx.serve({ servedir: www, host: '127.0.0.1', port: 3103 });
  console.log('App preview on http://127.0.0.1:3103');
} else {
  await build(options);
  console.log('Built into', www);
}
