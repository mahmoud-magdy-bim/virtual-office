/* ===== Supabase: real auth + data, plain fetch (no SDK, no CDN) ===== */
const SB_URL = String((typeof window !== 'undefined' && window.__VO_SB_URL__) || '').replace(/\/+$/, '');
const SB_KEY = String((typeof window !== 'undefined' && window.__VO_SB_KEY__) || '');
const SB_AUTH_STORE = 'vo.auth.v1';
const SB = { session:null, user:null, profile:null };

function sbOn() { return !!(SB_URL && SB_KEY); }
function sbq(v) { return encodeURIComponent(v); }

function sbLoadAuth() {
  try {
    const raw = localStorage.getItem(SB_AUTH_STORE);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (s && s.access_token) { SB.session = s; SB.user = s.user || null; }
  } catch (e) {}
}
function sbSaveAuth(s) {
  SB.session = s || null;
  SB.user = (s && s.user) || null;
  try { if (s) localStorage.setItem(SB_AUTH_STORE, JSON.stringify(s)); else localStorage.removeItem(SB_AUTH_STORE); } catch (e) {}
}
function sbClearAuth() {
  SB.session = null; SB.user = null; SB.profile = null;
  try { localStorage.removeItem(SB_AUTH_STORE); } catch (e) {}
}

async function sbRaw(path, opts) {
  const res = await fetch(SB_URL + path, opts || {});
  const txt = await res.text();
  let body = null;
  try { body = txt ? JSON.parse(txt) : null; } catch (e) { body = txt; }
  return { res, body };
}
function sbError(body, res) {
  const msg = (body && (body.msg || body.message || body.error_description || body.error)) || ('HTTP ' + res.status);
  const e = new Error(msg);
  e.status = res.status;
  e.body = body;
  return e;
}

/* ---- auth ---- */
async function sbAuthToken(grant, body) {
  const r = await sbRaw('/auth/v1/token?grant_type=' + grant, {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!r.res.ok) throw sbError(r.body, r.res);
  const d = r.body || {};
  sbSaveAuth({
    access_token: d.access_token,
    refresh_token: d.refresh_token,
    expires_at: Date.now() + ((d.expires_in || 3600) * 1000) - 60000,
    user: d.user || null
  });
  return d;
}
function sbSignIn(email, password) { return sbAuthToken('password', { email, password }); }
async function sbSignUp(email, password, fullName) {
  const r = await sbRaw('/auth/v1/signup', {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, data: { full_name: fullName || '' } })
  });
  if (!r.res.ok) throw sbError(r.body, r.res);
  const d = r.body || {};
  if (d.access_token) {
    sbSaveAuth({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + ((d.expires_in || 3600) * 1000) - 60000, user: d.user || null });
  }
  return d;
}
async function sbRecover(email) {
  const r = await sbRaw('/auth/v1/recover', {
    method: 'POST',
    headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  if (!r.res.ok) throw sbError(r.body, r.res);
  return true;
}
async function sbSignOutRemote() {
  if (!SB.session) return;
  try {
    await sbRaw('/auth/v1/logout', {
      method: 'POST',
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB.session.access_token, 'Content-Type': 'application/json' }
    });
  } catch (e) {}
}
async function sbEnsureToken() {
  if (!SB.session || !SB.session.access_token) throw new Error('not signed in');
  if (!SB.session.expires_at || Date.now() < SB.session.expires_at) return;
  if (!SB.session.refresh_token) throw new Error('session expired');
  await sbAuthToken('refresh_token', { refresh_token: SB.session.refresh_token });
}

/* ---- REST ---- */
async function sbRest(path, opts) {
  opts = opts || {};
  await sbEnsureToken();
  const send = () => {
    const headers = Object.assign({
      apikey: SB_KEY,
      Authorization: 'Bearer ' + SB.session.access_token,
      'Content-Type': 'application/json'
    }, opts.headers || {});
    return sbRaw(path, { method: opts.method || 'GET', headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) });
  };
  let r = await send();
  if (r.res.status === 401 && SB.session && SB.session.refresh_token) {
    await sbAuthToken('refresh_token', { refresh_token: SB.session.refresh_token });
    r = await send();
  }
  if (!r.res.ok) throw sbError(r.body, r.res);
  return r.body;
}
function sbSelect(table, query) { return sbRest('/rest/v1/' + table + (query ? '?' + query : '')); }
function sbInsert(table, rows) { return sbRest('/rest/v1/' + table, { method: 'POST', headers: { Prefer: 'return=minimal' }, body: rows }); }
function sbUpsert(table, rows, conflict) {
  return sbRest('/rest/v1/' + table + (conflict ? '?on_conflict=' + conflict : ''), {
    method: 'POST', headers: { Prefer: 'return=minimal,resolution=merge-duplicates' }, body: rows
  });
}
function sbPatch(table, query, patch) { return sbRest('/rest/v1/' + table + '?' + query, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: patch }); }
function sbDelete(table, query) { return sbRest('/rest/v1/' + table + '?' + query, { method: 'DELETE', headers: { Prefer: 'return=minimal' } }); }

/* ---- profile of the signed-in user ---- */
async function sbLoadProfile() {
  const uid = SB.user && SB.user.id;
  if (!uid) return null;
  const rows = await sbSelect('profiles', 'select=id,email,full_name,role,employee_id,project_ids,active&id=eq.' + sbq(uid));
  const p = (rows && rows[0]) || null;
  SB.profile = p;
  return p;
}
