/* ============================ PROJECTS ============================ */
function openProjectForm(id) {
  if (!can('projects')) return toast(t('صلاحية المالك أو مدير المشروع فقط', 'Owner or PM only'), 'bad');
  const p = id ? get('projects', id) : null;
  formModal({
    title: p ? t('تعديل مشروع', 'Edit project') : t('مشروع جديد', 'New project'),
    width: '720px',
    values: p || { type:'villa', status:'planning', start: todayISO(), end: todayISO(60) },
    fields: [
      { key:'name', label: t('اسم المشروع', 'Project name'), required:true },
      { key:'client', label: t('العميل', 'Client'), required:true },
      { key:'location', label: t('موقع المشروع', 'Location') },
      { key:'type', label: t('نوع المشروع', 'Project type'), type:'select', options: optEnum('projectType'), required:true },
      { key:'managerId', label: t('مدير المشروع', 'Project manager'), type:'select', required:true,
        options: () => {
          const o = optEmps();
          if (!o.length && S.session) o.push({ value: S.session.employeeId || S.session.id, label: (S.session.name || '') + ' — ' + t('مالك الشركة', 'Owner') });
          return o;
        } },
      { key:'status', label: t('الحالة', 'Status'), type:'select', options: optEnum('projectStatus'), required:true },
      { key:'start', label: t('تاريخ البداية', 'Start date'), type:'date', required:true },
      { key:'end', label: t('تاريخ التسليم', 'Delivery date'), type:'date', required:true },
      { key:'phasesText', label: t('مراحل المشروع (مفصولة بفاصلة)', 'Project phases (comma separated)'), full:true,
        hint: t('اتركها فاضية للمراحل القياسية التسعة. غيّر الترتيب أو أضف مرحلة خاصة بمشروعك — الحالة والتقدم بيتحفظوا للمراحل اللي بنفس الاسم.',
          'Leave empty for the nine standard stages. Reorder, remove or add a stage for this project — status and progress are kept for stages with the same name.') },
      { key:'notes', label: t('ملاحظات', 'Notes'), type:'textarea', full:true }
    ],
    onSubmit: (v) => {
      const STANDARD = ['concept','schematic','dd','detailed','shop','bim','coord','docs','delivery'];
      const custom = String(v.phasesText || '').split(/[,،]/).map(x => x.trim()).filter(Boolean);
      delete v.phasesText;
      if (p && custom.length) {
        const prev = p.phases || [];
        v.phases = custom.map((labelTxt, i) => {
          const hit = prev.find(ph => ph.key === labelTxt || ph.label === labelTxt ||
            (ENUM.phase[ph.key] && (ENUM.phase[ph.key].ar === labelTxt || ENUM.phase[ph.key].en === labelTxt)));
          if (hit) return hit;
          return STANDARD.indexOf(labelTxt) >= 0 ? { key: labelTxt, status: 'pending', progress: 0 } : { key: 'custom-' + i, label: labelTxt, status: 'pending', progress: 0 };
        });
      }
      if (p) { update('projects', p.id, v); }
      else {
        v.phases = STANDARD.map((k, i) => ({ key:k, status: i === 0 ? 'active' : 'pending', progress: 0 }));
        v.teamIds = [v.managerId]; v.isDemo = false; v.progress = 0;
        insert('projects', v);
      }
      toast(t('تم الحفظ', 'Saved')); render();
    }
  });
}

function viewProjects() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('المشروعات', 'Projects'), t('ملف مستقل لكل مشروع: المراحل، الفريق، الرسومات، الملفات.', 'Each project has its own file: phases, team, drawings, documents.'),
    can('projects') ? [h('button', { class:'btn', onclick: () => openProjectForm(null) }, ic('plus', 16), t('مشروع جديد', 'New project'))] : []));
  const rows = scopedProjects();
  wrap.appendChild(dataTable({
    rows,
    onRowClick: (p) => go('project', { id:p.id }),
    empty: t('لا مشروعات بعد.', 'No projects yet.'),
    columns: [
      { label: t('المشروع', 'Project'), render: p => h('div', { class:'stack' }, h('b', { text:p.name }), h('span', { class:'muted', text:p.client + (p.location ? ' · ' + p.location : '') })) },
      { label: t('النوع', 'Type'), render: p => label('projectType', p.type) },
      { label: t('مدير المشروع', 'Manager'), render: p => empCell(p.managerId) },
      { label: t('التسليم', 'Delivery'), render: p => { const d = daysLeft(p.end); return h('div', { class:'stack' }, h('span', { text: fmtDate(p.end) }), h('span', { class:'muted', text: d === null ? '' : d < 0 ? Math.abs(d) + ' ' + t('يوم تأخير', 'days late') : d + ' ' + t('يوم متبقي', 'days left') })); } },
      { label: t('الحالة', 'Status'), render: p => enumBadge('projectStatus', p.status) },
      { label: t('التقدم', 'Progress'), render: p => progressBar(projectProgress(p)) }
    ]
  }));
  return wrap;
}

function viewProjectDetail(params) {
  const p = get('projects', params.id);
  if (!p) return h('div', { class:'empty' }, t('المشروع غير موجود', 'Project not found'));
  const tasks = all('tasks').filter(x => x.projectId === p.id);
  const drawings = all('drawings').filter(x => x.projectId === p.id);
  const files = all('files').filter(x => x.projectId === p.id);
  const meetings = all('meetings').filter(x => x.projectId === p.id);
  const team = (p.teamIds || []).map(id => get('employees', id)).filter(Boolean);

  const wrap = h('div', {});
  wrap.appendChild(h('div', { class:'row', style:{ justifyContent:'space-between', marginBottom:'12px' } },
    h('div', { class:'row' },
      h('button', { class:'iconbtn', onclick: () => go('projects') }, isRTL() ? '→' : '←'),
      h('div', {}, h('h1', { text:p.name }), h('div', { class:'muted', text:p.client + (p.location ? ' · ' + p.location : '') }))),
    h('div', { class:'row' },
      enumBadge('projectStatus', p.status),
      can('projects') ? h('button', { class:'btn ghost', onclick: () => openProjectForm(p.id) }, t('تعديل', 'Edit')) : null)));

  if (p.id === 'prj-villa') {
    wrap.appendChild(h('div', { class:'card', style:{ marginBottom:'14px', borderColor:'var(--gold)' } },
      h('div', { class:'bd' }, h('div', { class:'row', style:{ justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'10px' } },
        h('div', { style:{ minWidth:0 } },
          h('b', { text: t('موديل الفيلا واللوحات المعمارية', 'Villa model and architectural sheets') }),
          h('div', { class:'muted', text: t('موديل تفاعلي ثلاثي الأبعاد (الدور الأرضي والأول) + ' + VILLA.sheetIndex().length + ' لوحة A3 تفتح وتتحمل.', 'Interactive 3D model (ground and first floor) plus ' + VILLA.sheetIndex().length + ' A3 sheets to open and download.') })),
        h('button', { class:'btn', onclick: () => go('villa', { id: p.id }) }, ic('cube', 16), t('افتح الموديل واللوحات', 'Open model and sheets'))))));
  }

  wrap.appendChild(h('div', { class:'grid g4', style:{ marginBottom:'14px' } },
    kpiCard(projectProgress(p) + '%', t('التقدم الكلي', 'Overall progress'), null, t('محسوب من المراحل', 'From phases')),
    kpiCard(tasks.length, t('مهام', 'Tasks'), null, tasks.filter(x => x.status !== 'done').length + ' ' + t('مفتوحة', 'open')),
    kpiCard(drawings.length, t('رسومات', 'Drawings'), null, drawings.filter(d => !['approved','approvedcomments'].includes(d.status)).length + ' ' + t('غير معتمدة', 'not approved')),
    kpiCard(files.length, t('ملفات', 'Documents'), null, t('في مكتبة المشروع', 'In the library'))));

  /* phases */
  const phaseRows = (p.phases || []).map((ph, idx) => {
    const def = ph.label ? { ar: ph.label, en: ph.label } : (ENUM.phase[ph.key] || { ar:ph.key, en:ph.key });
    return h('tr', {},
      h('td', {}, h('b', { text: (idx + 1) + '. ' + (lang() === 'en' ? def.en : def.ar) })),
      h('td', {}, can('projects') ? (() => {
        const sel = h('select', { class:'input', style:{ padding:'4px 8px' } }, ...Object.keys(ENUM.phaseStatus).map(k => {
          const o = h('option', { value:k }, label('phaseStatus', k)); if (k === ph.status) o.selected = true; return o;
        }));
        sel.addEventListener('change', () => { ph.status = sel.value; ph.progress = sel.value === 'done' ? 100 : ph.progress; p.progress = projectProgress(p); update('projects', p.id, { phases:p.phases, progress:p.progress }); render(); });
        return sel;
      })() : enumBadge('phaseStatus', ph.status)),
      h('td', {}, progressBar(ph.progress || 0)),
      h('td', {}, can('projects') ? (() => {
        const inp = h('input', { class:'input', type:'range', min:0, max:100, value: ph.progress || 0, style:{ padding:'0' } });
        inp.addEventListener('change', () => { ph.progress = Number(inp.value); if (ph.progress === 100) ph.status = 'done'; p.progress = projectProgress(p); update('projects', p.id, { phases:p.phases, progress:p.progress }); render(); });
        return inp;
      })() : h('span', { class:'muted' }, (ph.progress || 0) + '%')));
  });

  const left = h('div', { class:'grid', style:{ gap:'14px' } });
  left.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('مراحل المشروع', 'Project phases')), h('div', { style:{ flex:'1' } }),
      h('span', { class:'muted', text: t('يمكن تخصيصها من الإعدادات', 'Editable per project') })),
    h('div', { class:'tbl-wrap' }, h('table', {}, h('thead', {}, h('tr', {},
      h('th', {}, t('المرحلة', 'Phase')), h('th', {}, t('الحالة', 'Status')), h('th', {}, t('التقدم', 'Progress')), h('th', {}, t('ضبط', 'Set')))), h('tbody', {}, phaseRows)))));

  left.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('المهام', 'Tasks')), h('div', { style:{ flex:'1' } }),
      can('tasks') ? h('button', { class:'btn sm', onclick: () => openTaskForm(null, { projectId:p.id }) }, ic('plus', 16), t('مهمة', 'Task')) : null),
    dataTable({
      rows: tasks, empty: t('لا مهام على المشروع', 'No tasks on this project'),
      onRowClick: (r) => openTaskForm(r.id),
      columns: [
        { label: t('المهمة', 'Task'), render: r => r.title },
        { label: t('القسم', 'Dept'), render: r => deptName(r.deptId) },
        { label: t('المسؤول', 'Owner'), render: r => empCell(r.assigneeId) },
        { label: t('الموعد', 'Deadline'), render: r => fmtDate(r.deadline) },
        { label: t('الحالة', 'Status'), render: r => enumBadge('taskStatus', r.status) }
      ]
    })));

  left.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('الرسومات التنفيذية', 'Shop drawings')), h('div', { style:{ flex:'1' } }),
      can('drawings') ? h('button', { class:'btn sm', onclick: () => openDrawingForm(null, { projectId:p.id }) }, ic('plus', 16), t('رسمة', 'Drawing')) : null),
    dataTable({
      rows: drawings, empty: t('لا رسومات', 'No drawings'),
      onRowClick: (r) => openDrawingForm(r.id),
      columns: [
        { label: t('الرقم', 'No.'), render: r => h('b', { text:r.number }) },
        { label: t('العنوان', 'Title'), render: r => nameOf(r) },
        { label: t('الريفجن', 'Rev'), render: r => h('span', { class:'badge gold' }, r.rev || 'A') },
        { label: t('الحالة', 'Status'), render: r => enumBadge('drawingStatus', r.status) }
      ]
    })));

  const right = h('div', { class:'grid', style:{ gap:'14px' } });
  right.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('الفريق', 'Team'))),
    h('div', { class:'bd' },
      h('div', { class:'chips', style:{ marginBottom:'10px' } }, team.map(e => h('span', { class:'pill', style:{ cursor:'pointer' }, onclick: () => openEmployeeCard(e.id) }, e.name))),
      can('projects') ? (() => {
        const sel = h('select', { class:'input' }, h('option', { value:'' }, t('أضف عضو للفريق…', 'Add team member…')),
          ...all('employees').filter(e => !(p.teamIds || []).includes(e.id)).map(e => h('option', { value:e.id }, e.name)));
        sel.addEventListener('change', () => { if (!sel.value) return; p.teamIds = (p.teamIds || []).concat(sel.value); update('projects', p.id, { teamIds:p.teamIds }); render(); });
        return sel;
      })() : null)));

  right.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('بيانات المشروع', 'Project data'))),
    h('div', { class:'bd' }, h('dl', { class:'kv' },
      h('dt', {}, t('النوع', 'Type')), h('dd', { text: label('projectType', p.type) }),
      h('dt', {}, t('مدير المشروع', 'Manager')), h('dd', { text: empName(p.managerId) }),
      h('dt', {}, t('البداية', 'Start')), h('dd', { text: fmtDate(p.start) }),
      h('dt', {}, t('التسليم', 'Delivery')), h('dd', { text: fmtDate(p.end) }),
      h('dt', {}, t('ملاحظات', 'Notes')), h('dd', { text: p.notes || '—' })))));

  right.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('الملفات', 'Documents')), h('div', { style:{ flex:'1' } }),
      can('files') ? h('button', { class:'btn sm', onclick: () => openFileForm(null, { projectId:p.id }) }, ic('plus', 16), t('ملف', 'File')) : null),
    dataTable({
      rows: files, empty: t('لا ملفات', 'No files'),
      columns: [
        { label: t('الملف', 'File'), render: f => h('div', { class:'stack' }, h('b', { text:f.name }), h('span', { class:'muted', text: label('fileType', f.type) })) },
        { label: 'Rev', render: f => f.rev || '—' },
        { label: '', render: f => {
            if (f.fileMeta && f.fileMeta.path) return h('button', { class:'badge info', style:{ border:0, cursor:'pointer' }, onclick: (e) => { e.stopPropagation(); openStoredFile(f.fileMeta); } }, t('فتح الملف', 'Open file'));
            if (f.link) return h('a', { class:'badge info', href:f.link, target:'_blank', rel:'noopener' }, t('فتح', 'Open'));
            return h('span', { class:'muted' }, '—');
          } }
      ]
    })));

  /* project revision history: every issue of a drawing or a document, newest first */
  const revs = [];
  files.forEach(f => revs.push({ at: f.date || '', kind: t('ملف', 'Document'), what: f.name, rev: f.rev || 'A', who: '', note: label('fileType', f.type) }));
  drawings.forEach(d => (d.revisions || []).forEach(r => revs.push({ at: r.date || '', kind: t('رسمة', 'Drawing'), what: d.number + ' — ' + nameOf(d), rev: r.rev || 'A', who: r.by ? empName(r.by) : '', note: label('drawingStatus', r.status) + (r.note ? ' · ' + r.note : '') })));
  revs.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  right.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('سجل إصدارات المشروع', 'Project revision history')), h('div', { style:{ flex:'1' } }),
      h('span', { class:'muted', text: revs.length + ' ' + t('إصدار', 'issues') })),
    dataTable({
      rows: revs.slice(0, 40), empty: t('لا إصدارات مسجلة بعد', 'No revisions recorded yet'),
      columns: [
        { label: t('التاريخ', 'Date'), render: r => fmtDate(r.at) },
        { label: t('النوع', 'Type'), render: r => h('span', { class:'badge' }, r.kind) },
        { label: t('العنصر', 'Item'), render: r => r.what },
        { label: 'Rev', render: r => h('span', { class:'badge gold' }, r.rev) },
        { label: t('تفاصيل', 'Detail'), render: r => h('span', { class:'muted', text: [r.note, r.who].filter(Boolean).join(' · ') }) }
      ]
    })));

  right.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('الاجتماعات', 'Meetings'))),
    dataTable({
      rows: meetings, empty: t('لا اجتماعات', 'No meetings'),
      onRowClick: (m) => openMeetingCard(m.id),
      columns: [
        { label: t('الاجتماع', 'Meeting'), render: m => nameOf(m) },
        { label: t('التاريخ', 'Date'), render: m => fmtDateTime(m.date) }
      ]
    })));

  wrap.appendChild(h('div', { style:{ display:'grid', gridTemplateColumns:'minmax(0,1.6fr) minmax(0,1fr)', gap:'14px' }, class:'project-grid' }, left, right));
  return wrap;
}

/* ============================ TASKS ============================ */
function openTaskForm(id, preset) {
  if (!can('tasks')) return toast(t('صلاحية محدودة', 'Not permitted'), 'bad');
  const tk = id ? get('tasks', id) : null;
  const base = tk || Object.assign({ status:'new', priority:'normal', start: todayISO(), deadline: todayISO(7) }, preset || {});
  formModal({
    title: tk ? t('تعديل مهمة', 'Edit task') : t('مهمة جديدة', 'New task'),
    width: '720px',
    values: base,
    fields: [
      { key:'title', label: t('عنوان المهمة', 'Task title'), required:true, full:true },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects, required:true },
      { key:'deptId', label: t('القسم', 'Department'), type:'select', options: optDepts, required:true },
      { key:'assigneeId', label: t('الموظف المسؤول', 'Assigned to'), type:'select', options: () => optEmps(), required:true },
      { key:'reviewerId', label: t('المسؤول عن المراجعة', 'Reviewer'), type:'select', options: () => optEmps() },
      { key:'start', label: t('تاريخ البداية', 'Start date'), type:'date' },
      { key:'deadline', label: t('موعد التسليم', 'Deadline'), type:'date', required:true },
      { key:'priority', label: t('الأولوية', 'Priority'), type:'select', options: optEnum('priority'), required:true },
      { key:'status', label: t('الحالة', 'Status'), type:'select', options: optEnum('taskStatus'), required:true },
      { key:'deliverable', label: t('المخرج المطلوب', 'Required deliverable') },
      { key:'attachment', label: t('مرفق المهمة', 'Task attachment'), type:'file', metaKey:'attachmentMeta', prefix:'tasks', full:true,
        hint: t('أي ملف بيخص المهمة — مرجع، صورة، جدول (حد أقصى 25 ميجا).', 'Any file for this task — a reference, an image, a sheet (max 25 MB).') },
      { key:'notes', label: t('ملاحظات', 'Notes'), type:'textarea', full:true }
    ],
    onSubmit: (v) => {
      if (tk) { update('tasks', tk.id, v); }
      else { insert('tasks', Object.assign({ isDemo:false, handovers:[] }, v)); }
      toast(t('تم الحفظ', 'Saved')); render();
    }
  });
}

function openHandover(taskId) {
  const tk = get('tasks', taskId);
  if (!tk) return;
  const fromEmp = get('employees', tk.assigneeId);
  formModal({
    title: t('تحويل المهمة لقسم آخر', 'Hand over to another department'),
    intro: t('التحويل بيسجّل: مين سلّم، المخرجات، الملاحظات، المسؤول عن الخطوة الجاية، والتاريخ والوقت.', 'The handover records who delivered, the outputs, notes, who owns the next step, and the exact timestamp.'),
    values: { fromDept: tk.deptId },
    fields: [
      { key:'toDept', label: t('القسم المستلم', 'Receiving department'), type:'select', options: optDepts, required:true },
      { key:'toId', label: t('المسؤول عن الخطوة التالية', 'Next responsible'), type:'select', options: () => optEmps(), required:true },
      { key:'files', label: t('المخرجات / الملفات المسلّمة', 'Delivered outputs / files') },
      { key:'note', label: t('ملاحظات التسليم', 'Handover notes'), type:'textarea', full:true }
    ],
    submitLabel: t('تسجيل التحويل', 'Record handover'),
    onSubmit: (v) => {
      tk.handovers = tk.handovers || [];
      tk.handovers.push({ at: new Date().toISOString(), fromId: tk.assigneeId, fromDept: tk.deptId, toId: v.toId, toDept: v.toDept, files: v.files, note: v.note, by: (S.session && S.session.name) || '' });
      update('tasks', tk.id, { handovers: tk.handovers, deptId: v.toDept, assigneeId: v.toId });
      log('handover', tk.title + ' → ' + deptName(v.toDept));
      toast(t('تم تسجيل التحويل', 'Handover recorded')); closeOverlays(); render();
    }
  });
}

function openTaskCard(id) {
  const tk = get('tasks', id);
  if (!tk) return;
  const body = h('div', {},
    h('div', { class:'row', style:{ justifyContent:'space-between', marginBottom:'10px' } },
      h('h2', { text:tk.title }), enumBadge('taskStatus', tk.status)),
    h('dl', { class:'kv' },
      h('dt', {}, t('المشروع', 'Project')), h('dd', { text: projName(tk.projectId) }),
      h('dt', {}, t('القسم', 'Department')), h('dd', { text: deptName(tk.deptId) }),
      h('dt', {}, t('المسؤول', 'Assigned')), h('dd', {}, empCell(tk.assigneeId)),
      h('dt', {}, t('المراجع', 'Reviewer')), h('dd', {}, tk.reviewerId ? empCell(tk.reviewerId) : '—'),
      h('dt', {}, t('الموعد', 'Deadline')), h('dd', { text: fmtDate(tk.deadline) }),
      h('dt', {}, t('الأولوية', 'Priority')), h('dd', {}, enumBadge('priority', tk.priority)),
      h('dt', {}, t('المخرج', 'Deliverable')), h('dd', { text: tk.deliverable || '—' }),
      h('dt', {}, t('المرفق', 'Attachment')), h('dd', {}, tk.attachmentMeta && tk.attachmentMeta.path
        ? h('div', { class:'row', style:{ gap:'8px', alignItems:'center', flexWrap:'wrap' } },
            h('button', { class:'badge info', style:{ border:0, cursor:'pointer' }, onclick: () => openStoredFile(tk.attachmentMeta) }, t('فتح المرفق', 'Open attachment')),
            h('span', { class:'muted', text: (tk.attachmentMeta.name || '') + (tk.attachmentMeta.size ? ' · ' + fmtBytes(tk.attachmentMeta.size) : '') }))
        : h('span', { class:'muted' }, '—')),
      h('dt', {}, t('ملاحظات', 'Notes')), h('dd', { text: tk.notes || '—' })),
    sectionTitle(t('سجل التحويلات', 'Handover log')),
    (tk.handovers || []).length ? h('div', { class:'timeline' }, tk.handovers.map(hv => h('div', { class:'item' },
      h('div', { style:{ fontSize:'12.5px' } }, h('b', { text: empName(hv.fromId) }), ' → ', h('b', { text: empName(hv.toId) }), ' (' + deptName(hv.toDept) + ')'),
      h('div', { class:'muted', text: [hv.files, hv.note].filter(Boolean).join(' · ') }),
      h('div', { class:'muted', text: fmtDateTime(hv.at) })))) : h('div', { class:'muted', text: t('لا تحويلات', 'No handovers yet')}),
    h('div', { class:'row', style:{ marginTop:'14px' } },
      Object.keys(ENUM.taskStatus).map(k => h('button', { class:'iconbtn' + (tk.status === k ? ' on' : ''), onclick: () => { update('tasks', tk.id, { status:k }); closeOverlays(); render(); } }, label('taskStatus', k))))
  );
  const footer = [];
  if (can('tasks')) {
    footer.push(h('button', { class:'btn ghost', onclick: () => { closeOverlays(); openTaskForm(id); } }, t('تعديل', 'Edit')));
    footer.push(h('button', { class:'btn', onclick: () => { closeOverlays(); openHandover(id); } }, t('تحويل لقسم', 'Hand over')));
  }
  openDrawer({ title: t('تفاصيل المهمة', 'Task details'), body, footer });
}

function viewTasks() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('المهام اليومية', 'Daily tasks'), t('كل مهمة لها مشروع وقسم ومسؤول وموعد ومخرج مطلوب.', 'Every task has a project, department, owner, deadline and deliverable.'),
    can('tasks') ? [h('button', { class:'btn', onclick: () => openTaskForm(null) }, ic('plus', 16), t('مهمة جديدة', 'New task'))] : []));

  const f = S.filter.tasks || (S.filter.tasks = { status:'', deptId:'', projectId:'', q:'' });
  const bar = h('div', { class:'row', style:{ marginBottom:'12px' } });
  const selStatus = h('select', { class:'input', style:{ width:'auto' } }, h('option', { value:'' }, t('كل الحالات', 'All statuses')), ...Object.keys(ENUM.taskStatus).map(k => { const o = h('option', { value:k }, label('taskStatus', k)); if (f.status === k) o.selected = true; return o; }));
  selStatus.addEventListener('change', () => { f.status = selStatus.value; render(); });
  const selDept = h('select', { class:'input', style:{ width:'auto' } }, h('option', { value:'' }, t('كل الأقسام', 'All departments')), ...optDepts().map(d => { const o = h('option', { value:d.value }, d.label); if (f.deptId === d.value) o.selected = true; return o; }));
  selDept.addEventListener('change', () => { f.deptId = selDept.value; render(); });
  const selProj = h('select', { class:'input', style:{ width:'auto' } }, h('option', { value:'' }, t('كل المشروعات', 'All projects')), ...optProjects().map(d => { const o = h('option', { value:d.value }, d.label); if (f.projectId === d.value) o.selected = true; return o; }));
  selProj.addEventListener('change', () => { f.projectId = selProj.value; render(); });
  const search = h('input', { class:'input', style:{ width:'220px' }, placeholder: t('ابحث في المهام…', 'Search tasks…'), value: f.q });
  search.addEventListener('input', () => { f.q = search.value; render(); setTimeout(() => { const el = document.querySelector('[data-search="tasks"]'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 0); });
  search.dataset.search = 'tasks';
  bar.append(selStatus, selDept, selProj, search);
  wrap.appendChild(bar);

  const rows = visible(all('tasks')).filter(x =>
    (!f.status || x.status === f.status) &&
    (!f.deptId || x.deptId === f.deptId) &&
    (!f.projectId || x.projectId === f.projectId) &&
    (!f.q || (x.title + ' ' + (x.deliverable || '')).toLowerCase().includes(f.q.toLowerCase())));

  wrap.appendChild(dataTable({
    rows,
    onRowClick: (r) => openTaskCard(r.id),
    empty: t('لا مهام مطابقة', 'No matching tasks'),
    columns: [
      { label: t('المهمة', 'Task'), render: r => h('div', { class:'stack' }, h('b', { text:r.title }), h('span', { class:'muted', text: projName(r.projectId) + ' · ' + deptName(r.deptId) })) },
      { label: t('المسؤول', 'Owner'), render: r => empCell(r.assigneeId) },
      { label: t('الموعد', 'Deadline'), render: r => { const d = daysLeft(r.deadline); const late = d !== null && d < 0 && r.status !== 'done'; return h('span', { class:'badge ' + (late ? 'bad' : d === 0 ? 'warn' : '') }, fmtDate(r.deadline)); } },
      { label: t('الأولوية', 'Priority'), render: r => enumBadge('priority', r.priority) },
      { label: t('الحالة', 'Status'), render: r => enumBadge('taskStatus', r.status) },
      { label: t('تحويلات', 'Handovers'), render: r => String((r.handovers || []).length) },
      { label: '', render: r => can('tasks') ? h('div', { class:'row', style:{ gap:'4px' } },
          h('button', { class:'btn sm ghost', onclick: (e) => { e.stopPropagation(); openTaskForm(r.id); } }, '✎'),
          h('button', { class:'btn sm ghost', onclick: (e) => { e.stopPropagation(); openHandover(r.id); } }, '⇄'),
          h('button', { class:'btn sm danger', onclick: (e) => { e.stopPropagation(); confirmDialog(t('حذف المهمة؟', 'Delete this task?'), () => { remove('tasks', r.id); render(); }); } }, '🗑')) : null }
    ]
  }));
  return wrap;
}

/* ============================ SHOP DRAWINGS ============================ */
function openDrawingForm(id, preset) {
  if (!can('drawings')) return toast(t('صلاحية محدودة', 'Not permitted'), 'bad');
  const d = id ? get('drawings', id) : null;
  const base = d || Object.assign({ status:'notstarted', rev:'A', discipline:'arch_plans', submission: todayISO(), projectId: (all('projects')[0] || {}).id }, preset || {});
  formModal({
    title: d ? t('تعديل رسمة', 'Edit drawing') : t('رسمة جديدة', 'New drawing'),
    width: '720px',
    values: base,
    fields: [
      { key:'number', label: t('رقم الرسمة', 'Drawing number'), required:true },
      { key:'titleAr', label: t('عنوان الرسمة (عربي)', 'Title (Arabic)'), required:true },
      { key:'titleEn', label: t('عنوان الرسمة (إنجليزي)', 'Title (English)') },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects, required:true },
      { key:'discipline', label: t('التخصص', 'Discipline'), type:'select', options: optEnum('discipline'), required:true },
      { key:'engineerId', label: t('المهندس المسؤول', 'Responsible engineer'), type:'select', options: () => optEmps(), required:true },
      { key:'deptId', label: t('القسم', 'Department'), type:'select', options: optDepts, required:true },
      { key:'rev', label: t('الريفجن', 'Revision'), required:true },
      { key:'submission', label: t('تاريخ التسليم', 'Submission date'), type:'date' },
      { key:'status', label: t('حالة المراجعة', 'Review status'), type:'select', options: optEnum('drawingStatus'), required:true },
      { key:'approvedBy', label: t('اعتمدها', 'Approved by') },
      { key:'file', label: t('ملف الرسمة', 'Drawing file'), type:'file', metaKey:'fileMeta', prefix:'drawings', full:true,
        hint: t('ارفع الـ PDF أو الـ DWG (حد أقصى 25 ميجا) — بيتخزن في مساحة الشركة الخاصة.', 'Upload the PDF or DWG (max 25 MB) — it is stored in the company private storage.') },
      { key:'comments', label: t('ملاحظات', 'Comments'), type:'textarea', full:true }
    ],
    onSubmit: (v) => {
      if (d) update('drawings', d.id, v);
      else { v.revisions = [{ rev: v.rev || 'A', date: v.submission || todayISO(), status: v.status, by: v.engineerId, note: t('الإصدار الأول', 'First issue') }]; v.isDemo = false; insert('drawings', v); }
      toast(t('تم الحفظ', 'Saved')); render();
    }
  });
}

function openDrawingCard(id) {
  const d = get('drawings', id);
  if (!d) return;
  const nextRev = () => { const cur = String(d.rev || 'A'); return String.fromCharCode(cur.charCodeAt(0) + 1); };
  const body = h('div', {},
    h('div', { class:'row', style:{ justifyContent:'space-between' } }, h('h2', { text:d.number + ' — ' + nameOf(d) }), enumBadge('drawingStatus', d.status)),
    h('dl', { class:'kv', style:{ marginTop:'10px' } },
      h('dt', {}, t('المشروع', 'Project')), h('dd', { text: projName(d.projectId) }),
      h('dt', {}, t('التخصص', 'Discipline')), h('dd', { text: label('discipline', d.discipline) }),
      h('dt', {}, t('المهندس', 'Engineer')), h('dd', {}, empCell(d.engineerId)),
      h('dt', {}, t('الريفجن الحالي', 'Current revision')), h('dd', {}, h('span', { class:'badge gold' }, d.rev || 'A')),
      h('dt', {}, t('تاريخ التسليم', 'Submission')), h('dd', { text: fmtDate(d.submission) }),
      h('dt', {}, t('اعتمدها', 'Approved by')), h('dd', { text: d.approvedBy || '—' }),
      h('dt', {}, t('الملف', 'File')), h('dd', {}, d.fileMeta && d.fileMeta.path
        ? h('div', { class:'row', style:{ gap:'8px', alignItems:'center', flexWrap:'wrap' } },
            h('button', { class:'badge info', style:{ border:0, cursor:'pointer' }, onclick: () => openStoredFile(d.fileMeta) }, t('فتح الملف', 'Open file')),
            h('span', { class:'muted', text: (d.fileMeta.name || '') + (d.fileMeta.size ? ' · ' + fmtBytes(d.fileMeta.size) : '') }))
        : h('span', { text: d.file || '—' })),
      h('dt', {}, t('ملاحظات', 'Comments')), h('dd', { text: d.comments || '—' })),
    sectionTitle(t('سجل الريفجنات', 'Revision history')),
    (d.revisions || []).length ? h('div', { class:'timeline' }, d.revisions.slice().reverse().map(r => h('div', { class:'item' },
      h('div', { class:'row', style:{ justifyContent:'space-between' } }, h('b', { text:'Rev ' + r.rev }), enumBadge('drawingStatus', r.status)),
      h('div', { class:'muted', text: fmtDate(r.date) + ' · ' + empName(r.by) }),
      r.note ? h('div', { class:'muted', text:r.note }) : null))) : h('div', { class:'muted', text: t('لا إصدارات مسجلة', 'No revisions recorded') })
  );
  const footer = [];
  if (can('drawings')) {
    footer.push(h('button', { class:'btn ghost', onclick: () => { closeOverlays(); openDrawingForm(id); } }, t('تعديل', 'Edit')));
    footer.push(h('button', { class:'btn', onclick: () => {
      const nr = nextRev();
      d.revisions = d.revisions || [];
      d.revisions.push({ rev: nr, date: todayISO(), status: 'inprogress', by: d.engineerId, note: t('إصدار جديد', 'New revision') });
      update('drawings', id, { rev: nr, status:'inprogress', revisions: d.revisions });
      toast(t('تم إنشاء ريفجن ', 'New revision ') + nr); closeOverlays(); render();
    } }, t('ريفجن جديد', 'New revision')));
  }
  openDrawer({ title: t('الرسمة', 'Drawing'), body, footer });
}

function viewDrawings() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('الرسومات التنفيذية', 'Shop drawings'), t('متابعة كل رسمة بالريفجن وحالة المراجعة والاعتماد.', 'Track every drawing with revisions, review and approval status.'),
    can('drawings') ? [h('button', { class:'btn', onclick: () => openDrawingForm(null) }, ic('plus', 16), t('رسمة جديدة', 'New drawing'))] : []));

  const f = S.filter.drawings || (S.filter.drawings = { status:'', projectId:'' });
  const bar = h('div', { class:'row', style:{ marginBottom:'12px' } });
  const sel = h('select', { class:'input', style:{ width:'auto' } }, h('option', { value:'' }, t('كل الحالات', 'All statuses')), ...Object.keys(ENUM.drawingStatus).map(k => { const o = h('option', { value:k }, label('drawingStatus', k)); if (f.status === k) o.selected = true; return o; }));
  sel.addEventListener('change', () => { f.status = sel.value; render(); });
  const selP = h('select', { class:'input', style:{ width:'auto' } }, h('option', { value:'' }, t('كل المشروعات', 'All projects')), ...optProjects().map(k => { const o = h('option', { value:k.value }, k.label); if (f.projectId === k.value) o.selected = true; return o; }));
  selP.addEventListener('change', () => { f.projectId = selP.value; render(); });
  bar.append(sel, selP);
  wrap.appendChild(bar);

  const rows = visible(all('drawings')).filter(x => (!f.status || x.status === f.status) && (!f.projectId || x.projectId === f.projectId));
  wrap.appendChild(dataTable({
    rows, onRowClick: (r) => openDrawingCard(r.id), empty: t('لا رسومات مطابقة', 'No matching drawings'),
    columns: [
      { label: t('الرقم', 'No.'), render: r => h('b', { text:r.number }) },
      { label: t('العنوان', 'Title'), render: r => h('div', { class:'stack' }, h('span', { text: nameOf(r) }), h('span', { class:'muted', text: label('discipline', r.discipline) })) },
      { label: t('المشروع', 'Project'), render: r => projName(r.projectId) },
      { label: t('المهندس', 'Engineer'), render: r => empCell(r.engineerId) },
      { label: 'Rev', render: r => h('span', { class:'badge gold' }, r.rev || 'A') },
      { label: t('التسليم', 'Submission'), render: r => fmtDate(r.submission) },
      { label: t('الحالة', 'Status'), render: r => enumBadge('drawingStatus', r.status) },
      { label: '', render: r => can('drawings') ? h('div', { class:'row', style:{ gap:'4px' } },
          h('button', { class:'btn sm ghost', onclick: (e) => { e.stopPropagation(); openDrawingForm(r.id); } }, '✎'),
          h('button', { class:'btn sm danger', onclick: (e) => { e.stopPropagation(); confirmDialog(t('حذف الرسمة؟', 'Delete this drawing?'), () => { remove('drawings', r.id); render(); }); } }, '🗑')) : null }
    ]
  }));
  return wrap;
}

/* ============================ BIM ============================ */
function viewBim() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('لوحة BIM', 'BIM board'), t('متابعة يدوية للنماذج والتعارضات والمراجعات والتسليمات — بدون أي تكامل فعلي مع Revit أو Navisworks.', 'Manual tracking of models, clashes, reviews and deliverables — no live Revit or Navisworks integration.'),
    []));
  const tab = S.filter.bimTab || (S.filter.bimTab = 'models');
  const tabs = h('div', { class:'tabs' });
  [['models', t('النماذج و LOD', 'Models & LOD')], ['clashes', t('التعارضات', 'Clash detection')], ['reviews', t('مراجعات Navisworks', 'Navisworks reviews')], ['deliverables', t('التسليمات و BEP', 'Deliverables & BEP')], ['issues', t('مشاكل التنسيق', 'Coordination issues')]].forEach(([k, lbl]) => {
    tabs.appendChild(h('button', { class: tab === k ? 'active' : '', onclick: () => { S.filter.bimTab = k; render(); } }, lbl));
  });
  wrap.appendChild(tabs);

  const bim = S.db.bim;
  const canEdit = can('bim');
  const mk = (coll, fields, columns, title) => {
    const list = bim[coll];
    return h('div', { class:'card' },
      h('div', { class:'hd' }, h('h2', {}, title), h('div', { style:{ flex:'1' } }),
        canEdit ? h('button', { class:'btn sm', onclick: () => formModal({
          title: t('إضافة', 'Add') + ' — ' + title,
          values: { projectId: (all('projects')[0] || {}).id, date: todayISO() },
          fields,
          onSubmit: (v) => { v.isDemo = false; insertBim(coll, v); render(); toast(t('تم الحفظ', 'Saved')); }
        }) }, ic('plus', 16), t('إضافة', 'Add')) : null),
      dataTable({
        rows: list, empty: t('لا عناصر', 'No items'),
        columns: columns.concat([{ label:'', render: r => canEdit ? h('button', { class:'btn sm danger', onclick: () => confirmDialog(t('حذف العنصر؟', 'Delete this item?'), () => { removeBim(coll, r.id); render(); }) }, '🗑') : null }])
      }));
  };

  if (tab === 'models') {
    wrap.appendChild(mk('models', [
      { key:'name', label: t('اسم النموذج', 'Model name'), required:true },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects, required:true },
      { key:'discipline', label: t('التخصص', 'Discipline'), required:true },
      { key:'lod', label: t('LOD', 'LOD'), type:'select', options: optEnum('lod'), required:true },
      { key:'rev', label: t('الريفجن', 'Revision'), required:true },
      { key:'status', label: t('الحالة', 'Status'), type:'select', options: optEnum('taskStatus'), required:true },
      { key:'ownerId', label: t('المسؤول', 'Owner'), type:'select', options: () => optEmps(), required:true },
      { key:'updated', label: t('آخر تحديث', 'Last update'), type:'date' }
    ], [
      { label: t('النموذج', 'Model'), render: r => h('b', { text:r.name }) },
      { label: t('المشروع', 'Project'), render: r => projName(r.projectId) },
      { label: 'LOD', render: r => label('lod', r.lod) },
      { label: 'Rev', render: r => r.rev },
      { label: t('الحالة', 'Status'), render: r => enumBadge('taskStatus', r.status) },
      { label: t('المسؤول', 'Owner'), render: r => empCell(r.ownerId) },
      { label: t('آخر تحديث', 'Updated'), render: r => fmtDate(r.updated) }
    ], t('النماذج و LOD', 'Models & LOD')));
  } else if (tab === 'clashes') {
    wrap.appendChild(mk('clashes', [
      { key:'title', label: t('وصف التعارض', 'Clash'), required:true, full:true },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects, required:true },
      { key:'zone', label: t('المكان / المحور', 'Zone / Grid'), required:true },
      { key:'severity', label: t('الخطورة', 'Severity'), type:'select', options: [{value:'high',label:t('عالية','High')},{value:'medium',label:t('متوسطة','Medium')},{value:'low',label:t('منخفضة','Low')}], required:true },
      { key:'status', label: t('الحالة', 'Status'), type:'select', options: optEnum('clashStatus'), required:true },
      { key:'ownerId', label: t('المسؤول', 'Owner'), type:'select', options: () => optEmps(), required:true },
      { key:'date', label: t('التاريخ', 'Date'), type:'date' },
      { key:'note', label: t('ملاحظات', 'Notes'), type:'textarea', full:true }
    ], [
      { label: t('التعارض', 'Clash'), render: r => h('b', { text:r.title }) },
      { label: t('المشروع', 'Project'), render: r => projName(r.projectId) },
      { label: t('المكان', 'Zone'), render: r => r.zone },
      { label: t('الخطورة', 'Severity'), render: r => h('span', { class:'badge ' + (r.severity === 'high' ? 'bad' : r.severity === 'medium' ? 'warn' : '') }, r.severity) },
      { label: t('الحالة', 'Status'), render: r => enumBadge('clashStatus', r.status) },
      { label: t('المسؤول', 'Owner'), render: r => empCell(r.ownerId) }
    ], t('التعارضات', 'Clash detection')));
  } else if (tab === 'reviews') {
    wrap.appendChild(mk('reviews', [
      { key:'title', label: t('المراجعة', 'Review'), required:true },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects, required:true },
      { key:'date', label: t('التاريخ', 'Date'), type:'date', required:true },
      { key:'note', label: t('النتيجة', 'Outcome'), type:'textarea', full:true }
    ], [
      { label: t('المراجعة', 'Review'), render: r => h('b', { text:r.title }) },
      { label: t('المشروع', 'Project'), render: r => projName(r.projectId) },
      { label: t('التاريخ', 'Date'), render: r => fmtDate(r.date) },
      { label: t('النتيجة', 'Outcome'), render: r => r.note || '—' }
    ], t('مراجعات Navisworks', 'Navisworks reviews')));
  } else if (tab === 'deliverables') {
    wrap.appendChild(mk('deliverables', [
      { key:'name', label: t('التسليم', 'Deliverable'), required:true },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects, required:true },
      { key:'due', label: t('الموعد', 'Due'), type:'date', required:true },
      { key:'status', label: t('الحالة', 'Status'), type:'select', options: [{value:'pending',label:t('لم يبدأ','Pending')},{value:'inprogress',label:t('جاري','In progress')},{value:'done',label:t('تم','Done')}], required:true }
    ], [
      { label: t('التسليم', 'Deliverable'), render: r => h('b', { text:r.name }) },
      { label: t('المشروع', 'Project'), render: r => projName(r.projectId) },
      { label: t('الموعد', 'Due'), render: r => fmtDate(r.due) },
      { label: t('الحالة', 'Status'), render: r => enumBadge('taskStatus', r.status === 'pending' ? 'new' : r.status) }
    ], t('التسليمات و BEP', 'Deliverables & BEP')));
  } else {
    wrap.appendChild(mk('issues', [
      { key:'title', label: t('المشكلة', 'Issue'), required:true, full:true },
      { key:'projectId', label: t('المشروع', 'Project'), type:'select', options: optProjects, required:true },
      { key:'ownerId', label: t('المسؤول', 'Owner'), type:'select', options: () => optEmps(), required:true },
      { key:'status', label: t('الحالة', 'Status'), type:'select', options: optEnum('clashStatus'), required:true },
      { key:'date', label: t('التاريخ', 'Date'), type:'date' }
    ], [
      { label: t('المشكلة', 'Issue'), render: r => h('b', { text:r.title }) },
      { label: t('المشروع', 'Project'), render: r => projName(r.projectId) },
      { label: t('المسؤول', 'Owner'), render: r => empCell(r.ownerId) },
      { label: t('الحالة', 'Status'), render: r => enumBadge('clashStatus', r.status) }
    ], t('مشاكل التنسيق', 'Coordination issues')));
  }
  wrap.appendChild(h('div', { class:'card', style:{ marginTop:'14px' } }, h('div', { class:'bd' },
    h('div', { class:'muted', text: t('تنبيه: كل ما في هذه اللوحة سجلات يدوية داخل التطبيق. التطبيق لا يشغّل Revit أو Navisworks ولا يقرأ نماذج حقيقية؛ الربط الفعلي يحتاج تكامل خارجي (شوف الإعدادات ← التكاملات).', 'Note: everything on this board is manually recorded inside the app. The app does not run Revit or Navisworks and does not read real models; live linking needs an external integration (Settings → Integrations).') }))));
  return wrap;
}
