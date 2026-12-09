/* ============================ MEETINGS ============================ */
function openMeetingForm(id, preset) {
  if (!can('meetings')) return toast(t('صلاحية محدودة', 'Not permitted'), 'bad');
  const m = id ? get('meetings', id) : null;
  const base = m || Object.assign({ type:'project_review', date: (todayISO(1) + 'T10:00'), projectId: (all('projects')[0] || {}).id }, preset || {});
  formModal({
    title: m ? t('تعديل اجتماع', 'Edit meeting') : t('اجتماع جديد', 'New meeting'),
    width: '680px',
    values: base,
    fields: [
      { key:'type', label: t('نوع الاجتماع', 'Meeting type'), type:'select', options: optEnum('meetingType'), required:true },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects },
      { key:'titleAr', label: t('عنوان الاجتماع (عربي)', 'Title (Arabic)'), required:true },
      { key:'titleEn', label: t('عنوان الاجتماع (إنجليزي)', 'Title (English)') },
      { key:'date', label: t('التاريخ والوقت', 'Date & time'), type:'datetime-local', required:true },
      { key:'notes', label: t('أجندة / ملاحظات', 'Agenda / notes'), type:'textarea', full:true }
    ],
    onSubmit: (v) => {
      if (m) update('meetings', m.id, v);
      else { v.participants = []; v.decisions = ''; v.taskIds = []; v.isDemo = false; insert('meetings', v); }
      toast(t('تم الحفظ', 'Saved')); render();
    }
  });
}

function openMeetingCard(id) {
  const m = get('meetings', id);
  if (!m) return;
  const dec = h('textarea', { class:'input', rows:4 }, m.decisions || '');
  const parts = h('div', { class:'chips', style:{ marginBottom:'10px' } }, (m.participants || []).map(p => h('span', { class:'pill' }, empName(p))));
  const body = h('div', {},
    h('div', { class:'row', style:{ justifyContent:'space-between' } }, h('h2', { text: nameOf(m) }), h('span', { class:'badge gold' }, label('meetingType', m.type))),
    h('dl', { class:'kv', style:{ marginTop:'10px' } },
      h('dt', {}, t('المشروع', 'Project')), h('dd', { text: m.projectId ? projName(m.projectId) : '—' }),
      h('dt', {}, t('الموعد', 'When')), h('dd', { text: fmtDateTime(m.date) })),
    sectionTitle(t('المشاركون', 'Participants')),
    parts,
    can('meetings') ? (() => {
      const sel = h('select', { class:'input' }, h('option', { value:'' }, t('أضف مشارك…', 'Add participant…')),
        ...all('employees').filter(e => !(m.participants || []).includes(e.id)).map(e => h('option', { value:e.id }, e.name)));
      sel.addEventListener('change', () => { if (!sel.value) return; m.participants = (m.participants || []).concat(sel.value); update('meetings', id, { participants:m.participants }); closeOverlays(); openMeetingCard(id); });
      return sel;
    })() : null,
    sectionTitle(t('القرارات والملاحظات', 'Decisions & notes')),
    dec,
    can('meetings') ? h('div', { class:'row', style:{ marginTop:'10px' } },
      h('button', { class:'btn sm', onclick: () => { update('meetings', id, { decisions: dec.value }); toast(t('تم حفظ القرارات', 'Decisions saved')); } }, t('حفظ القرارات', 'Save decisions')),
      h('button', { class:'btn sm ghost', onclick: () => {
        update('meetings', id, { decisions: dec.value });
        closeOverlays();
        openTaskForm(null, { projectId: m.projectId, notes: dec.value, title: t('تنفيذ قرار اجتماع: ', 'Meeting action: ') + nameOf(m) });
      } }, t('حوّل القرار لمهمة', 'Turn into a task'))) : null
  );
  openDrawer({ title: t('الاجتماع', 'Meeting'), body, footer: can('meetings') ? [h('button', { class:'btn ghost', onclick: () => { closeOverlays(); openMeetingForm(id); } }, t('تعديل', 'Edit'))] : [] });
}

function viewMeetings() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('الاجتماعات والمراجعات', 'Meetings & reviews'), t('مراجعات المشروعات والتنسيق والاجتماعات الفنية واجتماعات العملاء.', 'Project reviews, design and BIM coordination, technical office and client meetings.'),
    can('meetings') ? [h('button', { class:'btn', onclick: () => openMeetingForm(null) }, ic('plus', 16), t('اجتماع', 'Meeting'))] : []));
  wrap.appendChild(dataTable({
    rows: all('meetings').slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')),
    onRowClick: (m) => openMeetingCard(m.id),
    empty: t('لا اجتماعات', 'No meetings'),
    columns: [
      { label: t('الاجتماع', 'Meeting'), render: m => h('div', { class:'stack' }, h('b', { text: nameOf(m) }), h('span', { class:'muted', text: m.projectId ? projName(m.projectId) : '—' })) },
      { label: t('النوع', 'Type'), render: m => label('meetingType', m.type) },
      { label: t('الموعد', 'When'), render: m => fmtDateTime(m.date) },
      { label: t('المشاركون', 'Participants'), render: m => String((m.participants || []).length) },
      { label: t('القرارات', 'Decisions'), render: m => m.decisions ? h('span', { class:'badge ok' }, t('مسجلة', 'Recorded')) : h('span', { class:'muted' }, '—') }
    ]
  }));
  return wrap;
}

/* ============================ CRM ============================ */
function openLeadForm(id) {
  if (!can('crm')) return toast(t('صلاحية محدودة', 'Not permitted'), 'bad');
  const c = id ? get('crm', id) : null;
  formModal({
    title: c ? t('تعديل عميل', 'Edit client') : t('عميل محتمل جديد', 'New lead'),
    width: '700px',
    values: c || { stage:'new', followUp: todayISO(3), projectType:'villa' },
    fields: [
      { key:'clientName', label: t('اسم العميل', 'Client name'), required:true },
      { key:'company', label: t('الشركة', 'Company') },
      { key:'contact', label: t('بيانات التواصل', 'Contact info') },
      { key:'projectType', label: t('نوع المشروع', 'Project type'), type:'select', options: optEnum('projectType'), required:true },
      { key:'value', label: t('القيمة المتوقعة (ج.م)', 'Potential value (EGP)'), type:'number' },
      { key:'stage', label: t('مرحلة البيع', 'Sales stage'), type:'select', options: optEnum('leadStage'), required:true },
      { key:'lastContact', label: t('آخر تواصل', 'Last contact'), type:'date' },
      { key:'followUp', label: t('متابعة في', 'Follow-up date'), type:'date' },
      { key:'nextAction', label: t('الخطوة القادمة', 'Next action'), full:true }
    ],
    onSubmit: (v) => {
      if (c) update('crm', c.id, v);
      else { v.proposals = []; v.isDemo = false; insert('crm', v); }
      toast(t('تم الحفظ', 'Saved')); render();
    }
  });
}

function openLeadCard(id) {
  const c = get('crm', id);
  if (!c) return;
  const body = h('div', {},
    h('div', { class:'row', style:{ justifyContent:'space-between' } }, h('h2', { text:c.clientName }), enumBadge('leadStage', c.stage)),
    h('dl', { class:'kv', style:{ marginTop:'10px' } },
      h('dt', {}, t('الشركة', 'Company')), h('dd', { text: c.company || '—' }),
      h('dt', {}, t('التواصل', 'Contact')), h('dd', { text: c.contact || '—' }),
      h('dt', {}, t('نوع المشروع', 'Project type')), h('dd', { text: label('projectType', c.projectType) }),
      h('dt', {}, t('القيمة المتوقعة', 'Potential value')), h('dd', { text: c.value ? Number(c.value).toLocaleString('en-GB') + ' ' + t('ج.م', 'EGP') : '—' }),
      h('dt', {}, t('آخر تواصل', 'Last contact')), h('dd', { text: fmtDate(c.lastContact) }),
      h('dt', {}, t('متابعة', 'Follow-up')), h('dd', { text: fmtDate(c.followUp) }),
      h('dt', {}, t('الخطوة القادمة', 'Next action')), h('dd', { text: c.nextAction || '—' })),
    sectionTitle(t('العروض الفنية والمالية', 'Technical & financial proposals')),
    (c.proposals || []).length ? dataTable({
      rows: c.proposals,
      columns: [
        { label: t('العرض', 'Proposal'), render: p => nameOf(p) },
        { label: t('القيمة', 'Value'), render: p => Number(p.value || 0).toLocaleString('en-GB') },
        { label: t('الحالة', 'Status'), render: p => enumBadge('proposalStatus', p.status) },
        { label: t('التاريخ', 'Date'), render: p => fmtDate(p.date) }
      ]
    }) : h('div', { class:'muted', text: t('لا عروض بعد', 'No proposals yet') }),
    can('crm') ? h('div', { class:'row', style:{ marginTop:'10px' } },
      h('button', { class:'btn sm', onclick: () => {
        formModal({
          title: t('عرض فني ومالي', 'Technical & financial proposal'),
          values: { status:'draft', date: todayISO(), value: c.value || 0 },
          fields: [
            { key:'titleAr', label: t('عنوان العرض (عربي)', 'Title (Arabic)'), required:true },
            { key:'titleEn', label: t('عنوان العرض (إنجليزي)', 'Title (English)') },
            { key:'value', label: t('القيمة', 'Value'), type:'number' },
            { key:'status', label: t('الحالة', 'Status'), type:'select', options: optEnum('proposalStatus'), required:true },
            { key:'date', label: t('التاريخ', 'Date'), type:'date' }
          ],
          onSubmit: (v) => { c.proposals = (c.proposals || []).concat(Object.assign({ id: uid('pp') }, v)); update('crm', id, { proposals: c.proposals }); closeOverlays(); openLeadCard(id); }
        });
      } }, ic('plus', 16), t('عرض', 'Proposal'))) : null
  );
  openDrawer({ title: t('بطاقة العميل', 'Client card'), body, footer: can('crm') ? [h('button', { class:'btn ghost', onclick: () => { closeOverlays(); openLeadForm(id); } }, t('تعديل', 'Edit'))] : [] });
}

function viewCrm() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('العملاء والتسويق', 'Clients & business development'), t('متابعة العملاء المحتملين والعروض الفنية والمالية.', 'Track leads and technical/financial proposals.'),
    can('crm') ? [h('button', { class:'btn', onclick: () => openLeadForm(null) }, ic('plus', 16), t('عميل محتمل', 'New lead'))] : []));
  const stages = ['new','contacted','meeting','proposal','negotiation','won','lost'];
  const stageTone = { new:'#9AA6B1', contacted:'#4E86B8', meeting:'#C6A15B', proposal:'#B07A2E', negotiation:'#7A4E9E', won:'#2E9E68', lost:'#B84A4A' };
  const board = h('div', { class:'pipe' });
  stages.forEach(st => {
    const items = all('crm').filter(c => c.stage === st);
    const col = h('div', { class:'pipe-col' });
    const head = h('div', { class:'pipe-head' });
    head.appendChild(h('span', { class:'pipe-dot', style:{ background: stageTone[st] } }));
    head.appendChild(h('span', { style:{ flex:'1', minWidth:0, fontWeight:'600', fontSize:'12px' }, text: label('leadStage', st) }));
    head.appendChild(h('span', { class:'badge' }, String(items.length)));
    col.appendChild(head);
    const body = h('div', { class:'pipe-body' });
    if (!items.length) body.appendChild(h('div', { class:'pipe-empty', text: t('لا يوجد', 'None') }));
    items.slice(0, 4).forEach(c => {
      body.appendChild(h('div', { class:'pipe-lead', onclick: () => openLeadCard(c.id) },
        h('div', { style:{ fontSize:'12px', fontWeight:'600', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }, text:c.clientName }),
        h('div', { style:{ fontSize:'10.5px', color:'var(--txt-3)' }, text: c.value ? Number(c.value).toLocaleString('en-GB') + ' ' + t('ج.م', 'EGP') : '—' })));
    });
    col.appendChild(body);
    board.appendChild(col);
  });
  wrap.appendChild(board);
  wrap.appendChild(dataTable({
    rows: all('crm'), onRowClick: (c) => openLeadCard(c.id), empty: t('لا عملاء', 'No clients'),
    columns: [
      { label: t('العميل', 'Client'), render: c => h('div', { class:'stack' }, h('b', { text:c.clientName }), h('span', { class:'muted', text:c.company || '—' })) },
      { label: t('النوع', 'Type'), render: c => label('projectType', c.projectType) },
      { label: t('القيمة', 'Value'), render: c => c.value ? Number(c.value).toLocaleString('en-GB') : '—' },
      { label: t('المرحلة', 'Stage'), render: c => enumBadge('leadStage', c.stage) },
      { label: t('المتابعة', 'Follow-up'), render: c => fmtDate(c.followUp) }
    ]
  }));
  return wrap;
}

/* ============================ FILES ============================ */
function openFileForm(id, preset) {
  if (!can('files')) return toast(t('صلاحية محدودة', 'Not permitted'), 'bad');
  const f = id ? get('files', id) : null;
  const base = f || Object.assign({ type:'pdf', rev:'A', date: todayISO(), projectId: (all('projects')[0] || {}).id, deptId: (all('departments')[0] || {}).id }, preset || {});
  formModal({
    title: f ? t('تعديل ملف', 'Edit document') : t('إضافة ملف للمكتبة', 'Add document'),
    width: '680px',
    intro: t('ارفع الملف نفسه (بيتخزن على سيرفر الشركة في مساحة خاصة) أو سجّل لينك خارجي.', 'Upload the file itself (it is stored privately on the company server) or record an external link.'),
    values: base,
    fields: [
      { key:'name', label: t('اسم الملف', 'File name'), required:true },
      { key:'type', label: t('النوع', 'Type'), type:'select', options: optEnum('fileType'), required:true },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects },
      { key:'deptId', label: t('القسم', 'Department'), type:'select', options: optDepts },
      { key:'discipline', label: t('التخصص', 'Discipline'), type:'select', options: () => [{ value:'', label:'—' }].concat(optEnum('discipline')) },
      { key:'rev', label: t('الإصدار', 'Revision') },
      { key:'date', label: t('التاريخ', 'Date'), type:'date' },
      { key:'link', label: t('ملف المستند', 'Document file'), type:'file', metaKey:'fileMeta', prefix:'documents', full:true,
        hint: t('حد أقصى 25 ميجا. لو الملف على Drive أو SharePoint سيب الحقل فاضي واستخدم اللينك تحت.', 'Up to 25 MB. If the file lives in Drive or SharePoint leave this empty and use the link below.') },
      { key:'externalLink', label: t('أو لينك خارجي (Drive / SharePoint …)', 'Or an external link (Drive / SharePoint …)'), full:true, placeholder:'https://…' }
    ],
    onSubmit: (v) => {
      if (v.externalLink) v.link = v.externalLink;
      delete v.externalLink;
      if (!v.fileMeta) { delete v.link; }
      if (f) update('files', f.id, v);
      else { v.isDemo = false; insert('files', v); }
      toast(t('تم الحفظ', 'Saved')); render();
    }
  });
}

function viewFiles() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('مكتبة الملفات والتسليمات', 'Document library'), t('منظمة حسب المشروع والقسم والتخصص والإصدار.', 'Organised by project, department, discipline and revision.'),
    can('files') ? [h('button', { class:'btn', onclick: () => openFileForm(null) }, ic('plus', 16), t('ملف', 'Document'))] : []));
  wrap.appendChild(dataTable({
    rows: visible(all('files')), onRowClick: (f) => can('files') ? openFileForm(f.id) : null, empty: t('لا ملفات', 'No documents'),
    columns: [
      { label: t('الملف', 'Document'), render: f => h('div', { class:'stack' }, h('b', { text:f.name }), h('span', { class:'muted', text: label('fileType', f.type) })) },
      { label: t('المشروع', 'Project'), render: f => f.projectId ? projName(f.projectId) : '—' },
      { label: t('القسم', 'Department'), render: f => f.deptId ? deptName(f.deptId) : '—' },
      { label: t('التخصص', 'Discipline'), render: f => f.discipline ? label('discipline', f.discipline) : '—' },
      { label: 'Rev', render: f => f.rev || '—' },
      { label: t('التاريخ', 'Date'), render: f => fmtDate(f.date) },
      { label: '', render: f => {
          const openBtn = (txt, fn) => h('button', { class:'badge info', style:{ border:0, cursor:'pointer' }, onclick: (e) => { e.stopPropagation(); fn(); } }, txt);
          if (f.fileMeta && f.fileMeta.path) return openBtn(t('فتح الملف', 'Open file'), () => openStoredFile(f.fileMeta));
          if (f.link && String(f.link).indexOf('sheet:') === 0) return openBtn(t('فتح اللوحة', 'Open sheet'), () => openSheet(String(f.link).slice(6)));
          if (f.link) return h('a', { class:'badge info', href:f.link, target:'_blank', rel:'noopener' }, t('فتح', 'Open'));
          return h('span', { class:'muted' }, '—');
        } },
      { label: '', render: f => can('files') ? h('button', { class:'btn sm danger', onclick: (e) => {
          e.stopPropagation();
          confirmDialog(t('حذف الملف؟', 'Delete this document?'), async () => {
            const path = f.fileMeta && f.fileMeta.path;
            remove('files', f.id);
            if (path && typeof sbRemoveObject === 'function') { try { await sbRemoveObject(path); } catch (err) {} }
            render();
          });
        } }, '🗑') : null }
    ]
  }));
  return wrap;
}

/* ============================ SETTINGS ============================ */
function viewSettings() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('الإعدادات', 'Settings'), t('الشركة، الحسابات والصلاحيات، البيانات، والتكاملات.', 'Company, accounts and permissions, data, integrations.')));

  /* company profile */
  wrap.appendChild(companyCard());

  /* team & access (real accounts on the server) */
  wrap.appendChild(teamCard());

  /* integrations */
  const ints = h('div', { class:'grid g3' });
  all('integrations').forEach(it => {
    const def = ENUM.integrations.find(x => x.id === it.id) || { ar:it.id, en:it.id, vendor:'' };
    ints.appendChild(h('div', { class:'card', style:{ padding:'13px' } },
      h('div', { class:'row', style:{ justifyContent:'space-between' } }, h('b', { style:{ fontSize:'13px' }, text: lang() === 'en' ? def.en : def.ar }), h('span', { class:'badge' }, t('غير متصل', 'Not connected'))),
      h('div', { class:'muted', style:{ margin:'6px 0' }, text: def.vendor }),
      h('button', { class:'btn sm ghost', onclick: () => openModal({
        title: t('ربط خارجي مطلوب', 'External connection required'),
        width:'460px',
        body: h('div', {}, h('p', { text: t('الربط الحقيقي مع ', 'A real connection to ') + (lang() === 'en' ? def.en : def.ar) + t(' محتاج مفاتيح API أو حساب مؤسسي وتطوير تكامل مخصص. التطبيق الحالي بيعرضه كخيار فقط ومش بيدّعي أي ربط.', ' needs API keys or an enterprise account and custom integration work. This app lists it as an option only and does not claim any connection.') })),
        footer: [h('button', { class:'btn', onclick: closeOverlays }, t('تمام', 'OK'))]
      }) }, t('التفاصيل', 'Details'))));
  });
  wrap.appendChild(h('div', { class:'card', style:{ marginBottom:'14px' } },
    h('div', { class:'hd' }, h('h2', {}, t('التكاملات (عرض فقط)', 'Integrations (placeholders)'))),
    h('div', { class:'bd' }, ints)));

  /* data */
  wrap.appendChild(h('div', { class:'card', style:{ marginBottom:'14px' } },
    h('div', { class:'hd' }, h('h2', {}, t('البيانات', 'Data'))),
    h('div', { class:'bd' },
      h('div', { class:'row' },
        h('button', { class:'btn ghost', onclick: exportData }, '⭳ ' + t('تصدير نسخة JSON', 'Export JSON backup')),
        h('button', { class:'btn ghost', onclick: importData }, '⭱ ' + t('استيراد نسخة', 'Import backup')),
        h('button', { class:'btn ghost', onclick: () => confirmDialog(t('حذف كل البيانات التجريبية؟ (الاحتفاظ بما أضفته أنت)', 'Remove all demo records? (your own records are kept)'), () => { clearDemo(); render(); toast(t('تم حذف البيانات التجريبية', 'Demo data removed')); }) }, t('احذف البيانات التجريبية', 'Delete demo data')),
        h('button', { class:'btn danger', onclick: () => confirmDialog(t('استعادة البيانات التجريبية من جديد؟ ده هيمسح كل تعديلاتك.', 'Reset to demo data? This wipes your changes.'), () => { resetAll(); render(); }) }, t('إعادة ضبط كاملة', 'Full reset'))),
      h('div', { class:'muted', style:{ marginTop:'12px' } },
        sbOn()
          ? t('التخزين: قاعدة بيانات الشركة على السيرفر — كل مستخدم بيشوف نسخته، والتعديلات بتتحفظ فورًا وبتظهر على أي جهاز. التصدير نسخة احتياطية إضافية.',
              'Storage: the company database on the server — each user sees their own copy, changes save immediately and appear on any device. Export is an extra backup.')
          : t('التخزين: localStorage في نفس المتصفح (وضع تطوير محلي).', 'Storage: localStorage in this browser (local development mode).')))));
  return wrap;
}

function companyCard() {
  const co = Object.assign({ activity:'', services:[], clients:'' }, (S.db.meta && S.db.meta.company) || {});
  const nameIn = h('input', { class:'input', value: (S.db.meta.companyName || ''), placeholder: t('اسم الشركة', 'Company name') });
  const actIn = h('input', { class:'input', value: co.activity || '', placeholder: t('نشاط الشركة — مثال: استشارات معمارية وهندسية', 'Activity — e.g. architecture and engineering consultancy') });
  const cliIn = h('input', { class:'input', value: co.clients || '', placeholder: t('أنواع العملاء — أفراد، مطورون، شركات', 'Client types — individuals, developers, companies') });
  const chosen = new Set(co.services || []);
  const boxes = h('div', { class:'row', style:{ gap:'10px', flexWrap:'wrap', marginTop:'2px' } });
  Object.keys(ENUM.services).forEach(k => {
    const cb = h('input', { type:'checkbox' });
    cb.checked = chosen.has(k);
    cb.addEventListener('change', () => { if (cb.checked) chosen.add(k); else chosen.delete(k); });
    boxes.appendChild(h('label', { class:'row', style:{ gap:'6px', alignItems:'center', fontSize:'12.5px', cursor:'pointer' } }, cb, h('span', { text: label('services', k) })));
  });
  const save = () => {
    S.db.meta.companyName = nameIn.value.trim();
    S.db.meta.company = { activity: actIn.value.trim(), services: Array.from(chosen), clients: cliIn.value.trim() };
    saveDB(); log('company', 'Profile updated');
    toast(t('تم حفظ بيانات الشركة', 'Company profile saved'));
    render();
  };
  return h('div', { class:'card', style:{ marginBottom:'14px' } },
    h('div', { class:'hd' }, h('h2', {}, t('هوية الشركة', 'Company identity'))),
    h('div', { class:'bd' },
      h('div', { class:'form-grid' },
        h('div', { class:'field' }, h('label', {}, t('اسم الشركة', 'Company name')), nameIn,
          h('div', { class:'muted', text: t('فاضي = يظهر "المقر الافتراضي".', 'Empty = shows "Virtual Office".') })),
        h('div', { class:'field' }, h('label', {}, t('نشاط الشركة', 'Activity')), actIn),
        h('div', { class:'field' }, h('label', {}, t('أنواع العملاء', 'Client types')), cliIn),
        h('div', { class:'field' }, h('label', {}, t('اللغة', 'Language')),
          (() => { const sel = h('select', { class:'input' }, h('option', { value:'ar' }, 'العربية'), h('option', { value:'en' }, 'English')); sel.value = S.db.meta.lang; sel.addEventListener('change', () => { S.db.meta.lang = sel.value; saveDB(); render(); }); return sel; })()),
        h('div', { class:'field' }, h('label', {}, t('المظهر', 'Theme')),
          (() => { const sel = h('select', { class:'input' }, h('option', { value:'light' }, t('نهاري', 'Light')), h('option', { value:'dark' }, t('ليلي', 'Dark'))); sel.value = S.db.meta.theme; sel.addEventListener('change', () => { S.db.meta.theme = sel.value; saveDB(); applyTheme(); }); return sel; })())),
      h('div', { class:'field', style:{ marginTop:'12px' } },
        h('label', {}, t('خدمات الشركة', 'Services'), h('span', { class:'muted', style:{ fontWeight:'400' } }, ' — ' + t('اختار اللي بتقدمه فعلًا', 'pick the ones you actually offer'))),
        boxes),
      h('div', { class:'row', style:{ marginTop:'14px' } },
        h('button', { class:'btn', onclick: save }, t('حفظ', 'Save')))));
}

function teamCard() {
  const card = h('div', { class:'card', style:{ marginBottom:'14px' } });
  const hd = h('div', { class:'hd' }, h('h2', {}, t('الفريق والصلاحيات', 'Team & access')), h('div', { style:{ flex:'1' } }));
  if (can('accounts')) hd.appendChild(h('button', { class:'btn sm', onclick: inviteModal }, ic('plus', 16), t('دعوة عضو', 'Invite')));
  card.appendChild(hd);
  const box = h('div', { class:'bd' }, h('div', { class:'muted', text: t('بيتحميل…', 'Loading…') }));
  card.appendChild(box);
  card.appendChild(h('div', { class:'bd', style:{ borderTop:'1px solid var(--line)' } },
    h('div', { class:'muted', text: t('الدعوة: اكتب إيميل الشخص ودوره هنا، وبعدها هو يفتح نفس اللينك ويختار كلمة السر بنفس الإيميل — الصلاحيات بتتفعل تلقائيًا. الصلاحيات متطبقة على السيرفر، مش في المتصفح بس.',
      'Invite: add the person\'s email and role here; they open the same link, set a password with that email, and the role activates automatically. Permissions are enforced on the server, not just in the browser.') })));
  loadTeam(box);
  return card;
}

async function loadTeam(box) {
  try {
    const members = await sbSelect('profiles', 'select=id,email,full_name,role,employee_id,project_ids,active&order=created_at.asc');
    let invites = [];
    if (can('accounts')) {
      try { invites = await sbSelect('invites', 'select=email,full_name,role,employee_id,project_ids,accepted_at&order=created_at.desc'); } catch (e) { invites = []; }
    }
    box.innerHTML = '';
    const roleCell = (m) => {
      if (!can('accounts')) return label('roles', m.role);
      const sel = h('select', { class:'input', style:{ height:'30px', fontSize:'12px', minWidth:'132px' } });
      Object.keys(ENUM.roles).forEach(k => sel.appendChild(h('option', { value:k, text: label('roles', k) })));
      if (!ENUM.roles[m.role]) sel.appendChild(h('option', { value:m.role, text: m.role }));
      sel.value = m.role;
      sel.addEventListener('change', async () => {
        try { await sbPatch('profiles', 'id=eq.' + sbq(m.id), { role: sel.value }); toast(t('تم تحديث الدور', 'Role updated')); }
        catch (e) { toast(loginMessage(e), 'bad'); }
      });
      return sel;
    };
    box.appendChild(dataTable({
      rows: members,
      columns: [
        { label: t('الاسم', 'Name'), render: m => h('b', { text: m.full_name || m.email }) },
        { label: t('الإيميل', 'Email'), render: m => h('span', { dir:'ltr', text: m.email }) },
        { label: t('الدور', 'Role'), render: roleCell },
        { label: t('الموظف', 'Employee'), render: m => m.employee_id ? empName(m.employee_id) : '—' },
        { label: t('الحالة', 'Status'), render: m => m.active ? h('span', { class:'badge ok', text: t('مفعّل', 'Active') }) : h('span', { class:'badge', text: t('مستني تفعيل', 'Pending') }) }
      ]
    }));
    const pending = invites.filter(i => !i.accepted_at);
    if (pending.length) {
      box.appendChild(h('div', { style:{ margin:'14px 0 6px', fontWeight:'600', fontSize:'12.5px' }, text: t('دعوات لسه ما دخلتش', 'Invites not used yet') }));
      box.appendChild(dataTable({
        rows: pending,
        columns: [
          { label: t('الإيميل', 'Email'), render: i => h('span', { dir:'ltr', text: i.email }) },
          { label: t('الدور', 'Role'), render: i => label('roles', i.role) },
          { label: '', render: i => h('button', { class:'btn sm danger', onclick: () => confirmDialog(t('حذف الدعوة؟', 'Delete invite?'), async () => {
              try { await sbDelete('invites', 'email=eq.' + sbq(i.email)); render(); } catch (e) { toast(e.message, 'bad'); }
            }) }, '🗑') }
        ]
      }));
    }
  } catch (e) {
    box.innerHTML = '';
    box.appendChild(h('div', { class:'muted', text: t('تعذر تحميل الفريق: ', 'Could not load the team: ') + (e.message || '') }));
  }
}

function inviteModal() {
  formModal({
    title: t('دعوة عضو', 'Invite a member'),
    values: { role:'engineer' },
    fields: [
      { key:'email', label: t('الإيميل', 'Email'), required:true },
      { key:'fullName', label: t('الاسم', 'Full name') },
      { key:'role', label: t('الدور', 'Role'), type:'select', options: () => optEnum('roles').filter(o => o.value !== 'owner'), required:true },
      { key:'employeeId', label: t('مرتبط بموظف', 'Linked employee'), type:'select', options: () => optEmps() },
      { key:'projectId', label: t('مشروع (للعميل)', 'Project (for a client)'), type:'select', options: optProjects }
    ],
    onSubmit: async (v) => {
      try {
        await sbUpsert('invites', [{
          email: String(v.email || '').trim().toLowerCase(),
          full_name: v.fullName || '',
          role: v.role,
          employee_id: v.employeeId || null,
          project_ids: v.projectId ? [v.projectId] : []
        }], 'email');
        toast(t('تم حفظ الدعوة — ابعتله اللينك', 'Invite saved — send them the link'));
        render();
      } catch (e) { toast(loginMessage(e), 'bad'); }
    }
  });
}

function exportData() {
  const blob = new Blob([JSON.stringify(S.db, null, 2)], { type:'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'virtual-office-backup-' + todayISO() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  toast(t('تم تنزيل النسخة', 'Backup downloaded'));
}

function importData() {
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'application/json';
  inp.addEventListener('change', () => {
    const file = inp.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const db = JSON.parse(r.result);
        if (!db.meta) throw new Error('bad file');
        S.db = migrate(db); saveDB(); render(); toast(t('تم الاستيراد', 'Imported'));
      } catch (e) { toast(t('ملف غير صالح', 'Invalid file'), 'bad'); }
    };
    r.readAsText(file);
  });
  inp.click();
}
