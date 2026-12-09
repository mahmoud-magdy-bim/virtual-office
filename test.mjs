import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = readFileSync('dist/index.html', 'utf8').replace(/<script src="https:\/\/cdn[^>]+><\/script>/, '');

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.stack || e.message)));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));

const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.com/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener(){}, removeListener(){} })); } });
const { window } = dom;
window.addEventListener('error', e => errors.push('window.onerror: ' + e.message));
const ev = (code) => window.eval(code);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function assert(cond, msg) { if (!cond) { errors.push('ASSERT FAILED: ' + msg); console.log('FAIL ' + msg); } else console.log('ok   ' + msg); }
function text() { const v = window.document.querySelector('.view'); return (v || window.document.body).textContent; }
function q(sel) { return window.document.querySelector(sel); }
function qa(sel) { return [...window.document.querySelectorAll(sel)]; }

await sleep(120);
assert(q('.auth-card'), 'login screen renders');
assert(q('.auth-card input[type="password"]') && q('.auth-card input[type="email"]'), 'login screen has email + password fields');
assert(!/1234/.test(text()), 'no demo PIN on the login screen');

// sign in as owner
ev(`S.session = { accountId:'acc-owner', name:'Mahmoud (Owner)', role:'owner', employeeId:'', projectId:'' }; saveSession(); render();`);
await sleep(80);
assert(q('.sidebar'), 'shell renders after sign-in');
assert(qa('.nav a').length >= 11, 'nav has all sections: ' + qa('.nav a').length);

// visit every route
for (const r of ['office','dashboard','employees','departments','projects','tasks','drawings','bim','meetings','crm','files','settings']) {
  ev(`go('${r}')`);
  await sleep(60);
  const len = text().length;
  assert(len > 80, `route ${r} rendered (${len} chars)`);
}
await sleep(120);
ev(`go('office')`); await sleep(120);
assert(text().includes('مخطط') || q('.office-shell'), 'office view renders');
ev(`go('project', { id:'prj-1' })`); await sleep(80);
assert(text().includes('فيلا الياسمين'), 'project detail renders');

// --- spec test scenario ---
// 1 add architect
ev(`go('employees')`); await sleep(60);
ev(`openEmployeeForm(null)`); await sleep(40);
assert(q('.modal'), 'employee form opens');
q('#f_name').value = 'م. تجريبي محمد';
q('#f_titleAr').value = 'مهندس معماري';
q('#f_titleEn').value = 'Architect';
q('#f_deptId').value = 'dep-arch';
const empBtns = qa('.modal .mft button'); empBtns[empBtns.length - 1].click();
await sleep(60);
const newEmp = ev(`all('employees').find(e => e.name === 'م. تجريبي محمد')`);
assert(!!newEmp, 'employee created');

// 2 move to technical office
ev(`update('employees', '${newEmp.id}', { deptId:'dep-tech' })`);
assert(ev(`get('employees','${newEmp.id}').deptId`) === 'dep-tech', 'employee assigned to Technical Office');

// 3 create villa project
ev(`openProjectForm(null)`); await sleep(40);
q('#f_name').value = 'فيلا اختبار — 2026';
q('#f_client').value = 'عميل اختبار';
q('#f_location').value = '6 أكتوبر';
q('#f_type').value = 'villa';
q('#f_managerId').value = 'emp-2';
q('#f_status').value = 'planning';
const pBtns = qa('.modal .mft button'); pBtns[pBtns.length - 1].click();
await sleep(60);
const newProj = ev(`all('projects').find(p => p.name === 'فيلا اختبار — 2026')`);
assert(!!newProj, 'project created');

// 4 create shop drawing task assigned to the new engineer, with deadline
ev(`openTaskForm(null, { projectId:'${newProj.id}', deptId:'dep-tech', assigneeId:'${newEmp.id}' })`); await sleep(40);
q('#f_title').value = 'شوب دروينج — دور أرضي';
q('#f_deadline').value = ev(`todayISO(5)`);
q('#f_deliverable').value = 'A-101';
const tBtns = qa('.modal .mft button'); tBtns[tBtns.length - 1].click();
await sleep(60);
const newTask = ev(`all('tasks').find(t => t.title === 'شوب دروينج — دور أرضي')`);
assert(!!newTask && newTask.assigneeId === newEmp.id && !!newTask.deadline, 'task created, assigned, deadline set');

// 5 status to In Progress
ev(`update('tasks', '${newTask.id}', { status:'inprogress' })`);
assert(ev(`get('tasks','${newTask.id}').status`) === 'inprogress', 'task status In Progress');

// 6 handover to internal review (records reviewer)
ev(`openHandover('${newTask.id}')`); await sleep(40);
q('#f_toDept').value = 'dep-tech';
q('#f_toId').value = 'emp-5';
q('#f_note').value = 'تسليم للمراجعة الداخلية';
const hBtns = qa('.modal .mft button'); hBtns[hBtns.length - 1].click();
await sleep(60);
const hv = ev(`get('tasks','${newTask.id}').handovers`);
assert(hv.length === 1 && hv[0].toId === 'emp-5' && hv[0].at, 'handover recorded with reviewer and timestamp');

// 7 drawing to Internal Review
ev(`go('drawings')`); await sleep(60);
ev(`openDrawingForm(null, { projectId:'${newProj.id}' })`); await sleep(40);
q('#f_number').value = 'A-900';
q('#f_titleAr').value = 'رسمة اختبار';
q('#f_projectId').value = newProj.id;
q('#f_engineerId').value = newEmp.id;
q('#f_deptId').value = 'dep-tech';
q('#f_status').value = 'internal';
q('#f_approvedBy').value = 'م. طارق عبد العزيز';
const dBtns = qa('.modal .mft button'); dBtns[dBtns.length - 1].click();
await sleep(60);
const drw = ev(`all('drawings').find(d => d.number === 'A-900')`);
assert(!!drw && drw.status === 'internal', 'drawing created in Internal Review');
assert(ev(`get('drawings','${drw.id}').revisions.length`) >= 1, 'drawing revision history seeded');

// 8 persistence: re-read from localStorage in a fresh JSDOM with the same storage
const raw = window.localStorage.getItem('vo.db.v1');
assert(!!raw && JSON.parse(raw).employees.some(e => e.name === 'م. تجريبي محمد'), 'data written to localStorage');
const dom2 = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.com/', virtualConsole: vc });
dom2.window.localStorage.setItem('vo.db.v1', raw);
dom2.window.localStorage.setItem('vo.session.v1', window.localStorage.getItem('vo.session.v1'));
dom2.window.eval('S.db = loadDB(); loadSession(); render();');
await sleep(80);
assert(dom2.window.eval(`all('employees').some(e => e.name === 'م. تجريبي محمد')`), 'data survives reload in a fresh document');

// 9 English + RTL flip
ev(`S.db.meta.lang = 'en'; saveDB(); render();`); await sleep(60);
assert(window.document.documentElement.dir === 'ltr', 'switches to LTR in English');
ev(`S.db.meta.lang = 'ar'; saveDB(); render();`); await sleep(60);
assert(window.document.documentElement.dir === 'rtl', 'switches back to RTL in Arabic');
ev(`S.db.meta.theme = 'dark'; saveDB(); applyTheme();`);
assert(window.document.documentElement.dataset.theme === 'dark', 'dark theme applies');

// 10 roles
ev(`S.session = { accountId:'acc-client', name:'Client', role:'client', projectIds:['prj-1'] }; saveSession(); go('projects');`);
await sleep(60);
assert(text().includes('فيلا الياسمين') && !text().includes('مول داون تاون'), 'client sees only their project');
ev(`S.session = { accountId:'acc-owner', name:'Owner', role:'owner' }; saveSession(); go('settings');`); await sleep(60);
assert(text().includes('localStorage'), 'settings states the storage backend');

// 11 the sheet set is one set: B-101 index, sheet builder and data.js agree
ev(`S.session = { accountId:'acc-owner', name:'Owner', role:'owner' }; saveSession();`);
const ids = ev(`VILLA.sheets().map(s => s.id).join(',')`);
const idxIds = ev(`VILLA.sheetIndex().map(r => r[0]).join(',')`);
assert(ids === idxIds, 'B-101 sheet index lists the same sheets the app builds');
const defIds = ev(`S.db.drawings.filter(d => d.projectId === 'prj-villa').map(d => d.sheetId).join(',')`);
assert(defIds === ids, 'project sheet register matches the built set');

console.log('\nERRORS:', errors.length);
errors.slice(0, 20).forEach(e => console.log('- ' + e));
process.exit(errors.length ? 1 : 0);
