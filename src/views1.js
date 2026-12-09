/* ===== View helpers ===== */
function optEnum(enumName) {
  return Object.keys(ENUM[enumName]).map(k => ({ value:k, label: label(enumName, k) }));
}
function optDepts() { return all('departments').map(d => ({ value:d.id, label: nameOf(d) })); }
function optEmps(deptId) {
  return all('employees').filter(e => !deptId || e.deptId === deptId).map(e => ({ value:e.id, label: e.name + ' — ' + (lang() === 'en' ? (e.titleEn||'') : (e.titleAr||'')) }));
}
function optProjects() { return all('projects').map(p => ({ value:p.id, label:p.name })); }
function optRooms() { return ROOMS.map(r => ({ value:r.key, label: (lang() === 'en' ? r.en : r.ar) })); }

function scopedProjects() {
  if (!isClient()) return all('projects');
  return all('projects').filter(p => p.id === clientProjectId());
}

/* ============================ DASHBOARD ============================ */
function viewDashboard() {
  const st = taskStats();
  const today = todayISO();
  const tasks = all('tasks');
  const overdue = tasks.filter(x => x.status !== 'done' && x.deadline && x.deadline < today);
  const dueToday = tasks.filter(x => x.status !== 'done' && x.deadline === today);
  const inReview = tasks.filter(x => x.status === 'review');
  const atrisk = all('projects').filter(p => p.status === 'atrisk' || (p.end && p.end < today && p.status !== 'done'));
  const decisions = all('decisions').filter(d => d.status === 'pending');
  const dp = deptProgress();

  const statusOrder = ['todo','progress','review','done'];
  const statusColors = { todo:'#9AA6B1', progress:'#C6A15B', review:'#4E86B8', done:'#2E9E68' };
  const donutItems = statusOrder.map(k => ({
    label: label('taskStatus', k),
    value: tasks.filter(x => x.status === k).length,
    color: statusColors[k]
  }));

  const wrap = h('div', { class:'fade-in' });

  /* header */
  wrap.appendChild(h('div', { class:'row', style:{ justifyContent:'space-between', alignItems:'flex-end', marginBottom:'18px', gap:'14px' } },
    h('div', {},
      h('div', { style:{ fontSize:'11px', letterSpacing:'.12em', textTransform:'uppercase', color:'var(--txt-3)', fontWeight:'600' } },
        t('لوحة المدير', 'Manager dashboard')),
      h('h1', { style:{ marginTop:'4px' }, text: t('نظرة شاملة على الشغل', 'Everything at a glance') }),
      h('div', { class:'muted', style:{ marginTop:'3px' } },
        new Date().toLocaleDateString(lang() === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { weekday:'long', day:'2-digit', month:'long', year:'numeric' }))),
    h('div', { class:'row', style:{ gap:'8px' } },
      h('button', { class:'btn ghost', onclick: () => go('office') }, ic('office', 16), t('المقر الافتراضي', 'Virtual office')),
      h('button', { class:'btn', onclick: () => go('tasks') }, ic('tasks', 16), t('كل المهام', 'All tasks')))));

  /* primary KPIs */
  wrap.appendChild(h('div', { class:'grid g4', style:{ marginBottom:'16px' } },
    kpiCard(st.overdue, t('مهام متأخرة', 'Overdue tasks'), 'bad', t('تحتاج تدخل فوري', 'Needs action now'), 'alert'),
    kpiCard(st.dueToday, t('تسليم اليوم', 'Due today'), 'warn', t('موعدها النهاردة', 'Deadline is today'), 'clock'),
    kpiCard(st.review, t('قيد المراجعة', 'Pending review'), 'info', t('بانتظار اعتماد', 'Waiting for sign-off'), 'check'),
    kpiCard(st.atrisk, t('مشروعات متعثرة', 'Projects at risk'), 'bad', t('متأخرة أو متعثرة', 'Late or flagged'), 'trend')));

  /* secondary stats as a quiet strip */
  const strip = [
    [st.drawingsOpen, t('رسومات مفتوحة', 'Open drawings'), 'file'],
    [st.clashesOpen, t('تعارضات BIM', 'BIM clashes'), 'cube'],
    [st.decisions, t('قرارات بانتظارك', 'Decisions waiting'), 'info'],
    [st.leads, t('عملاء محتملون', 'Active leads'), 'users']
  ];
  wrap.appendChild(h('div', { class:'card', style:{ marginBottom:'16px' } },
    h('div', { style:{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))' } },
      strip.map((it, i) => h('div', { style:{ padding:'14px 18px', borderInlineStart: i ? '1px solid var(--line-2)' : 'none', display:'flex', gap:'11px', alignItems:'center' } },
        h('div', { class:'kpi-ico', style:{ position:'static', width:'30px', height:'30px', borderRadius:'9px', display:'grid', placeItems:'center', background:'var(--panel-3)', color:'var(--txt-3)' } }, ic(it[2], 15)),
        h('div', {}, h('div', { style:{ fontFamily:'var(--font-num)', fontSize:'19px', fontWeight:'600', letterSpacing:'-.02em', lineHeight:'1.1' }, text:String(it[0]) }),
          h('div', { style:{ fontSize:'11.5px', color:'var(--txt-3)' }, text:it[1] })))))));

  /* charts */
  wrap.appendChild(h('div', { class:'grid', style:{ gridTemplateColumns:'minmax(0,1fr) minmax(0,1.4fr)', marginBottom:'16px' } },
    h('div', { class:'card' },
      h('div', { class:'hd' }, h('h2', {}, t('توزيع المهام على الحالات', 'Tasks by status')), h('div', { style:{ flex:'1' } })),
      h('div', { class:'bd' }, donutChart(donutItems, { centerValue: tasks.length, centerLabel: t('مهمة', 'tasks') }))),
    h('div', { class:'card' },
      h('div', { class:'hd' }, h('h2', {}, t('نسبة إنجاز الأقسام', 'Department completion')), h('div', { style:{ flex:'1' } }),
        h('span', { class:'badge' }, t('من المهام المكتملة', 'completed tasks'))),
      h('div', { class:'bd' },
        dp.length ? barChart(dp.map(d => ({ label: nameOf(d.dept), value: d.pct, color: d.pct < 35 ? '#B84A4A' : d.pct < 70 ? '#C6A15B' : '#2E9E68' })))
                  : emptyState(t('لا توجد أقسام بعد', 'No departments yet'), t('أضف قسم من صفحة الأقسام.', 'Add one from the Departments page.'), 'layers')))));

  /* tables */
  const col = h('div', { class:'grid g2' });

  col.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('مهام متأخرة', 'Overdue tasks')), h('div', { style:{ flex:'1' } }), h('span', { class:'badge bad' }, String(overdue.length))),
    h('div', { class:'bd', style:{ padding:'0' } }, dataTable({
      rows: overdue.slice(0, 6),
      empty: t('مفيش مهام متأخرة', 'Nothing overdue'),
      emptyHint: t('كل التسليمات في موعدها.', 'Every deadline is on track.'),
      emptyIcon: 'check',
      onRowClick: (r) => openTaskForm(r.id),
      columns: [
        { label: t('المهمة', 'Task'), render: r => h('div', { class:'stack' }, h('b', { text:r.title }), h('span', { class:'muted', text: projName(r.projectId) })) },
        { label: t('الموعد', 'Deadline'), render: r => h('span', { class:'badge bad' }, fmtDate(r.deadline)) },
        { label: t('المسؤول', 'Owner'), render: r => empCell(r.assigneeId) }
      ]
    }))));

  col.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('تسليمات اليوم وقيد المراجعة', 'Due today & in review')), h('div', { style:{ flex:'1' } }), h('span', { class:'badge warn' }, String(dueToday.length + inReview.length))),
    h('div', { class:'bd', style:{ padding:'0' } }, dataTable({
      rows: dueToday.concat(inReview).slice(0, 6),
      empty: t('مفيش تسليمات النهاردة', 'Nothing due today'),
      emptyHint: t('أضف مهمة بموعد تسليم لمتابعتها هنا.', 'Add a task with a deadline to track it here.'),
      emptyIcon: 'calendar',
      onRowClick: (r) => openTaskForm(r.id),
      columns: [
        { label: t('المهمة', 'Task'), render: r => h('div', { class:'stack' }, h('b', { text:r.title }), h('span', { class:'muted', text: deptName(r.deptId) })) },
        { label: t('الحالة', 'Status'), render: r => enumBadge('taskStatus', r.status) },
        { label: t('الموعد', 'Deadline'), render: r => fmtDate(r.deadline) }
      ]
    }))));

  col.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('مشروعات متعثرة', 'Projects at risk'))),
    h('div', { class:'bd', style:{ padding:'0' } }, dataTable({
      rows: atrisk,
      empty: t('كل المشروعات في المسار الصحيح', 'All projects on track'),
      emptyIcon: 'check',
      onRowClick: (p) => go('project', { id:p.id }),
      columns: [
        { label: t('المشروع', 'Project'), render: p => h('div', { class:'stack' }, h('b', { text:p.name }), h('span', { class:'muted', text:p.client })) },
        { label: t('التسليم', 'Delivery'), render: p => h('span', { class:'badge bad' }, fmtDate(p.end)) },
        { label: t('التقدم', 'Progress'), render: p => progressBar(projectProgress(p)) }
      ]
    }))));

  col.appendChild(h('div', { class:'card' },
    h('div', { class:'hd' }, h('h2', {}, t('قرارات بانتظار موافقة المدير', 'Decisions awaiting approval'))),
    h('div', { class:'bd', style:{ padding:'0' } }, dataTable({
      rows: decisions,
      empty: t('مفيش قرارات معلّقة', 'No pending decisions'),
      emptyIcon: 'check',
      columns: [
        { label: t('القرار', 'Decision'), render: d => h('div', { class:'stack' }, h('b', { text:d.title }), h('span', { class:'muted', text: projName(d.projectId) })) },
        { label: t('مقدم الطلب', 'Requested by'), render: d => empCell(d.requestedBy) },
        { label: '', render: d => can('decisions') || role() === 'owner'
            ? h('div', { class:'row', style:{ gap:'5px' } },
                h('button', { class:'btn sm', title: t('اعتماد','Approve'), onclick: () => { update('decisions', d.id, { status:'approved' }); render(); toast(t('تم الاعتماد', 'Approved')); } }, ic('check', 14)),
                h('button', { class:'btn sm danger', title: t('رفض','Reject'), onclick: () => { update('decisions', d.id, { status:'rejected' }); render(); } }, ic('close', 14)))
            : h('span', { class:'badge warn' }, t('معلّق', 'Pending')) }
      ]
    }))));

  col.appendChild(h('div', { class:'card', style:{ gridColumn:'1/-1' } },
    h('div', { class:'hd' }, h('h2', {}, t('آخر النشاط', 'Recent activity'))),
    h('div', { class:'bd' }, all('log').length ? h('div', { class:'timeline' },
      all('log').slice(0, 8).map(l => h('div', { class:'item' },
        h('div', { style:{ fontSize:'12.5px' } }, h('b', { text:l.actor }), ' — ' + l.action),
        h('div', { class:'muted', text: (l.detail || '') + ' · ' + fmtDateTime(l.at) }))))
      : emptyState(t('مفيش نشاط لسه', 'No activity yet'), '', 'clock'))));

  wrap.appendChild(col);
  return wrap;
}

function viewEmployees() {
  const wrap = h('div', {});
  const depts = all('departments');
  const rows = all('employees');
  wrap.appendChild(pageHead(t('الموظفون', 'Employees'), t('الأدوار تجريبية وقابلة للتعديل والحذف — أضف فريقك الحقيقي.', 'Roles are demo placeholders — add your real team.'),
    can('employees') ? [h('button', { class:'btn', onclick: () => openEmployeeForm(null) }, ic('plus', 16), t('موظف جديد', 'New employee'))] : []));

  if (isClient()) return wrap.appendChild(notAllowed()), wrap;

  depts.forEach(d => {
    const emps = rows.filter(e => e.deptId === d.id);
    if (!emps.length) return;
    wrap.appendChild(sectionTitle(nameOf(d) + ' (' + emps.length + ')'));
    wrap.appendChild(h('div', { class:'grid g4' }, emps.map(e => {
      const myTasks = all('tasks').filter(x => x.assigneeId === e.id && x.status !== 'done');
      return h('div', { class:'card hoverable', style:{ padding:'14px', cursor:'pointer', minHeight:'106px', display:'flex', flexDirection:'column', justifyContent:'space-between', gap:'10px' }, onclick: () => openEmployeeCard(e.id) },
        h('div', { class:'row', style:{ gap:'10px', alignItems:'flex-start', flexWrap:'nowrap' } },
          avatarEl(e.name, 38),
          h('div', { style:{ flex:'1', minWidth:0 } },
            h('b', { style:{ display:'block', fontSize:'13.5px', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }, text:e.name }),
            h('div', { class:'muted', style:{ whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }, text: (lang() === 'en' ? (e.titleEn || e.titleAr) : (e.titleAr || e.titleEn)) }))),
        h('div', { class:'row', style:{ gap:'6px', flexWrap:'nowrap', overflow:'hidden' } },
          enumBadge('empStatus', e.status),
          h('span', { class:'badge' }, myTasks.length + ' ' + t('مهمة', 'tasks'))));
    })));
  });
  const noDept = rows.filter(e => !get('departments', e.deptId));
  if (noDept.length) {
    wrap.appendChild(sectionTitle(t('بدون قسم', 'No department')));
    wrap.appendChild(h('div', { class:'grid g4' }, noDept.map(e => h('div', { class:'card', style:{ padding:'14px', cursor:'pointer' }, onclick: () => openEmployeeCard(e.id) }, h('b', { text:e.name })))));
  }
  return wrap;
}

/* ============================ DEPARTMENTS ============================ */
function openDeptForm(id) {
  if (!can('departments')) return toast(t('صلاحية المالك فقط', 'Owner only'), 'bad');
  const d = id ? get('departments', id) : null;
  formModal({
    title: d ? t('تعديل قسم', 'Edit department') : t('إضافة قسم', 'Add department'),
    values: d || { room:'tech', color:'#1F4E79' },
    fields: [
      { key:'nameAr', label: t('اسم القسم (عربي)', 'Name (Arabic)'), required:true },
      { key:'nameEn', label: t('اسم القسم (إنجليزي)', 'Name (English)') },
      { key:'room', label: t('المكان في المقر', 'Room in the office'), type:'select', options: optRooms, required:true },
      { key:'color', label: t('لون القسم', 'Colour'), type:'color' }
    ],
    onSubmit: (v) => {
      if (d) update('departments', d.id, v);
      else insert('departments', Object.assign({ isDemo:false }, v));
      toast(t('تم الحفظ', 'Saved')); render();
    }
  });
}

function viewDepartments() {
  const wrap = h('div', {});
  wrap.appendChild(pageHead(t('الأقسام', 'Departments'), t('كل قسم بياخد مكان في المقر الافتراضي، وأكتر من قسم ممكن يشاركوا نفس الغرفة.', 'Each department maps to a room in the virtual office; departments can share a room.'),
    can('departments') ? [h('button', { class:'btn', onclick: () => openDeptForm(null) }, ic('plus', 16), t('قسم جديد', 'New department'))] : []));
  if (isClient()) return wrap.appendChild(notAllowed()), wrap;

  wrap.appendChild(dataTable({
    rows: all('departments'),
    onRowClick: (d) => openDeptCard(d.id),
    columns: [
      { label: t('القسم', 'Department'), render: d => h('div', { class:'row', style:{ gap:'8px' } }, h('span', { style:{ width:'10px', height:'10px', borderRadius:'3px', background:d.color || '#888', display:'inline-block' } }), h('b', { text:nameOf(d) })) },
      { label: t('الغرفة', 'Room'), render: d => { const r = ROOMS.find(x => x.key === d.room); return r ? (lang() === 'en' ? r.en : r.ar) : '—'; } },
      { label: t('الموظفون', 'People'), render: d => String(all('employees').filter(e => e.deptId === d.id).length) },
      { label: t('المهام المفتوحة', 'Open tasks'), render: d => String(all('tasks').filter(x => x.deptId === d.id && x.status !== 'done').length) },
      { label: t('الإنجاز', 'Completion'), render: d => { const s = deptProgress().find(x => x.dept.id === d.id); return progressBar(s ? s.pct : 0); } },
      { label: '', render: d => h('div', { class:'row', style:{ gap:'4px' } },
          can('departments') ? h('button', { class:'btn sm ghost', onclick: (e) => { e.stopPropagation(); openDeptForm(d.id); } }, '✎') : null,
          can('departments') ? h('button', { class:'btn sm danger', onclick: (e) => { e.stopPropagation(); confirmDialog(t('حذف القسم؟ الموظفون هيفضلوا بدون قسم.', 'Delete this department? Its people become unassigned.'), () => { remove('departments', d.id); render(); }); } }, '🗑') : null) }
    ]
  }));
  return wrap;
}

function openDeptCard(id) {
  const d = get('departments', id);
  if (!d) return;
  const emps = all('employees').filter(e => e.deptId === id);
  const tasks = all('tasks').filter(x => x.deptId === id);
  const r = ROOMS.find(x => x.key === d.room);
  openDrawer({
    title: h('div', {}, h('b', { text:nameOf(d) }), h('div', { class:'muted', text: r ? (lang() === 'en' ? r.en : r.ar) : '—' })),
    body: h('div', {},
      h('div', { class:'grid g2' },
        kpiCard(emps.length, t('موظف', 'People')),
        kpiCard(tasks.filter(x => x.status !== 'done').length, t('مهمة مفتوحة', 'Open tasks'))),
      sectionTitle(t('الفريق', 'Team')),
      emps.length ? h('div', { class:'chips' }, emps.map(e => h('span', { class:'pill', style:{ cursor:'pointer' }, onclick: () => { closeOverlays(); openEmployeeCard(e.id); } }, e.name))) : h('div', { class:'muted', text:t('لا يوجد موظفون', 'No people') }),
      sectionTitle(t('المهام', 'Tasks')),
      tasks.length ? h('div', {}, tasks.slice(0, 8).map(x => h('div', { class:'row', style:{ justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid var(--line-2)' } },
        h('span', { text:x.title }), enumBadge('taskStatus', x.status)))) : h('div', { class:'muted', text:t('لا مهام', 'No tasks') })
    ),
    footer: can('departments') ? [h('button', { class:'btn ghost', onclick: () => { closeOverlays(); openDeptForm(id); } }, t('تعديل', 'Edit'))] : []
  });
}

/* ---------- employee form + card (restored) ---------- */
function openEmployeeForm(id) {
  if (!can('employees')) return toast(t('صلاحية المالك فقط', 'Owner only'), 'bad');
  const e = id ? get('employees', id) : null;
  formModal({
    title: e ? t('تعديل بيانات موظف', 'Edit employee') : t('إضافة موظف', 'Add employee'),
    width: '680px',
    values: e || { status:'active', deptId: (all('departments')[0] || {}).id },
    fields: [
      { key:'name', label: t('الاسم', 'Name'), required:true, placeholder: t('م. اسم المهندس', 'Engineer name') },
      { key:'roleKey', label: t('الدور من الكتالوج', 'Role (catalogue)'), type:'select', options: () => [{ value:'', label:'—' }].concat(optEnum('jobRoles')),
        hint: t('اختيار الدور بيملأ المسمى تلقائيًا. تقدر تعدّل المسمى بعدها.', 'Picking a role fills the title automatically; you can still edit it.') },
      { key:'titleAr', label: t('المسمى الوظيفي (عربي)', 'Job title (Arabic)') },
      { key:'titleEn', label: t('المسمى الوظيفي (إنجليزي)', 'Job title (English)') },
      { key:'extraRolesText', label: t('أدوار إضافية (مفصولة بفاصلة)', 'Additional roles (comma separated)'),
        hint: t('الشخص الواحد ممكن يشتغل بأكتر من دور، مثال: مهندس معماري، منسق BIM.', 'One person can hold more than one role, e.g. Architect, BIM coordinator.') },
      { key:'deptId', label: t('القسم', 'Department'), type:'select', options: optDepts, required:true },
      { key:'status', label: t('الحالة', 'Status'), type:'select', options: optEnum('empStatus'), required:true },
      { key:'email', label: t('البريد', 'Email'), type:'email' },
      { key:'phone', label: t('الهاتف', 'Phone') },
      { key:'responsibilities', label: t('المسؤوليات', 'Responsibilities'), type:'textarea', full:true }
    ],
    onSubmit: (v) => {
      if (v.roleKey && ENUM.jobRoles[v.roleKey]) {
        if (!v.titleAr) v.titleAr = ENUM.jobRoles[v.roleKey].ar;
        if (!v.titleEn) v.titleEn = ENUM.jobRoles[v.roleKey].en;
      }
      if (v.extraRolesText !== undefined) {
        v.roles = String(v.extraRolesText).split(/[,،]/).map(x => x.trim()).filter(Boolean);
        delete v.extraRolesText;
      }
      if (!v.titleAr && !v.titleEn && !v.roleKey) { toast(t('اختار دور أو اكتب مسمى', 'Pick a role or type a title'), 'bad'); return false; }
      if (e) { update('employees', e.id, v); toast(t('تم الحفظ', 'Saved')); }
      else { insert('employees', Object.assign({ isDemo:false, avatar:{ suit: colorFor(v.name) } }, v)); toast(t('تمت إضافة الموظف', 'Employee added')); }
      render();
    }
  });
}

function openEmployeeCard(id) {
  const e = get('employees', id);
  if (!e) return;
  const dept = get('departments', e.deptId);
  const myTasks = all('tasks').filter(tk => tk.assigneeId === id);
  const openTasks = myTasks.filter(tk => tk.status !== 'done');
  const projs = all('projects').filter(p => (p.teamIds || []).includes(id) || p.managerId === id);
  const donePct = myTasks.length ? Math.round(myTasks.filter(x => x.status === 'done').length / myTasks.length * 100) : 0;

  const body = h('div', {},
    h('div', { class:'row', style:{ gap:'12px', marginBottom:'14px' } },
      avatarEl(e.name, 46),
      h('div', { style:{ flex:'1' } },
        h('h2', { text:e.name }),
        h('div', { class:'muted', text: (lang() === 'en' ? (e.titleEn || e.titleAr) : (e.titleAr || e.titleEn)) + ' · ' + (dept ? nameOf(dept) : '—') })),
      enumBadge('empStatus', e.status)),
    h('dl', { class:'kv' },
      h('dt', {}, t('المسؤوليات', 'Responsibilities')), h('dd', { text: e.responsibilities || '—' }),
      h('dt', {}, t('البريد', 'Email')), h('dd', { text: e.email || '—' }),
      h('dt', {}, t('الهاتف', 'Phone')), h('dd', { text: e.phone || '—' }),
      h('dt', {}, t('نسبة إنجاز مهامه', 'Task completion')), h('dd', {}, progressBar(donePct)),
      h('dt', {}, t('مهام مفتوحة', 'Open tasks')), h('dd', { text: String(openTasks.length) })),
    sectionTitle(t('المشروعات', 'Projects')),
    projs.length ? h('div', { class:'chips' }, projs.map(p => h('span', { class:'pill', text:p.name }))) : h('div', { class:'muted', text:t('غير مسند لمشروع', 'Not assigned to a project') }),
    sectionTitle(t('المهام', 'Tasks')),
    openTasks.length ? dataTable({
      rows: openTasks, onRowClick: (r) => { closeOverlays(); openTaskForm(r.id); },
      columns: [
        { label: t('المهمة', 'Task'), render: r => r.title },
        { label: t('الحالة', 'Status'), render: r => enumBadge('taskStatus', r.status) },
        { label: t('الموعد', 'Deadline'), render: r => fmtDate(r.deadline) }
      ]
    }) : h('div', { class:'muted', text: t('لا مهام مفتوحة', 'No open tasks') }),
    h('div', { class:'muted', style:{ marginTop:'14px' }, text: t('الشخصية ثلاثية الأبعاد تمثيل بصري فقط — مش موظف حقيقي ومش بتنفذ أي مهام تلقائياً.', 'The 3D avatar is a visual representation only — not a real person and it performs no work automatically.') })
  );
  const footer = [];
  if (can('employees')) {
    footer.push(h('button', { class:'btn ghost', onclick: () => { closeOverlays(); openEmployeeForm(id); } }, t('تعديل', 'Edit')));
    footer.push(h('button', { class:'btn danger', onclick: () => confirmDialog(t('حذف الموظف نهائياً؟', 'Delete this employee?'), () => { remove('employees', id); closeOverlays(); render(); toast(t('تم الحذف', 'Deleted')); }) }, t('حذف', 'Delete')));
  }
  if (can('tasks')) footer.push(h('button', { class:'btn', onclick: () => { closeOverlays(); openTaskForm(null, { assigneeId:id, deptId:e.deptId }); } }, t('مهمة جديدة له', 'New task')));
  openDrawer({ title: t('بطاقة الموظف', 'Employee card'), body, footer });
}
