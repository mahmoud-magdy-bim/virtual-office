/* ===== Store, i18n, permissions ===== */
const S = {
  db: null,
  session: null,
  route: 'office',
  params: {},
  officeMode: 'iso',
  filter: {},
  storageOK: true
};

function uid(prefix) { return (prefix || 'id') + '-' + Math.random().toString(36).slice(2, 9); }

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return seedDB();
    const db = JSON.parse(raw);
    return migrate(db);
  } catch (e) {
    console.warn('storage read failed', e);
    S.storageOK = false;
    return seedDB();
  }
}

function migrate(db) {
  db.meta = db.meta || {};
  ['departments','employees','projects','tasks','drawings','meetings','crm','files','decisions','accounts','log'].forEach(k => { if (!Array.isArray(db[k])) db[k] = []; });
  db.bim = db.bim || { models:[], clashes:[], reviews:[], deliverables:[], issues:[] };
  ['models','clashes','reviews','deliverables','issues'].forEach(k => { if (!Array.isArray(db.bim[k])) db.bim[k] = []; });
  if (!Array.isArray(db.integrations) || !db.integrations.length) db.integrations = ENUM.integrations.map(i => ({ id:i.id, connected:false, note:'' }));
  if (!db.meta.villaSeeded && typeof villaSeedRecords === 'function') {
    const v = villaSeedRecords();
    if (!db.projects.some(x => x.id === v.project.id)) db.projects.push(v.project);
    if (!db.tasks.some(x => x.id === v.tasks[0].id)) db.tasks.push.apply(db.tasks, v.tasks);
    if (!db.drawings.some(x => x.id === v.drawings[0].id)) db.drawings.push.apply(db.drawings, v.drawings);
    if (!db.files.some(x => x.id === v.files[0].id)) db.files.push.apply(db.files, v.files);
    db.meta.villaSeeded = true;
  }
  if (!db.meta.lang) db.meta.lang = 'ar';
  if (!db.meta.theme) db.meta.theme = 'light';
  return db;
}

function saveDB() {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(S.db));
    S.storageOK = true;
  } catch (e) {
    S.storageOK = false;
    toast(t('تعذر الحفظ في المتصفح — المساحة ممتلئة؟', 'Could not save in this browser — storage full?'), 'bad');
  }
}

function log(action, detail) {
  S.db.log.unshift({ at: new Date().toISOString(), actor: (S.session && S.session.name) || 'System', action, detail });
  S.db.log = S.db.log.slice(0, 400);
}

/* i18n */
function t(ar, en) { return (S.db && S.db.meta.lang === 'en') ? en : ar; }
function lang() { return S.db ? S.db.meta.lang : 'ar'; }
function isRTL() { return lang() === 'ar'; }
function label(enumName, key) {
  const e = ENUM[enumName] && ENUM[enumName][key];
  if (!e) return key || '';
  return lang() === 'en' ? (e.en || e.ar) : (e.ar || e.en);
}
function enumBadge(enumName, key) {
  const e = ENUM[enumName] && ENUM[enumName][key];
  if (!e) return h('span', { class:'badge' }, key || '—');
  return h('span', { class:'badge ' + (e.c || '') }, lang() === 'en' ? e.en : e.ar);
}
function nameOf(obj) {
  if (!obj) return '—';
  if (obj.nameAr || obj.nameEn) return lang() === 'en' ? (obj.nameEn || obj.nameAr) : (obj.nameAr || obj.nameEn);
  if (obj.titleAr || obj.titleEn) return lang() === 'en' ? (obj.titleEn || obj.titleAr) : (obj.titleAr || obj.titleEn);
  return obj.name || '—';
}
function empName(id) { const e = get('employees', id); return e ? e.name : '—'; }
function deptName(id) { const d = get('departments', id); return d ? nameOf(d) : '—'; }
function projName(id) { const p = get('projects', id); return p ? p.name : '—'; }

function get(coll, id) { return (S.db[coll] || []).find(x => x.id === id); }
function all(coll) { return S.db[coll] || []; }
function insert(coll, obj, actionName) {
  obj.id = obj.id || uid(coll.slice(0, 3));
  S.db[coll].unshift(obj);
  log(actionName || ('create:' + coll), obj.name || obj.title || obj.titleAr || obj.id);
  saveDB();
  return obj;
}
function update(coll, id, patch, actionName) {
  const item = get(coll, id);
  if (!item) return null;
  Object.assign(item, patch);
  item.updatedAt = new Date().toISOString();
  log(actionName || ('update:' + coll), (item.name || item.title || item.titleAr || item.id));
  saveDB();
  return item;
}
function remove(coll, id, actionName) {
  const i = S.db[coll].findIndex(x => x.id === id);
  if (i < 0) return;
  const [item] = S.db[coll].splice(i, 1);
  log(actionName || ('delete:' + coll), (item.name || item.title || item.titleAr || item.id));
  saveDB();
}

/* BIM sub-collections */
function bimList(coll) { return (S.db.bim[coll] = S.db.bim[coll] || []); }
function insertBim(coll, obj) {
  obj.id = obj.id || uid(coll.slice(0, 2));
  bimList(coll).unshift(obj);
  log('create:bim.' + coll, obj.name || obj.title || obj.id);
  saveDB();
  return obj;
}
function removeBim(coll, id) {
  const arr = bimList(coll);
  const i = arr.findIndex(x => x.id === id);
  if (i >= 0) { const [it] = arr.splice(i, 1); log('delete:bim.' + coll, it.name || it.title || it.id); saveDB(); }
}

/* permissions */
const ROLE_RANK = { owner:5, pm:4, dept_manager:3, engineer:2, client:1 };
function role() { return (S.session && S.session.role) || 'owner'; }
function isClient() { return role() === 'client'; }
function clientProjectId() {
  if (!isClient()) return '';
  const acc = all('accounts').find(a => a.id === (S.session && S.session.accountId));
  return (S.session && S.session.projectId) || (acc && acc.projectId) || '';
}
function visible(rows) {
  if (!isClient()) return rows;
  const pid = clientProjectId();
  return rows.filter(r => r.projectId === pid);
}
function can(what) {
  const r = role();
  if (r === 'owner') return true;
  switch (what) {
    case 'company': return false;
    case 'employees': return false;
    case 'departments': return false;
    case 'settings': return false;
    case 'integrations': return false;
    case 'accounts': return false;
    case 'projects': return r === 'pm';
    case 'tasks': return r === 'pm' || r === 'dept_manager' || r === 'engineer';
    case 'drawings': return r === 'pm' || r === 'dept_manager' || r === 'engineer';
    case 'bim': return r === 'pm' || r === 'dept_manager' || r === 'engineer';
    case 'meetings': return r === 'pm' || r === 'dept_manager';
    case 'crm': return r === 'pm';
    case 'files': return r === 'pm' || r === 'dept_manager' || r === 'engineer';
    case 'decisions': return r === 'pm';
    default: return false;
  }
}
function myEmployee() {
  if (!S.session || !S.session.employeeId) return null;
  return get('employees', S.session.employeeId);
}

/* demo cleanup */
function clearDemo() {
  const demoOf = (arr) => arr.filter(x => !x.isDemo);
  S.db.employees = demoOf(S.db.employees);
  S.db.projects = demoOf(S.db.projects);
  S.db.tasks = demoOf(S.db.tasks);
  S.db.drawings = demoOf(S.db.drawings);
  S.db.meetings = demoOf(S.db.meetings);
  S.db.crm = demoOf(S.db.crm);
  S.db.files = demoOf(S.db.files);
  S.db.decisions = demoOf(S.db.decisions);
  Object.keys(S.db.bim).forEach(k => { S.db.bim[k] = demoOf(S.db.bim[k]); });
  S.db.departments = S.db.departments.filter(d => !d.isDemo);
  S.db.meta.demo = false;
  log('clearDemo', 'Demo records removed');
  saveDB();
}
function resetAll() {
  S.db = seedDB();
  saveDB();
}

/* stats */
function taskStats() {
  const today = todayISO();
  const tasks = all('tasks');
  const open = tasks.filter(x => x.status !== 'done');
  return {
    total: tasks.length,
    overdue: open.filter(x => x.deadline && x.deadline < today).length,
    dueToday: open.filter(x => x.deadline === today).length,
    review: tasks.filter(x => x.status === 'review').length,
    inprogress: tasks.filter(x => x.status === 'inprogress').length,
    done: tasks.filter(x => x.status === 'done').length,
    atrisk: all('projects').filter(p => p.status === 'atrisk' || (p.end && p.end < today && p.status !== 'done')).length,
    decisions: all('decisions').filter(d => d.status === 'pending').length,
    drawingsOpen: all('drawings').filter(d => !['approved','approvedcomments'].includes(d.status)).length,
    clashesOpen: S.db.bim.clashes.filter(c => c.status !== 'closed').length,
    leads: all('crm').filter(c => !['won','lost'].includes(c.stage)).length
  };
}
function deptProgress() {
  return all('departments').map(d => {
    const ts = all('tasks').filter(x => x.deptId === d.id);
    const done = ts.filter(x => x.status === 'done').length;
    return { dept:d, count: ts.length, done, pct: ts.length ? Math.round(done / ts.length * 100) : 0 };
  });
}
function projectProgress(p) {
  if (Array.isArray(p.phases) && p.phases.length) {
    const total = p.phases.reduce((a, ph) => a + (ph.progress || 0), 0);
    return Math.round(total / p.phases.length);
  }
  return p.progress || 0;
}
function daysLeft(dateISO) {
  if (!dateISO) return null;
  const d = new Date(dateISO + 'T00:00:00');
  const now = new Date(); now.setHours(0,0,0,0);
  return Math.round((d - now) / 86400000);
}
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso.length <= 10 ? iso + 'T00:00:00' : iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(lang() === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day:'2-digit', month:'short', year:'numeric' });
}
function fmtDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleString(lang() === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
}
function initials(name) {
  const parts = String(name || '').replace(/^(م\.|أ\.|د\.)\s*/, '').split(/\s+/).filter(Boolean);
  return (parts[0] || '?').slice(0, 1) + (parts[1] ? parts[1].slice(0, 1) : '');
}
function colorFor(seed) {
  const palette = ['#1F4E79','#2E6B4F','#7A4E9E','#9E5B2E','#8A6D1F','#9E3B4B','#2B5F6B','#4B3A5C'];
  let n = 0; for (const ch of String(seed || '')) n += ch.charCodeAt(0);
  return palette[n % palette.length];
}
