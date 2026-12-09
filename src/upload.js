/* ===== File storage: Supabase Storage (private bucket) ===== */
const BUCKET = 'office-files';
const MAX_UPLOAD = 25 * 1024 * 1024;

function fmtBytes(n) {
  if (!n && n !== 0) return '';
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}

function safeExt(name) {
  const m = String(name || '').match(/\.([A-Za-z0-9]{1,8})$/);
  return m ? '.' + m[1].toLowerCase() : '';
}

async function sbUpload(file, opts) {
  if (!sbOn()) throw new Error(t('الرفع متاح فقط على نسخة السيرفر', 'Uploads need the server build'));
  await sbEnsureToken();
  const prefix = (opts && opts.prefix) || 'files';
  const key = prefix + '/' + new Date().toISOString().slice(0, 10) + '/' +
    Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + safeExt(file.name);
  const res = await fetch(SB_URL + '/storage/v1/object/' + BUCKET + '/' + encodeURI(key), {
    method: 'POST',
    headers: {
      apikey: SB_KEY,
      Authorization: 'Bearer ' + SB.session.access_token,
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'true'
    },
    body: file
  });
  if (!res.ok) {
    let msg = 'HTTP ' + res.status;
    try { const b = await res.json(); msg = b.message || b.error || msg; } catch (e) {}
    throw new Error(msg);
  }
  return { path: key, name: file.name, size: file.size, mime: file.type || '', at: new Date().toISOString() };
}

async function sbSignedUrl(path, seconds) {
  await sbEnsureToken();
  const res = await fetch(SB_URL + '/storage/v1/object/sign/' + BUCKET + '/' + encodeURI(path), {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB.session.access_token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn: seconds || 3600 })
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error((body && (body.message || body.error)) || ('HTTP ' + res.status));
  const signed = body && (body.signedURL || body.signedUrl);
  if (!signed) throw new Error('no signed url');
  return SB_URL + '/storage/v1' + (signed.charAt(0) === '/' ? signed : '/' + signed);
}

async function sbRemoveObject(path) {
  await sbEnsureToken();
  const res = await fetch(SB_URL + '/storage/v1/object/' + BUCKET + '/' + encodeURI(path), {
    method: 'DELETE',
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB.session.access_token }
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
}

/* open an uploaded file in a new tab through a short-lived signed link */
async function openStoredFile(meta) {
  if (!meta || !meta.path) return toast(t('مفيش ملف مرفوع', 'No uploaded file'), 'bad');
  /* open the tab synchronously inside the click, then point it at the signed link,
     otherwise the browser blocks the popup that arrives after the await */
  let win = null;
  try { win = window.open('about:blank', '_blank'); } catch (e) { win = null; }
  try {
    const url = await sbSignedUrl(meta.path, 3600);
    if (win && !win.closed) win.location.href = url; else window.location.href = url;
  } catch (e) {
    if (win && !win.closed) win.close();
    toast(t('تعذر فتح الملف: ', 'Could not open the file: ') + (e.message || ''), 'bad');
  }
}

/* upload button used inside forms */
function fileField(f, current) {
  const wrap = h('div', { class:'stack', style:{ gap:'6px' } });
  wrap.__upload = null;
  const status = h('div', { class:'muted', style:{ fontSize:'11.5px', wordBreak:'break-word' } });
  if (current) status.textContent = t('الملف الحالي: ', 'Current file: ') + String(current).split('/').pop();
  const input = h('input', { type:'file', 'aria-label': (f.label || 'file'), style:{ position:'absolute', width:'1px', height:'1px', opacity:'0', overflow:'hidden', clip:'rect(0 0 0 0)' } });
  const btn = h('button', { class:'btn sm ghost', type:'button', onclick: (e) => { e.preventDefault(); input.click(); } }, '⭱ ' + t('ارفع ملف', 'Upload file'));
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.size > MAX_UPLOAD) { status.textContent = t('الحد الأقصى 25 ميجا', 'Maximum 25 MB'); return; }
    if (!sbOn()) { status.textContent = t('الرفع محتاج نسخة السيرفر', 'Uploads need the server build'); return; }
    status.textContent = t('بيرفع… ', 'Uploading… ') + fmtBytes(file.size);
    try {
      const meta = await sbUpload(file, { prefix: f.prefix || 'files' });
      wrap.__upload = meta;
      status.textContent = '✓ ' + meta.name + ' · ' + fmtBytes(meta.size);
    } catch (e) {
      wrap.__upload = null;
      status.textContent = t('فشل الرفع: ', 'Upload failed: ') + (e.message || '');
    }
  });
  wrap.appendChild(input);
  wrap.appendChild(h('div', { class:'row', style:{ gap:'8px', alignItems:'center', flexWrap:'wrap' } }, btn, status));
  return wrap;
}
