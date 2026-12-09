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
  if (sbOn()) return;
  try { const raw = localStorage.getItem(SESSION_KEY); if (raw) S.session = JSON.parse(raw); } catch (e) {}
}
function saveSession() {
  try {
    if (S.session && !sbOn()) localStorage.setItem(SESSION_KEY, JSON.stringify(S.session));
    else localStorage.removeItem(SESSION_KEY);
  } catch (e) {}
}

function go(route, params) {
  S.route = route; S.params = params || {};
  render();
  window.scrollTo(0, 0);
}

function companyName() {
  return (S.db.meta.companyName && S.db.meta.companyName.trim()) || t('المقر الافتراضي', 'Virtual Office');
}

/* ===== Auth: real accounts on the server ===== */
function loginMessage(e) {
  const m = (e && e.message) || '';
  if (/Invalid login credentials/i.test(m)) return t('الإيميل أو كلمة السر غلط.', 'Wrong email or password.');
  if (/Email not confirmed/i.test(m)) return t('لازم تأكيد الإيميل الأول — افتح الرسالة اللي وصلتك.', 'Confirm your email first — open the message we sent you.');
  if (/already registered|already exists|User already/i.test(m)) return t('الإيميل ده متسجل بالفعل. جرّب تسجيل الدخول.', 'That email is already registered. Try signing in.');
  if (/Password should be at least/i.test(m)) return t('كلمة السر لازم 6 حروف على الأقل.', 'Password must be at least 6 characters.');
  if (/rate limit|too many|For security purposes/i.test(m)) return t('محاولات كتير — استنى شوية وجرب تاني.', 'Too many attempts — wait a moment and try again.');
  return m || t('حصل خطأ، جرب تاني.', 'Something went wrong, try again.');
}

async function afterSignIn() {
  const prof = await sbLoadProfile();
  if (!prof) {
    renderLogin('', t('الحساب اتعمل بس مفيش صلاحيات ليه — كلم مدير الشركة.', 'Your account exists but has no access yet — ask your manager.'));
    return;
  }
  if (!prof.active || prof.role === 'pending') { renderPending(prof); return; }
  S.session = {
    id: prof.id, email: prof.email, name: prof.full_name || prof.email,
    role: prof.role, employeeId: prof.employee_id || '', projectIds: prof.project_ids || []
  };
  saveSession();
  S.db = await hydrateDB();
  S.hydrated = true;
  applyPrefs();
  render();
}

function signOut() {
  const done = () => {
    sbClearAuth();
    S.session = null; S.hydrated = false; S.db = emptyDB(); S.synced = new Map(); S.logQueue = [];
    applyPrefs(); saveSession(); render();
  };
  if (sbOn()) sbSignOutRemote().then(done, done); else done();
}

function renderPending(prof) {
  const root = document.getElementById('app');
  root.innerHTML = '';
  root.appendChild(h('div', { class:'login-wrap' },
    h('div', { class:'auth-card', style:{ maxWidth:'460px', margin:'0 auto' } },
      h('div', { class:'eyebrow', text: t('الحساب مش مفعّل', 'Account not active') }),
      h('h2', {}, t('حسابك مستني تفعيل', 'Waiting for access')),
      h('div', { class:'hint', text: t('الإيميل ', 'Email ') + ((prof && prof.email) || '') + t(' متسجل، لكن مدير الشركة لسه ما حددش صلاحياتك.', ' is registered, but your manager has not given it a role yet.') }),
      h('div', { class:'row', style:{ marginTop:'14px', gap:'8px' } },
        h('button', { class:'btn', onclick: () => signOut() }, t('خروج', 'Sign out'))))));
}

function renderLogin(mode, note) {
  const root = document.getElementById('app');
  root.innerHTML = '';
  const signup = mode === 'signup';
  const err = h('div', { class:'login-err' });
  err.style.display = 'none';
  const email = h('input', { class:'input', type:'email', dir:'ltr', autocomplete:'username', placeholder:'name@company.com', 'aria-label': t('الإيميل', 'Email') });
  const pass = h('input', { class:'input', type:'password', dir:'ltr', autocomplete: signup ? 'new-password' : 'current-password', placeholder: t('كلمة السر', 'Password'), 'aria-label': t('كلمة السر', 'Password') });
  const fullName = h('input', { class:'input', placeholder: t('الاسم الكامل', 'Full name'), 'aria-label': t('الاسم', 'Name') });
  const btn = h('button', { class:'btn', style:{ width:'100%' } });
  const labelFor = () => signup ? t('إنشاء الحساب', 'Create account') : t('دخول', 'Sign in');
  btn.textContent = labelFor();
  const showErr = (m) => { err.textContent = m || ''; err.style.display = m ? 'block' : 'none'; };
  const submit = async () => {
    const em = email.value.trim().toLowerCase();
    if (!em || !pass.value) { showErr(t('اكتب الإيميل وكلمة السر', 'Enter your email and password')); return; }
    btn.disabled = true; btn.textContent = t('لحظة…', 'Working…'); showErr('');
    try {
      if (signup) {
        const r = await sbSignUp(em, pass.value, fullName.value.trim());
        if (!r.access_token) {
          btn.disabled = false; btn.textContent = labelFor();
          showErr(t('تم إنشاء الحساب. افتح إيميلك وأكّد الحساب، وبعدها ادخل بكلمة السر.', 'Account created. Confirm it from your email, then sign in with your password.'));
          return;
        }
      } else {
        await sbSignIn(em, pass.value);
      }
      await afterSignIn();
    } catch (ex) {
      btn.disabled = false; btn.textContent = labelFor();
      showErr(loginMessage(ex));
    }
  };
  btn.addEventListener('click', submit);
  [email, pass, fullName].forEach(i => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); }));

  const forgot = h('button', { class:'linkbtn', onclick: async () => {
    const em = email.value.trim().toLowerCase();
    if (!em) { showErr(t('اكتب الإيميل الأول', 'Enter your email first')); return; }
    try { await sbRecover(em); showErr(t('بعتنالك لينك إعادة تعيين كلمة السر على الإيميل.', 'We sent a password reset link to your email.')); }
    catch (ex) { showErr(loginMessage(ex)); }
  } }, t('نسيت كلمة السر؟', 'Forgot password?'));

  const fields = h('div', { class:'auth-form' });
  if (signup) fields.appendChild(fullName);
  fields.appendChild(email);
  fields.appendChild(pass);
  fields.appendChild(btn);
  fields.appendChild(err);

  const feats = h('div', { class:'auth-feats' });
  [
    ['office', t('تنقل في المقر واضغط على أي شخصية تشوف بطاقتها', 'Walk the office and open any card')],
    ['tasks', t('مهام بحالاتها وتسليم بين الأقسام بسجل كامل', 'Tasks with handovers and a full log')],
    ['file', t('رسومات تنفيذية بريفجنات واعتمادات', 'Shop drawings with revisions')],
    ['trend', t('كل تعديل بيتحفظ على السيرفر ويرجع لما تفتح من أي جهاز', 'Every change is saved on the server and comes back on any device')]
  ].forEach(it => {
    const row = h('div');
    row.appendChild(ic(it[0], 16));
    row.appendChild(h('span', { text: it[1] }));
    feats.appendChild(row);
  });

  const brandHead = h('div', { style:{ display:'flex', alignItems:'center', gap:'12px' } });
  brandHead.appendChild(h('div', { class:'auth-mark' }, 'VO'));
  const brandName = h('div');
  brandName.appendChild(h('div', { style:{ fontSize:'12.5px', fontWeight:'600', color:'#EAF1F6' }, text: t('المقر الافتراضي', 'Virtual Office') }));
  brandName.appendChild(h('div', { style:{ fontSize:'10.5px', color:'#7E93A3', letterSpacing:'.06em' }, text: t('استشارات هندسية ومعمارية', 'ARCHITECTURE & ENGINEERING') }));
  brandHead.appendChild(brandName);

  const brandTop = h('div');
  brandTop.appendChild(brandHead);
  brandTop.appendChild(h('h1', { text: t('مقرك الهندسي كله في شاشة واحدة', 'Your whole practice in one place') }));
  brandTop.appendChild(h('div', { class:'lede', text: t('مقر افتراضي ثلاثي الأبعاد، أقسام وفريق، مشروعات بمراحلها، مهام وتسليمات، رسومات تنفيذية بالريفجن، ولوحة مدير بتشوف كل حاجة.', 'A 3D virtual office, departments and team, projects with phases, tasks and handovers, shop drawings with revisions, and a manager dashboard that sees everything.') }));
  brandTop.appendChild(feats);

  const brand = h('div', { class:'auth-brand' });
  brand.appendChild(brandTop);
  brand.appendChild(h('div', { class:'auth-foot', text: t('الدخول بحساب الشركة — كل مستخدم بيشوف اللي صلاحياته بتسمح له بس، والبيانات محفوظة على السيرفر.', 'Company accounts — each user sees only what their role allows, and the data lives on the server.') }));

  const toggle = h('div', { class:'login-note' },
    signup ? t('عندك حساب بالفعل؟ ', 'Already have an account? ') : t('اتعملتلك دعوة على إيميلك؟ ', 'Invited by your manager? '),
    h('button', { class:'linkbtn', onclick: () => renderLogin(signup ? '' : 'signup') }, signup ? t('ادخل', 'Sign in') : t('أنشئ كلمة السر', 'Set your password')));

  const panel = h('div', { class:'auth-panel' },
    h('div', { class:'auth-card' },
      h('div', { class:'eyebrow', text: t('منصة إدارة المكاتب الهندسية', 'Engineering practice platform') }),
      h('h2', { text: signup ? t('أهلاً بك', 'Welcome') : t('تسجيل الدخول', 'Sign in') }),
      h('div', { class:'hint', text: signup
        ? t('استخدم الإيميل اللي اتبعتت عليه الدعوة، واختار كلمة سر.', 'Use the email your invite was sent to, and choose a password.')
        : t('ادخل بإيميلك وكلمة السر.', 'Sign in with your email and password.') }),
      note ? h('div', { class:'login-err', text: note }) : null,
      fields,
      h('div', { class:'row', style:{ justifyContent:'space-between', marginTop:'10px', flexWrap:'wrap', gap:'6px' } }, forgot, toggle),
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
      h('button', { class:'iconbtn', title: t('خروج', 'Sign out'), style:{ height:'30px', padding:'0 9px' }, onclick: () => { Office3D.dispose(); signOut(); } }, ic('logout', 15))));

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
    h('span', { id:'sync-state', class:'sync-pill ' + (S.syncState === 'error' ? 'bad' : S.syncState === 'saving' ? 'warn' : 'ok'), style:{ display: sbOn() ? '' : 'none' }, text: S.syncState === 'error' ? t('مش متزامن', 'Not synced') : S.syncState === 'saving' ? t('بيتحفظ…', 'Saving…') : t('محفوظ', 'Saved') }),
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
async function boot() {
  if (!document.getElementById('icon-sprite')) {
    const holder = document.createElement('div');
    holder.id = 'icon-sprite';
    holder.innerHTML = iconSprite();
    document.body.appendChild(holder);
  }
  if (!sbOn()) {
    /* local mode: tests and offline development only */
    S.db = loadDB();
    loadSession();
    applyTheme();
    render();
    saveDB();
    return;
  }
  S.db = emptyDB();
  applyPrefs();
  applyTheme();
  sbLoadAuth();
  if (!SB.session) { renderLogin(); return; }
  try {
    await afterSignIn();
  } catch (e) {
    console.warn('session restore failed', e);
    sbClearAuth();
    renderLogin('', t('انتهت الجلسة — ادخل تاني.', 'Your session ended — sign in again.'));
  }
}
document.addEventListener('DOMContentLoaded', () => { boot(); });
