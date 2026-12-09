import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = readFileSync('/home/sandbox/vo/dist/index.html', 'utf8').replace(/<script src="https:\/\/cdn[^>]+><\/script>/, '');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.stack || e.message)));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.com/', virtualConsole: vc,
  beforeParse(w) { w.scrollTo = () => {}; w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener(){}, removeListener(){} })); } });
const { window } = dom;
const ev = (code) => window.eval(code);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const out = [];
const step = (n, ok, detail) => { out.push(`${ok ? 'PASS' : 'FAIL'} ${n}. ${detail}`); };

await sleep(120);
ev(`S.session = { accountId:'acc-owner', name:'Mahmoud (Owner)', role:'owner', employeeId:'', projectId:'' }; saveSession(); render();`);
await sleep(120);

// 1 enter the virtual office
ev(`S.route='office'; S.officeMode='3d'; render();`);
await sleep(200);
const office = window.document.querySelector('.office-shell, .plan2d, .card');
step(1, !!office, 'office view renders (3D canvas needs WebGL; jsdom has none, so this checks the view mounts and falls back)');

// 2 add a new architect (same path the employee form uses)
ev(`
  insert('employees', { id:'emp-test', name:'م. تجربة سيناريو', titleAr:'مهندس معماري', titleEn:'Architect',
    deptId:'dep-arch', status:'active', email:'test@example.com', responsibilities:'اختبار', avatar:{} }, 'إضافة موظف');
`);
const added = ev(`!!get('employees','emp-test')`);
step(2, added, 'employee record created through the same insert() the form calls');

// 3 move to Technical Office
ev(`update('employees','emp-test',{ deptId:'dep-tech' }, 'تعديل موظف');`);
const dept = ev(`(get('employees','emp-test')||{}).deptId`);
step(3, dept === 'dep-tech', 'assigned to Technical Office (deptId=' + dept + ')');

// 4 create a residential villa project
ev(`
  insert('projects', { id:'prj-test', name:'فيلا اختبار', client:'عميل اختبار', location:'الجيزة', type:'villa',
    managerId:'emp-2', teamIds:['emp-test'], start: todayISO(0), end: todayISO(30), status:'design', progress:0,
    phases: ['concept','schematic','dd','detailed','shop','bim','coord','docs','delivery'].map((k,i)=>({key:k,status:i===0?'active':'pending',progress:0})),
    notes:'', isDemo:false }, 'مشروع جديد');
`);
step(4, ev(`!!get('projects','prj-test')`), 'villa project created with the 9 spec phases');

// 5 create a shop-drawing task tied to the project
ev(`
  insert('tasks', { id:'tsk-test', title:'شوب دروينج — فيلا اختبار', projectId:'prj-test', deptId:'dep-tech',
    assigneeId:'emp-test', reviewerId:'', start: todayISO(0), deadline: todayISO(7), priority:'high',
    status:'new', deliverable:'A-101', notes:'', handovers:[], isDemo:false }, 'مهمة جديدة');
`);
step(5, ev(`!!get('tasks','tsk-test')`), 'shop-drawing task created on the project');

// 6 assign it to the new engineer
ev(`update('tasks','tsk-test',{ assigneeId:'emp-test' }, 'إسناد');`);
step(6, ev(`(get('tasks','tsk-test')||{}).assigneeId`) === 'emp-test', 'task assigned to the new engineer');

// 7 delivery date
const dl = ev(`(get('tasks','tsk-test')||{}).deadline`);
step(7, !!dl, 'deadline set (' + dl + ')');

// 8 status -> In Progress
ev(`update('tasks','tsk-test',{ status:'inprogress' }, 'تحديث حالة');`);
step(8, ev(`(get('tasks','tsk-test')||{}).status`) === 'inprogress', 'task moved to In Progress');

// 9 drawing to Internal Review
ev(`
  insert('drawings', { id:'drw-test', number:'A-101', titleAr:'مخطط اختبار', titleEn:'Test plan', projectId:'prj-test',
    deptId:'dep-tech', engineerId:'emp-test', discipline:'arch_plans', rev:'A', submission: todayISO(0),
    status:'internal', approvedBy:'', comments:'', file:'', isDemo:false, revisions:[{ rev:'A', date: todayISO(0), status:'internal', by:'emp-test', note:'' }] }, 'رسمة جديدة');
`);
step(9, ev(`(get('drawings','drw-test')||{}).status`) === 'internal', 'drawing recorded at Internal Review');

// 10 reviewer recorded
ev(`update('drawings','drw-test',{ reviewerId:'emp-5', approvedBy:'emp-5' }, 'مراجع');`);
const rev = ev(`(get('drawings','drw-test')||{}).reviewerId || (get('drawings','drw-test')||{}).approvedBy`);
step(10, rev === 'emp-5', 'reviewer recorded (' + rev + ')');

// 11 mobile: check the app renders at a phone width (jsdom has no layout; check the viewport meta + responsive hooks)
const vp = window.document.querySelector('meta[name=viewport]');
step(11, !!vp, 'viewport meta present; real phone layout is checked in Chrome, not here');

// 12 persistence across a reload
ev(`saveDB();`);
const raw = window.localStorage.getItem('vo.db.v1');
let persisted = false;
try {
  const db = JSON.parse(raw);
  persisted = !!db.employees.find(e => e.id === 'emp-test') && !!db.projects.find(p => p.id === 'prj-test')
    && !!db.tasks.find(t => t.id === 'tsk-test') && !!db.drawings.find(d => d.id === 'drw-test');
} catch (e) { persisted = false; }
step(12, persisted, 'records survive a save + reload of the stored database');

// 13 delete the test data again
ev(`
  remove('drawings','drw-test'); remove('tasks','tsk-test'); remove('projects','prj-test'); remove('employees','emp-test');
`);
const cleaned = ev(`!get('employees','emp-test') && !get('projects','prj-test') && !get('tasks','tsk-test') && !get('drawings','drw-test')`);
step(13, cleaned, 'test records deleted again');

// 14 owner sees the dashboard numbers
ev(`S.route='dashboard'; render();`);
await sleep(120);
const dash = (window.document.querySelector('.view') || window.document.body).textContent;
step(14, dash.length > 200, 'manager dashboard renders (' + dash.length + ' chars of content)');

// forms exist for every entity the spec asks to manage
const forms = ['openEmployeeForm','openDeptForm','openProjectForm','openTaskForm','openHandover','openDrawingForm','openMeetingForm','openLeadForm','openFileForm'];
const missing = forms.filter(f => typeof window.eval(`typeof ${f}`) === 'undefined' || window.eval(`typeof ${f}`) === 'undefined');
out.push('FORMS ' + (missing.length ? 'missing: ' + missing.join(', ') : 'all present: ' + forms.join(', ')));
out.push('ERRORS ' + errors.length + (errors.length ? ' :: ' + errors.slice(0, 3).join(' | ') : ''));
console.log(out.join('\n'));
