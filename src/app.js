/* ===== App shell, routing, auth ===== */
const NAV = [
  { grp:'office', items:[
    { id:'office', ar:'المقر الافتراضي', en:'Virtual office', ic:'office' },
    { id:'dashboard', ar:'لوحة المدير', en:'Dashboard', ic:'dashboard' }
  ]},
  { grp:'team', items:[
    { id:'employees', ar:'الموظفون', en:'Employees', ic:'users' },
    { id:'departments', ar:'الأقسام', en:'Departments', ic:'layers' }
  ]},
  { grp:'work', items:[
    { id:'projects', ar:'المشروعات', en:'Projects', ic:'folder' },
    { id:'villa', ar:'موديل الفيلا 3D', en:'Villa 3D model', ic:'cube' },
    { id:'tasks', ar:'المهام', en:'Tasks', ic:'tasks' },
    { id:'drawings', ar:'الرسومات التنفيذية', en:'Shop drawings', ic:'file' },
    { id:'bim', ar:'لوحة BIM', en:'BIM board', ic:'cube' }
  ]},
  { grp:'comms', items:[
    { id:'meetings', ar:'الاجتماعات', en:'Meetings', ic:'calendar' },
    { id:'crm', ar:'العملاء والتسويق', en:'Clients & BD', ic:'trend' }
  ]},
  { grp:'library', items:[
    { id:'files', ar:'مكتبة الملفات', en:'Documents', ic:'folder' }
  ]},
  { grp:'system', items:[
    { id:'settings', ar:'الإعدادات', en:'Settings', ic:'sliders' }
  ]}
];

function applyTheme() {
  const theme = (S.db && S.db.meta.theme) || 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = lang();
  document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';
}

function loadSession() {
  try { const raw = localStorage.getItem(SESSION_KEY); if (raw) S.session = JSON.parse(raw); } catch (e) {}
}
function saveSession() {
  try { if (S.session) localStorage.setItem(SESSION_KEY, JSON.stringify(S.session)); else localStorage.removeItem(SESSION_KEY); } catch (e) {}
}

function go(route, params) {
  S.route = route; S.params = params || {};
  render();
  window.scrollTo(0, 0);
}

function companyName() {
  return (S.db.meta.companyName && S.db.meta.companyName.trim()) || t('المقر الافتراضي', 'Virtual Office');
}

function renderLogin() {
  const root = document.getElementById('app');
  root.innerHTML = '';
  const accounts = all('accounts');
  const list = h('div', {});
  const signIn = (a) => {
    S.session = { accountId:a.id, name:a.name, role:a.role, employeeId:a.employeeId || '', projectId:a.projectId || '' };
    saveSession(); render();
  };
  accounts.forEach(a => {
    const card = h('div', { class:'acct', tabindex:'0', role:'button' },
      avatarEl(a.name, 36),
      h('div', { style:{ flex:'1', minWidth:0 } },
        h('b', { text:a.name, style:{ fontSize:'13px', display:'block' } }),
        h('div', { class:'acct-role', text: label('roles', a.role) })),
      h('span', { class:'acct-go' }, ic('chevron', 16)));
    const pick = () => {
      if (card.dataset.pin === '1') return;
      card.dataset.pin = '1';
      card.classList.add('picking');
      card.innerHTML = '';
      const inp = h('input', { class:'input', type:'password', inputmode:'numeric', maxlength:4, placeholder: t('رمز الدخول', 'PIN'), style:{ maxWidth:'104px', textAlign:'center', letterSpacing:'6px', fontFamily:'var(--font-num)' } });
      const submit = () => { if (String(inp.value) === String(a.pin)) signIn(a); else toast(t('رمز غير صحيح', 'Wrong PIN'), 'bad'); };
      const btn = h('button', { class:'btn sm', onclick: (e) => { e.stopPropagation(); submit(); } }, t('دخول', 'Enter'));
      card.append(avatarEl(a.name, 30), h('div', { style:{ flex:'1', minWidth:0 } }, h('b', { text:a.name })), inp, btn);
      inp.focus();
      inp.addEventListener('click', (e) => e.stopPropagation());
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    };
    card.addEventListener('click', pick);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    list.appendChild(card);
  });

  const nameInput = h('input', {
    value: (S.db.meta.companyName || ''),
    placeholder: t('اكتب اسم شركتك', 'Your company name'),
    'aria-label': t('اسم الشركة', 'Company name')
  });
  const saveName = () => {
    const v = nameInput.value.trim();
    if (v === (S.db.meta.companyName || '')) return;
    S.db.meta.companyName = v; saveDB(); render();
  };
  nameInput.addEventListener('blur', saveName);
  nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { saveName(); nameInput.blur(); } });

  const feats = h('div', { class:'auth-feats' });
  [
    ['office', t('تنقل في المقر واضغط على أي شخصية تشوف بطاقتها', 'Walk the office and open any card')],
    ['tasks', t('مهام بحالاتها وتسليم بين الأقسام بسجل كامل', 'Tasks with handovers and a full log')],
    ['file', t('رسومات تنفيذية بريفجنات واعتمادات', 'Shop drawings with revisions')],
    ['trend', t('كل تعديل بيتحفظ ويرجع لما تفتح تاني', 'Every change is saved and comes back')]
  ].forEach(it => {
    const row = h('div');
    row.appendChild(ic(it[0], 16));
    row.appendChild(h('span', { text: it[1] }));
    feats.appendChild(row);
  });

  const brandHead = h('div', { style:{ display:'flex', alignItems:'center', gap:'12px' } });
  brandHead.appendChild(h('div', { class:'auth-mark' }, 'VO'));
  const brandName = h('div');
  brandName.appendChild(h('div', { style:{ fontSize:'12.5px', fontWeight:'600', color:'#EAF1F6' }, text: companyName() }));
  brandName.appendChild(h('div', { style:{ fontSize:'10.5px', color:'#7E93A3', letterSpacing:'.06em' }, text: t('استشارات هندسية ومعمارية', 'ARCHITECTURE & ENGINEERING') }));
  brandHead.appendChild(brandName);

  const brandTop = h('div');
  brandTop.appendChild(brandHead);
  brandTop.appendChild(h('h1', { text: t('مقرك الهندسي كله في شاشة واحدة', 'Your whole practice in one place') }));
  brandTop.appendChild(h('div', { class:'lede', text: t('مقر افتراضي ثلاثي الأبعاد، أقسام وفريق، مشروعات بمراحلها، مهام وتسليمات، رسومات تنفيذية بالريفجن، ولوحة مدير بتشوف كل حاجة.', 'A 3D virtual office, departments and team, projects with phases, tasks and handovers, shop drawings with revisions, and a manager dashboard that sees everything.') }));
  brandTop.appendChild(feats);

  const brand = h('div', { class:'auth-brand' });
  brand.appendChild(brandTop);
  brand.appendChild(h('div', { class:'auth-foot', text: t('دخول محلي داخل المتصفح — البيانات بتتخزن على الجهاز نفسه، ومفيش مزامنة بين الأجهزة.', 'Local sign-in inside this browser — data is stored on this device and does not sync across devices.') }));

  const panel = h('div', { class:'auth-panel' },
    h('div', { class:'auth-card' },
      h('div', { class:'eyebrow', text: t('منصة إدارة المكاتب الهندسية', 'Engineering practice platform') }),
      h('h2', { text: t('أهلاً بك', 'Welcome back') }),
      h('div', { class:'hint', text: t('اختر حسابك وادخل رمز الدخول للمتابعة.', 'Pick your account and enter its PIN to continue.') }),
      h('div', { class:'company-field' }, ic('office', 16), nameInput,
        h('button', { class:'btn sm ghost', style:{ height:'30px' }, onclick: saveName }, t('حفظ', 'Save'))),
      list,
      h('div', { class:'login-note', text: t('رمز الدخول التجريبي لكل الحسابات 1234. الدخول محلي بالكامل، مش مصادقة سيرفر.', 'Demo PIN for every account is 1234. Sign-in is local to this browser, not server authentication.') }),
      h('div', { class:'row', style:{ marginTop:'14px', gap:'8px' } },
        h('button', { class:'iconbtn', onclick: () => { S.db.meta.lang = lang() === 'ar' ? 'en' : 'ar'; saveDB(); render(); } }, lang() === 'ar' ? 'English' : 'العربية'),
        h('button', { class:'iconbtn', onclick: () => { S.db.meta.theme = S.db.meta.theme === 'dark' ? 'light' : 'dark'; saveDB(); applyTheme(); render(); } },
          ic(S.db.meta.theme === 'dark' ? 'sun' : 'moon', 16), t('تبديل المظهر', 'Toggle theme')))));

  root.appendChild(h('div', { class:'login-wrap' }, brand, panel));
}

function render() {
  applyTheme();
  if (!S.session) { renderLogin(); return; }
  closeOverlays();
  if (S.route === 'office') { /* keep */ } else { Office3D.dispose(); if (typeof IsoOffice !== 'undefined') IsoOffice.dispose(); }
  if (S.route !== 'villa' && typeof Villa3D !== 'undefined') Villa3D.dispose();

  const root = document.getElementById('app');
  root.innerHTML = '';

  /* sidebar */
  const CLIENT_ROUTES = ['office','projects','files'];
  const nav = h('nav', { class:'nav' });
  NAV.forEach(group => {
    if (isClient() && !group.items.some(it => CLIENT_ROUTES.includes(it.id))) return;
    nav.appendChild(h('div', { class:'grp' }, group.grp === 'office' ? t('المقر', 'Office') : group.grp === 'team' ? t('الفريق', 'Team') : group.grp === 'work' ? t('العمل', 'Work') : group.grp === 'comms' ? t('التواصل', 'Communication') : group.grp === 'library' ? t('المكتبة', 'Library') : t('النظام', 'System')));
    group.items.filter(it => !isClient() || CLIENT_ROUTES.includes(it.id)).forEach(it => {
      nav.appendChild(h('a', {
        class: (S.route === it.id || (S.route === 'project' && it.id === 'projects')) ? 'active' : '',
        onclick: () => { go(it.id); document.querySelector('.sidebar').classList.remove('open'); }
      }, ic(it.ic, 17), h('span', {}, lang() === 'en' ? it.en : it.ar)));
    });
  });

  const sidebar = h('aside', { class:'sidebar' },
    h('div', { class:'brand' },
      h('div', { class:'logo' }, 'VO'),
      h('div', { style:{ minWidth:0 } }, h('b', { text: companyName() }), h('span', { text: t('استشارات هندسية ومعمارية', 'Architecture & Engineering Consultancy') }))),
    nav,
    h('div', { class:'foot' },
      h('div', { style:{ minWidth:0 } }, h('b', { text: (S.session && S.session.name) || '' }), h('div', { text: label('roles', role()) })),
      h('button', { class:'iconbtn', title: t('خروج', 'Sign out'), style:{ height:'30px', padding:'0 9px' }, onclick: () => { S.session = null; saveSession(); Office3D.dispose(); render(); } }, ic('logout', 15))));

  /* topbar */
  const titleMap = {
    office: [t('المقر الافتراضي', 'Virtual office'), t('شركة هندسة معمارية واستشارات', 'Architecture & engineering consultancy')],
    dashboard: [t('لوحة المدير', 'Manager dashboard'), ''],
    employees: [t('الموظفون', 'Employees'), ''],
    departments: [t('الأقسام', 'Departments'), ''],
    projects: [t('المشروعات', 'Projects'), ''],
    project: [t('ملف المشروع', 'Project file'), ''],
    villa: [t('موديل الفيلا ثلاثي الأبعاد', 'Villa 3D model'), t('موديل تفاعلي ولوحات معمارية', 'Interactive model and architectural sheets')],
    tasks: [t('المهام', 'Tasks'), ''],
    drawings: [t('الرسومات التنفيذية', 'Shop drawings'), ''],
    bim: [t('لوحة BIM', 'BIM board'), ''],
    meetings: [t('الاجتماعات', 'Meetings'), ''],
    crm: [t('العملاء والتسويق', 'Clients & BD'), ''],
    files: [t('مكتبة الملفات', 'Documents'), ''],
    settings: [t('الإعدادات', 'Settings'), '']
  };
  const tt = titleMap[S.route] || ['', ''];
  const topbar = h('div', { class:'topbar' },
    h('button', { class:'iconbtn hamb', title: t('القائمة', 'Menu'), onclick: () => document.querySelector('.sidebar').classList.toggle('open') }, ic('menu', 18)),
    h('div', {}, h('div', { class:'title', text: tt[0] }), tt[1] ? h('div', { class:'sub', text: tt[1] }) : null),
    h('div', { class:'spacer' }),
    h('button', { class:'iconbtn', title: t('تغيير اللغة', 'Switch language'), onclick: () => { S.db.meta.lang = lang() === 'ar' ? 'en' : 'ar'; saveDB(); render(); } }, lang() === 'ar' ? 'EN' : 'ع'),
    h('button', { class:'iconbtn', title: t('المظهر', 'Theme'), onclick: () => { S.db.meta.theme = S.db.meta.theme === 'dark' ? 'light' : 'dark'; saveDB(); applyTheme(); render(); } }, ic(S.db.meta.theme === 'dark' ? 'sun' : 'moon', 17)),
    h('span', { class:'badge gold' }, label('roles', role())));

  const view = h('div', { class:'view' });
  const content = (() => {
    if (isClient() && !CLIENT_ROUTES.includes(S.route) && S.route !== 'project') return notAllowed();
    switch (S.route) {
      case 'office': return viewOffice();
      case 'dashboard': return viewDashboard();
      case 'employees': return viewEmployees();
      case 'departments': return viewDepartments();
      case 'projects': return viewProjects();
      case 'project': return viewProjectDetail(S.params);
      case 'villa': return viewVilla();
      case 'tasks': return viewTasks();
      case 'drawings': return viewDrawings();
      case 'bim': return viewBim();
      case 'meetings': return viewMeetings();
      case 'crm': return viewCrm();
      case 'files': return viewFiles();
      case 'settings': return viewSettings();
      default: return viewOffice();
    }
  })();
  view.appendChild(content);

  const main = h('div', { class:'main' }, topbar, view);
  root.appendChild(sidebar);
  root.appendChild(main);

  if (S.db.meta.demo) {
    const banner = h('div', { style:{ background:'var(--warn-bg)', color:'var(--warn)', padding:'7px 14px', fontSize:'12px', display:'flex', gap:'10px', alignItems:'center', flexWrap:'wrap' } },
      h('span', {}, t('البيانات الحالية تجريبية (أسماء وأدوار افتراضية) — تقدر تحذفها كلها من الإعدادات.', 'Current data is demo data (placeholder names and roles) — you can delete it all from Settings.')),
      h('button', { class:'btn sm ghost', style:{ padding:'2px 8px' }, onclick: () => { clearDemo(); render(); } }, t('احذف التجريبي', 'Delete demo')));
    main.insertBefore(banner, view);
  }
}

/* boot */
function boot() {
  if (!document.getElementById('icon-sprite')) {
    const holder = document.createElement('div');
    holder.id = 'icon-sprite';
    holder.innerHTML = iconSprite();
    document.body.appendChild(holder);
  }
  S.db = loadDB();
  loadSession();
  applyTheme();
  render();
  window.addEventListener('hashchange', () => {});
  /* keep a snapshot so a broken storage does not lose the seed */
  saveDB();
}
document.addEventListener('DOMContentLoaded', boot);
