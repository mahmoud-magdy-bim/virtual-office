import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const local = process.argv.includes('--local');

/* config from .env.local (never committed) */
const env = {};
if (existsSync('.env.local')) {
  readFileSync('.env.local', 'utf8').split('\n').forEach(line => {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  });
}
const sbUrl = env.SUPABASE_URL || '';
const sbKey = env.SUPABASE_PUBLISHABLE_KEY || '';
if (!local && (!sbUrl || !sbKey)) {
  console.error('build: SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are required in .env.local for a production build. Use --local for a test build.');
  process.exit(1);
}

const order = ['data.js','api.js','upload.js','core.js','icons.js','ui.js','views1.js','views2.js','views3.js','iso.js','office.js','villa.js','app.js'];
const js = order.map(f => `/* ==== ${f} ==== */\n` + readFileSync(`src/${f}`, 'utf8')).join('\n');
const css = readFileSync('src/styles.css', 'utf8');

const icon = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0E1A24"/><path d="M14 46V22l18-9 18 9v24" fill="none" stroke="#C6A15B" stroke-width="3.5"/><path d="M26 46V34h12v12" fill="none" stroke="#C6A15B" stroke-width="3.5"/></svg>`);

const config = local
  ? `<script>window.__VO_LOCAL__ = true;</script>`
  : `<script>window.__VO_SB_URL__ = ${JSON.stringify(sbUrl)}; window.__VO_SB_KEY__ = ${JSON.stringify(sbKey)};</script>`;

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0E1A24">
<title>المقر الافتراضي — 3D Virtual Architecture &amp; Engineering Office</title>
<meta name="description" content="تطبيق إدارة شركة هندسة معمارية واستشارات هندسية مع مقر افتراضي ثلاثي الأبعاد، مشروعات، مهام، رسومات تنفيذية، BIM، اجتماعات وعملاء.">
<link rel="icon" href="data:image/svg+xml,${icon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
${css}
</style>
</head>
<body>
<div id="app"></div>
<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"></script>
${config}
<script>
${js}
</script>
</body>
</html>
`;

mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
writeFileSync('/tmp/bundle.check.js', js);
console.log('built dist/index.html (' + (local ? 'LOCAL/TEST — no server config' : 'production — Supabase config injected') + ')', (html.length / 1024).toFixed(1) + ' KB');
