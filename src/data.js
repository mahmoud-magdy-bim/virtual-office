/* ===== Constants, enums and demo seed ===== */
const APP_VERSION = '1.0.0';
const DB_KEY = 'vo.db.v1';
const SESSION_KEY = 'vo.session.v1';

const ENUM = {
  empStatus: {
    active:  { ar: 'متاح',      en: 'Available', c: 'ok' },
    busy:    { ar: 'مشغول',     en: 'Busy',      c: 'warn' },
    leave:   { ar: 'في أجازة',  en: 'On leave',  c: '' },
    remote:  { ar: 'ريمونت',    en: 'Remote',    c: 'info' }
  },
  projectType: {
    residential:{ ar: 'عمارة سكنية',      en: 'Residential' },
    villa:      { ar: 'فيلا فاخرة',        en: 'Luxury Villa' },
    commercial: { ar: 'مبنى تجاري',        en: 'Commercial' },
    admin:      { ar: 'مبنى إداري',        en: 'Administrative' },
    hospitality:{ ar: 'فندقي',             en: 'Hospitality' },
    interior:   { ar: 'تصميم داخلي',       en: 'Interior Design' },
    landscape:  { ar: 'لاند سكيب',         en: 'Landscape' },
    mixed:      { ar: 'متعدد الاستخدامات', en: 'Mixed-Use' }
  },
  projectStatus: {
    planning:  { ar: 'تخطيط',        en: 'Planning',      c: 'info' },
    design:    { ar: 'تصميم',        en: 'In design',     c: 'info' },
    technical: { ar: 'رسومات تنفيذية', en: 'Technical',    c: 'gold' },
    coord:     { ar: 'تنسيق',        en: 'Coordination',  c: 'gold' },
    delivery:  { ar: 'تسليم',        en: 'Delivery',      c: 'warn' },
    atrisk:    { ar: 'متعثر',        en: 'At risk',       c: 'bad' },
    done:      { ar: 'مكتمل',        en: 'Completed',     c: 'ok' },
    onhold:    { ar: 'متوقف',        en: 'On hold',       c: '' }
  },
  phase: {
    concept:   { ar: 'كونسبت',        en: 'Concept Design' },
    schematic: { ar: 'تصميم مبدئي',   en: 'Schematic Design' },
    dd:        { ar: 'تطوير التصميم', en: 'Design Development' },
    detailed:  { ar: 'تفاصيل',        en: 'Detailed Design' },
    shop:      { ar: 'رسومات تنفيذية', en: 'Shop Drawings' },
    bim:       { ar: 'نمذجة BIM',     en: 'BIM Modeling' },
    coord:     { ar: 'تنسيق',         en: 'Coordination' },
    docs:      { ar: 'مستندات تنفيذ', en: 'Construction Docs' },
    delivery:  { ar: 'تسليم نهائي',   en: 'Final Delivery' }
  },
  phaseStatus: {
    pending:  { ar: 'لم يبدأ', en: 'Pending',  c: '' },
    active:   { ar: 'جاري',    en: 'Active',   c: 'gold' },
    review:   { ar: 'مراجعة',  en: 'Review',   c: 'warn' },
    done:     { ar: 'منتهي',   en: 'Done',     c: 'ok' }
  },
  taskStatus: {
    new:        { ar: 'جديدة',    en: 'New',         c: 'info' },
    inprogress: { ar: 'جاري',     en: 'In Progress', c: 'gold' },
    review:     { ar: 'مراجعة',   en: 'Pending Review', c: 'warn' },
    done:       { ar: 'مكتملة',   en: 'Completed',   c: 'ok' }
  },
  priority: {
    low:    { ar: 'منخفضة', en: 'Low',    c: '' },
    normal: { ar: 'عادية',  en: 'Normal', c: 'info' },
    high:   { ar: 'عالية',  en: 'High',   c: 'warn' },
    urgent: { ar: 'عاجلة',  en: 'Urgent', c: 'bad' }
  },
  drawingStatus: {
    notstarted:      { ar: 'لم تبدأ',        en: 'Not Started',            c: '' },
    inprogress:      { ar: 'جاري العمل',     en: 'In Progress',            c: 'gold' },
    internal:        { ar: 'مراجعة داخلية',  en: 'Internal Review',        c: 'warn' },
    submitted:       { ar: 'مُسلّمة',        en: 'Submitted',              c: 'info' },
    consultant:      { ar: 'مراجعة الاستشاري', en: 'Under Consultant Review', c: 'info' },
    approved:        { ar: 'معتمدة',         en: 'Approved',               c: 'ok' },
    approvedcomments:{ ar: 'معتمدة بملاحظات', en: 'Approved with Comments', c: 'warn' },
    rejected:        { ar: 'مرفوضة',         en: 'Rejected',               c: 'bad' },
    revised:         { ar: 'تم تعديلها',     en: 'Revised',                c: 'gold' }
  },
  discipline: {
    arch_plans:    { ar: 'مخططات معمارية',      en: 'Architectural Plans' },
    floor_finishes:{ ar: 'مخططات التشطيبات',    en: 'Floor Finishes Plans' },
    ceiling:       { ar: 'مخططات الأسقف',       en: 'Ceiling Plans' },
    furniture:     { ar: 'توزيع الأثاث',        en: 'Furniture Layouts' },
    sections:      { ar: 'قطاعات وواجهات',      en: 'Sections & Elevations' },
    wall_details:  { ar: 'تفاصيل حوائط',        en: 'Wall Details' },
    toilet:        { ar: 'تفاصيل حمامات',       en: 'Toilet Details' },
    kitchen:       { ar: 'تفاصيل مطابخ',        en: 'Kitchen Details' },
    doors:         { ar: 'جداول أبواب وشبابيك', en: 'Door & Window Schedules' },
    facade:        { ar: 'تفاصيل الواجهات',     en: 'Facade Details' },
    staircase:     { ar: 'تفاصيل السلالم',      en: 'Staircase Details' },
    joinery:       { ar: 'تفاصيل نجارة',        en: 'Joinery Details' }
  },
  meetingType: {
    project_review:{ ar: 'مراجعة مشروع',  en: 'Project Review' },
    design_coord:  { ar: 'تنسيق تصميم',   en: 'Design Coordination' },
    tech_office:   { ar: 'مكتب فني',      en: 'Technical Office' },
    bim_coord:     { ar: 'تنسيق BIM',     en: 'BIM Coordination' },
    client:        { ar: 'اجتماع عميل',   en: 'Client Meeting' }
  },
  leadStage: {
    new:         { ar: 'عميل جديد',    en: 'New Lead',          c: 'info' },
    contacted:   { ar: 'تم التواصل',   en: 'Contacted',         c: 'info' },
    meeting:     { ar: 'اجتماع محدد',  en: 'Meeting Scheduled', c: 'gold' },
    proposal:    { ar: 'عرض مرسل',     en: 'Proposal Sent',     c: 'warn' },
    negotiation: { ar: 'تفاوض',        en: 'Negotiation',       c: 'warn' },
    won:         { ar: 'تم التعاقد',   en: 'Won',               c: 'ok' },
    lost:        { ar: 'خسارة',        en: 'Lost',              c: 'bad' }
  },
  proposalStatus: {
    draft:    { ar: 'مسودة',   en: 'Draft',    c: '' },
    sent:     { ar: 'مرسل',    en: 'Sent',     c: 'info' },
    accepted: { ar: 'مقبول',   en: 'Accepted', c: 'ok' },
    rejected: { ar: 'مرفوض',   en: 'Rejected', c: 'bad' }
  },
  lod: {
    lod100:{ ar: 'LOD 100', en: 'LOD 100' }, lod200:{ ar: 'LOD 200', en: 'LOD 200' },
    lod300:{ ar: 'LOD 300', en: 'LOD 300' }, lod350:{ ar: 'LOD 350', en: 'LOD 350' },
    lod400:{ ar: 'LOD 400', en: 'LOD 400' }, lod500:{ ar: 'LOD 500', en: 'LOD 500' }
  },
  clashStatus: {
    open:    { ar: 'مفتوح',    en: 'Open',    c: 'bad' },
    progress:{ ar: 'جاري الحل', en: 'In progress', c: 'warn' },
    closed:  { ar: 'مغلق',     en: 'Closed',  c: 'ok' }
  },
  services: {
    arch:     { ar:'التصميم المعماري',        en:'Architectural design' },
    tech:     { ar:'المكتب الفني',            en:'Technical office' },
    bim:      { ar:'نمذجة BIM',               en:'BIM modelling' },
    interior: { ar:'التصميم الداخلي',         en:'Interior design' },
    facade:   { ar:'تصميم الواجهات',          en:'Facade design' },
    docs:     { ar:'مستندات التنفيذ',         en:'Construction documents' },
    boq:      { ar:'حصر الكميات والمواصفات',   en:'BOQ & specifications' },
    site:     { ar:'متابعة الموقع',           en:'Site supervision' }
  },
  jobRoles: {
    principal:    { ar:'مهندس أول / شريك',      en:'Principal architect' },
    senior_arch:  { ar:'مهندس معماري أول',      en:'Senior architect' },
    architect:    { ar:'مهندس معماري',          en:'Architect' },
    junior_arch:  { ar:'مهندس معماري مبتدئ',    en:'Junior architect' },
    bim_coord:    { ar:'منسق BIM',              en:'BIM coordinator' },
    bim_modeler:  { ar:'نمذجي BIM',             en:'BIM modeler' },
    structural:   { ar:'مهندس إنشائي',          en:'Structural engineer' },
    mep:          { ar:'مهندس كهروميكانيكا',    en:'MEP engineer' },
    shop:         { ar:'مهندس رسومات تنفيذية',  en:'Shop drawing engineer' },
    draftsman:    { ar:'رسام هندسي',            en:'Draftsman' },
    qs:           { ar:'مهندس كميات',           en:'Quantity surveyor' },
    boq_eng:      { ar:'مهندس حصر وتسعير',      en:'BOQ engineer' },
    interior_des: { ar:'مصمم داخلي',            en:'Interior designer' },
    pm:           { ar:'مدير مشروع',            en:'Project manager' },
    site_eng:     { ar:'مهندس موقع',            en:'Site engineer' },
    doc_ctrl:     { ar:'مراقب مستندات',         en:'Document controller' }
  },
  roles: {
    owner:       { ar: 'مالك الشركة', en: 'Owner' },
    pm:          { ar: 'مدير مشروع',  en: 'Project Manager' },
    dept_manager:{ ar: 'مدير قسم',    en: 'Department Manager' },
    engineer:    { ar: 'مهندس',       en: 'Engineer' },
    client:      { ar: 'عميل',        en: 'Client' }
  },
  fileType: {
    cad:{ ar:'ملف CAD', en:'CAD Files' }, revit:{ ar:'ملف Revit', en:'Revit Files' },
    pdf:{ ar:'رسومات PDF', en:'PDF Drawings' }, dwg:{ ar:'رسومات DWG', en:'DWG Drawings' },
    boq:{ ar:'BOQ Excel', en:'Excel BOQ' }, specs:{ ar:'مواصفات فنية', en:'Technical Specs' },
    render:{ ar:'ريندر', en:'Renderings' }, pres:{ ar:'عرض تقديمي', en:'Presentations' },
    contract:{ ar:'عقد / عرض', en:'Contracts & Proposals' },
    sheet:{ ar:'لوحات معمارية', en:'Architectural Sheets' }
  },
  integrations: [
    { id:'revit', ar:'Autodesk Revit', en:'Autodesk Revit', vendor:'Autodesk' },
    { id:'acc', ar:'Autodesk Construction Cloud', en:'Autodesk Construction Cloud', vendor:'Autodesk' },
    { id:'bimcollab', ar:'BIM Collaborate Pro', en:'BIM Collaborate Pro', vendor:'Autodesk' },
    { id:'docs', ar:'Autodesk Docs', en:'Autodesk Docs', vendor:'Autodesk' },
    { id:'navis', ar:'Navisworks', en:'Navisworks', vendor:'Autodesk' },
    { id:'teams', ar:'Microsoft Teams', en:'Microsoft Teams', vendor:'Microsoft' },
    { id:'gdrive', ar:'Google Drive', en:'Google Drive', vendor:'Google' },
    { id:'gcal', ar:'Google Calendar', en:'Google Calendar', vendor:'Google' },
    { id:'email', ar:'Email Integration', en:'Email Integration', vendor:'SMTP' }
  ]
};

/* Office floor plan (shared by 3D and 2D). Coordinates in metres, origin at building centre. */
const OFFICE = { w: 44, d: 30, corridor: 4, wallH: 3 };
const ROOMS = [
  { key:'reception',   x:-22, z:2,   w:9,  d:13, ar:'الاستقبال',            en:'Reception Area',       door:'n' },
  { key:'tech',        x:-13, z:2,   w:9,  d:13, ar:'المكتب الفني',          en:'Technical Office',     door:'n' },
  { key:'interior',    x:-4,  z:2,   w:8,  d:13, ar:'التصميم الداخلي',       en:'Interior Design',      door:'n' },
  { key:'control',     x:4,   z:2,   w:8,  d:13, ar:'متابعة المشروعات',      en:'Project Control Room', door:'n' },
  { key:'presentation',x:12,  z:2,   w:10, d:13, ar:'قاعة العرض',            en:'Presentation Area',    door:'n' },
  { key:'ceo',         x:-22, z:-15, w:10, d:13, ar:'مكتب المدير العام',     en:'CEO Office',           door:'s' },
  { key:'arch',        x:-12, z:-15, w:10, d:13, ar:'قسم التصميم المعماري',  en:'Architectural Design', door:'s' },
  { key:'bim',         x:-2,  z:-15, w:10, d:13, ar:'قسم BIM',               en:'BIM Department',       door:'s' },
  { key:'qs',          x:8,   z:-15, w:7,  d:13, ar:'حصر الكميات',           en:'Quantity Surveying',   door:'s' },
  { key:'meeting',     x:15,  z:-15, w:7,  d:13, ar:'غرفة الاجتماعات',       en:'Meeting Room',         door:'s' }
];

function todayISO(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + (offsetDays || 0));
  return d.toISOString().slice(0, 10);
}


/* ---------- Villa Al-Nakheel: the one real (non-demo) project in the app ---------- */
function villaSeedRecords() {
  const D = todayISO;
  const phases = [
    { key:'concept',   status:'done',   progress:100 },
    { key:'schematic', status:'done',   progress:100 },
    { key:'dd',        status:'done',   progress:100 },
    { key:'detailed',  status:'active', progress:45 },
    { key:'shop',      status:'pending', progress:0 },
    { key:'bim',       status:'pending', progress:0 },
    { key:'coord',     status:'pending', progress:0 },
    { key:'docs',      status:'pending', progress:0 },
    { key:'delivery',  status:'pending', progress:0 }
  ];
  const project = {
    id:'prj-villa', name:'فيلا النخيل — الشيخ زايد', client:'عميل خاص — عائلة النخيل', location:'الشيخ زايد، الجيزة',
    type:'villa', managerId:'emp-2', teamIds:['emp-3','emp-4','emp-11'],
    start: D(-21), end: D(48), status:'design', progress:38, phases:phases, isDemo:false,
    notes:'أرض 600 م² (20×30 م) — دورين — 322 م² صافي. باكدج التصميم المبدئي والتطوير كامل: مخططات الدورين والسطح، واجهتين، قطاع، وجدول مساحات (23 لوحة A3). الموديل ثلاثي الأبعاد مبني من نفس بيانات اللوحات. تصميم أصلي مستوحى من مشروعين منشورين (Bundle House — NOMO STUDIO، House Z — Closer Architects) بدون نسخ أي رسمة أو صورة.',
    refs:'archdaily.com/1029478/bundle-house-nomo-studio · archdaily.com/796951/house-z-closer-architects'
  };
  const sheetDefs = [
    ['A-101', 'مخطط الدور الأرضي', 'Ground Floor Plan', 'dep-arch', 'emp-3', 'arch_plans'],
    ['A-102', 'مخطط الدور الأول', 'First Floor Plan', 'dep-arch', 'emp-3', 'arch_plans'],
    ['A-103', 'مخطط السطح', 'Roof Plan', 'dep-arch', 'emp-3', 'arch_plans'],
    ['A-201', 'الواجهات', 'Elevations', 'dep-arch', 'emp-4', 'facade'],
    ['A-301', 'قطاع أ - أ', 'Section A-A', 'dep-tech', 'emp-5', 'sections'],
    ['A-401', 'جدول المساحات', 'Area Schedule', 'dep-tech', 'emp-4', 'arch_plans'],
    ['I-101', 'تخطيط الفرش — الأرضي', 'Interior Layout - Ground Floor', 'dep-arch', 'emp-3', 'furniture'],
    ['I-102', 'تخطيط الفرش — الأول', 'Interior Layout - First Floor', 'dep-arch', 'emp-3', 'furniture'],
    ['I-201', 'جدول التشطيبات', 'Finishes Schedule', 'dep-arch', 'emp-4', 'floor_finishes'],
    ['I-301', 'لوحات المواد', 'Material Boards', 'dep-arch', 'emp-4', 'wall_details'],
    ['S-101', 'مخطط الأسقف — الأرضي', 'Ceiling Plan - GF', 'dep-arch', 'emp-3', 'ceiling'],
    ['S-102', 'مخطط الأسقف — الأول', 'Ceiling Plan - FF', 'dep-arch', 'emp-3', 'ceiling'],
    ['S-201', 'مخطط الأرضيات — الأرضي', 'Flooring Plan - GF', 'dep-arch', 'emp-4', 'floor_finishes'],
    ['S-202', 'مخطط الأرضيات — الأول', 'Flooring Plan - FF', 'dep-arch', 'emp-4', 'floor_finishes'],
    ['S-301', 'تشطيب الحوائط — الأرضي', 'Wall Finishes - GF', 'dep-arch', 'emp-4', 'wall_details'],
    ['S-302', 'تشطيب الحوائط — الأول', 'Wall Finishes - FF', 'dep-arch', 'emp-4', 'wall_details'],
    ['S-401', 'النجارة — الأرضي', 'Joinery Plan - GF', 'dep-arch', 'emp-4', 'joinery'],
    ['S-402', 'النجارة — الأول', 'Joinery Plan - FF', 'dep-arch', 'emp-4', 'joinery'],
    ['S-601', 'تفاصيل الحمامات', 'Bathroom Details', 'dep-tech', 'emp-5', 'toilet'],
    ['D-401', 'جدول الأبواب والشبابيك', 'Door & Window Schedule', 'dep-tech', 'emp-5', 'doors'],
    ['B-101', 'المناسيب ودرجة التطوير', 'Levels & LOD Status', 'dep-tech', 'emp-5', 'arch_plans'],
    ['B-301', 'تقرير التعارضات', 'Coordination & Clash Report', 'dep-tech', 'emp-5', 'arch_plans'],
    ['Q-001', 'مراجعة الكود والجودة', 'Code Compliance & QA', 'dep-tech', 'emp-5', 'arch_plans']
  ];
  const drawings = sheetDefs.map((d, i) => ({
    id:'drw-villa-' + (i + 1), number:d[0], titleAr:d[1], titleEn:d[2], projectId:'prj-villa',
    deptId:d[3], engineerId:d[4], discipline:d[5], rev:'A', submission: D(-1), status:'internal',
    approvedBy:'', file:d[0] + '-RA.svg', comments:'', isDemo:false, sheetId:d[0],
    revisions:[{ rev:'A', date: D(-1), status:'internal', by:d[4], note:'إصدار أول للمراجعة الداخلية' }]
  }));
  const files = sheetDefs.map((d, i) => ({
    id:'fl-villa-' + (i + 1), name:d[0] + '-RA-' + d[2].replace(/[^A-Za-z]+/g, '-') + '.svg',
    type:'sheet', projectId:'prj-villa', deptId:d[3], discipline:d[5], rev:'A',
    link:'sheet:' + d[0], date: D(-1), isDemo:false
  }));
  const tasks = [
    { id:'tsk-villa-1', title:'مراجعة جدول المساحات A-401 قبل تسليم العميل', projectId:'prj-villa', deptId:'dep-qs',
      assigneeId:'emp-11', reviewerId:'emp-2', start: D(-3), deadline: D(2), priority:'high', status:'review',
      deliverable:'A-401 rev A', notes:'مطابقة المساحات مع اللوحات', isDemo:false, handovers:[] },
    { id:'tsk-villa-2', title:'تفاصيل الواجهة الجنوبية — الحجر والفتحات', projectId:'prj-villa', deptId:'dep-arch',
      assigneeId:'emp-3', reviewerId:'emp-5', start: D(-2), deadline: D(6), priority:'normal', status:'inprogress',
      deliverable:'A-202 تفاصيل', notes:'', isDemo:false, handovers:[] },
    { id:'tsk-villa-3', title:'اعتماد مخطط الدور الأرضي A-101 من العميل', projectId:'prj-villa', deptId:'dep-pmc',
      assigneeId:'emp-2', reviewerId:'emp-1', start: D(-1), deadline: D(4), priority:'normal', status:'new',
      deliverable:'محضر اعتماد', notes:'', isDemo:false, handovers:[] }
  ];
  return { project: project, drawings: drawings, files: files, tasks: tasks };
}

function seedDB() {
  const D = todayISO;
  const departments = [
    { id:'dep-mgmt',  nameAr:'الإدارة',            nameEn:'Management',                    room:'ceo',          color:'#0F2A3F' },
    { id:'dep-arch',  nameAr:'التصميم المعماري',   nameEn:'Architectural Design',          room:'arch',         color:'#1F4E79' },
    { id:'dep-tech',  nameAr:'المكتب الفني',       nameEn:'Technical Office',              room:'tech',         color:'#2E6B4F' },
    { id:'dep-bim',   nameAr:'BIM',                nameEn:'BIM Department',                room:'bim',          color:'#7A4E9E' },
    { id:'dep-int',   nameAr:'التصميم الداخلي',    nameEn:'Interior Design',               room:'interior',     color:'#9E5B2E' },
    { id:'dep-qs',    nameAr:'حصر الكميات',        nameEn:'Quantity Surveying',            room:'qs',           color:'#8A6D1F' },
    { id:'dep-mkt',   nameAr:'التسويق والتطوير',   nameEn:'Marketing & Business Development', room:'presentation', color:'#9E3B4B' },
    { id:'dep-pmc',   nameAr:'متابعة المشروعات',   nameEn:'Project Control',               room:'control',      color:'#2B5F6B' }
  ];
  const employees = [
    { id:'emp-1', name:'م. أحمد سامي',   titleAr:'المدير العام',              titleEn:'CEO / General Manager', deptId:'dep-mgmt', status:'active', email:'ceo@example.com',  responsibilities:'إدارة الشركة، اعتماد العقود والتسليمات', isDemo:true, avatar:{skin:'#C99B6E', suit:'#22303C', hair:'#1B1B1B'} },
    { id:'emp-2', name:'م. منى عبد الله', titleAr:'مديرة مشروعات',            titleEn:'Project Manager',       deptId:'dep-pmc',  status:'busy',   email:'pm@example.com',   responsibilities:'متابعة الجدول الزمني والتسليمات', isDemo:true, avatar:{skin:'#D9AE86', suit:'#4B3A5C', hair:'#2A1C12'} },
    { id:'emp-3', name:'م. كريم فتحي',   titleAr:'مدير قسم التصميم',          titleEn:'Senior Architect',      deptId:'dep-arch', status:'active', email:'arch@example.com', responsibilities:'التصميم المعماري والكونسبت', isDemo:true, avatar:{skin:'#C08A5C', suit:'#26405A', hair:'#161616'} },
    { id:'emp-4', name:'م. سارة حسن',    titleAr:'مهندسة معمارية',            titleEn:'Junior Architect',      deptId:'dep-arch', status:'active', email:'arch2@example.com',responsibilities:'مخططات التصميم والعروض', isDemo:true, avatar:{skin:'#E0B98F', suit:'#7A5C3E', hair:'#3B2A1E'} },
    { id:'emp-5', name:'م. طارق عبد العزيز', titleAr:'مدير المكتب الفني',     titleEn:'Technical Office Manager', deptId:'dep-tech', status:'busy', email:'tech@example.com', responsibilities:'الرسومات التنفيذية ومراجعة التفاصيل', isDemo:true, avatar:{skin:'#BE8757', suit:'#2F4F3E', hair:'#141414'} },
    { id:'emp-6', name:'م. هبة مجدي',    titleAr:'مهندسة مكتب فني',           titleEn:'Shop Drawing Engineer', deptId:'dep-tech', status:'active', email:'tech2@example.com',responsibilities:'رسومات تنفيذية وتفاصيل', isDemo:true, avatar:{skin:'#DDB48B', suit:'#5C4A33', hair:'#241812'} },
    { id:'emp-7', name:'م. يوسف عادل',   titleAr:'مدير قسم BIM',              titleEn:'BIM Manager',           deptId:'dep-bim',  status:'active', email:'bim@example.com',  responsibilities:'BEP، تنسيق النماذج، Clash Detection', isDemo:true, avatar:{skin:'#C99B6E', suit:'#3E2A5C', hair:'#111'} },
    { id:'emp-8', name:'م. ندى سمير',    titleAr:'مهندسة BIM',                titleEn:'BIM Architect',         deptId:'dep-bim',  status:'remote', email:'bim2@example.com', responsibilities:'نمذجة Revit و LOD Tracking', isDemo:true, avatar:{skin:'#E2BE97', suit:'#2C3E57', hair:'#1D1410'} },
    { id:'emp-9', name:'م. رامي شوقي',   titleAr:'مصمم داخلي',                titleEn:'Interior Designer',     deptId:'dep-int',  status:'active', email:'int@example.com',  responsibilities:'تصميم داخلي وتشطيبات', isDemo:true, avatar:{skin:'#BF8B5F', suit:'#7B3B2A', hair:'#1A1A1A'} },
    { id:'emp-10',name:'م. دينا عاطف',   titleAr:'مهندسة تشطيبات',            titleEn:'Interior Technical Engineer', deptId:'dep-int', status:'leave', email:'int2@example.com', responsibilities:'رسومات تشطيبات وتفاصيل', isDemo:true, avatar:{skin:'#DDB48B', suit:'#4B5563', hair:'#2B1D15'} },
    { id:'emp-11',name:'م. عمر خالد',    titleAr:'مهندس حصر كميات',           titleEn:'Quantity Surveyor',     deptId:'dep-qs',   status:'active', email:'qs@example.com',   responsibilities:'حصر كميات و BOQ', isDemo:true, avatar:{skin:'#C08A5C', suit:'#5A4A1F', hair:'#101010'} },
    { id:'emp-12',name:'أ. لينا فؤاد',    titleAr:'أخصائية تسويق',             titleEn:'Marketing Specialist',  deptId:'dep-mkt',  status:'active', email:'mkt@example.com',  responsibilities:'تسويق وتطوير أعمال وعروض', isDemo:true, avatar:{skin:'#E0B98F', suit:'#8A2F44', hair:'#2E1F16'} }
  ];
  const phases = (list) => list.map((k, i) => ({
    key: k,
    status: i < 3 ? 'done' : i === 3 ? 'active' : 'pending',
    progress: i < 3 ? 100 : i === 3 ? 45 : 0
  }));
  const projects = [
    { id:'prj-1', name:'فيلا الياسمين — الشيخ زايد', client:'شركة النيل للتطوير', location:'الشيخ زايد، الجيزة', type:'villa',
      managerId:'emp-2', teamIds:['emp-3','emp-5','emp-7','emp-9'], start: D(-70), end: D(28), status:'technical', progress:62,
      phases: phases(['concept','schematic','dd','detailed','shop','bim','coord','docs','delivery']), isDemo:true,
      notes:'فيلا 450 م²، دورين + بدروم. التسليم النهائي للاستشاري.' },
    { id:'prj-2', name:'مول داون تاون — 6 أكتوبر', client:'مجموعة الدلتا العقارية', location:'6 أكتوبر، الجيزة', type:'commercial',
      managerId:'emp-2', teamIds:['emp-3','emp-4','emp-5','emp-6','emp-7','emp-8','emp-11'], start: D(-120), end: D(-4), status:'atrisk', progress:54,
      phases: phases(['concept','schematic','dd','detailed','shop','bim','coord','docs','delivery']), isDemo:true,
      notes:'4 نماذج، LOD 350-400، تنسيق معماري-إنشائي في Navisworks.' },
    { id:'prj-3', name:'مقر إداري — العاصمة الإدارية', client:'شركة أفق للاستثمار', location:'العاصمة الإدارية الجديدة', type:'admin',
      managerId:'emp-1', teamIds:['emp-3','emp-6','emp-8','emp-10'], start: D(-40), end: D(75), status:'design', progress:31,
      phases: phases(['concept','schematic','dd','detailed','shop','bim','coord','docs','delivery']), isDemo:true, notes:'' },
    { id:'prj-4', name:'شقة سكنية — التجمع الخامس', client:'عميل خاص', location:'التجمع الخامس، القاهرة', type:'interior',
      managerId:'emp-9', teamIds:['emp-10','emp-11'], start: D(-25), end: D(10), status:'delivery', progress:78,
      phases: phases(['concept','schematic','dd','detailed','shop','bim','coord','docs','delivery']), isDemo:true, notes:'تصميم داخلي كامل + رسومات تنفيذية.' }
  ];
  const tasks = [
    { id:'tsk-1', title:'رسومات تنفيذية — دور أرضي (شوب دروينج)', projectId:'prj-2', deptId:'dep-tech', assigneeId:'emp-6', reviewerId:'emp-5',
      start: D(-12), deadline: D(-2), priority:'urgent', status:'review', deliverable:'A-101..A-110 PDF', notes:'مراجعة داخلية قبل التسليم للاستشاري', isDemo:true,
      handovers:[{ at:new Date(Date.now()-3*864e5).toISOString(), fromId:'emp-6', toId:'emp-5', note:'التسليم للمراجعة الداخلية — 10 لوحات', files:'A-101..A-110.pdf' }] },
    { id:'tsk-2', title:'BOQ مبدئي للواجهات', projectId:'prj-1', deptId:'dep-qs', assigneeId:'emp-11', reviewerId:'emp-2',
      start: D(-9), deadline: D(0), priority:'high', status:'inprogress', deliverable:'BOQ-FAC-01.xlsx', notes:'', isDemo:true, handovers:[] },
    { id:'tsk-3', title:'تنسيق نماذج معماري/إنشائي — Clash Run 3', projectId:'prj-2', deptId:'dep-bim', assigneeId:'emp-7', reviewerId:'emp-1',
      start: D(-6), deadline: D(1), priority:'high', status:'inprogress', deliverable:'Clash Report #3', notes:'Navisworks review', isDemo:true, handovers:[] },
    { id:'tsk-4', title:'تفاصيل أسقف جبس — الدور الأول', projectId:'prj-1', deptId:'dep-tech', assigneeId:'emp-5', reviewerId:'emp-2',
      start: D(-4), deadline: D(4), priority:'normal', status:'new', deliverable:'ID-CEIL-04', notes:'', isDemo:true, handovers:[] },
    { id:'tsk-5', title:'مخططات تشطيبات الحمامات', projectId:'prj-4', deptId:'dep-int', assigneeId:'emp-9', reviewerId:'emp-10',
      start: D(-3), deadline: D(3), priority:'normal', status:'inprogress', deliverable:'ID-FL-07', notes:'', isDemo:true, handovers:[] },
    { id:'tsk-6', title:'كونسبت الواجهة الجنوبية', projectId:'prj-3', deptId:'dep-arch', assigneeId:'emp-3', reviewerId:'emp-1',
      start: D(-10), deadline: D(-1), priority:'high', status:'inprogress', deliverable:'3 خيارات Sketch', notes:'متأخرة عن الموعد', isDemo:true, handovers:[] },
    { id:'tsk-7', title:'مراجعة جدول الأبواب والشبابيك', projectId:'prj-2', deptId:'dep-tech', assigneeId:'emp-6', reviewerId:'emp-5',
      start: D(-7), deadline: D(0), priority:'normal', status:'review', deliverable:'A-201', notes:'', isDemo:true, handovers:[] },
    { id:'tsk-8', title:'تحديث نموذج Revit إلى LOD 350', projectId:'prj-2', deptId:'dep-bim', assigneeId:'emp-8', reviewerId:'emp-7',
      start: D(-15), deadline: D(6), priority:'normal', status:'inprogress', deliverable:'MODEL-AR-R12', notes:'', isDemo:true, handovers:[] },
    { id:'tsk-9', title:'عرض تقديمي للعميل — مرحلة DD', projectId:'prj-3', deptId:'dep-mkt', assigneeId:'emp-12', reviewerId:'emp-1',
      start: D(-2), deadline: D(5), priority:'low', status:'new', deliverable:'PRES-03.pptx', notes:'', isDemo:true, handovers:[] },
    { id:'tsk-10', title:'حصر كميات بلاط الأرضيات', projectId:'prj-4', deptId:'dep-qs', assigneeId:'emp-11', reviewerId:'emp-2',
      start: D(-8), deadline: D(-5), priority:'normal', status:'done', deliverable:'BOQ-FL-02.xlsx', notes:'', isDemo:true, handovers:[] },
    { id:'tsk-11', title:'تفاصيل نجارة — مكتبة الاستقبال', projectId:'prj-4', deptId:'dep-tech', assigneeId:'emp-5', reviewerId:'emp-9',
      start: D(-11), deadline: D(-3), priority:'high', status:'review', deliverable:'JD-05', notes:'', isDemo:true, handovers:[] },
    { id:'tsk-12', title:'تسليم ملفات التنفيذ النهائية', projectId:'prj-4', deptId:'dep-pmc', assigneeId:'emp-2', reviewerId:'emp-1',
      start: D(-1), deadline: D(7), priority:'urgent', status:'new', deliverable:'Transmittal #12', notes:'', isDemo:true, handovers:[] }
  ];
  const drawings = [
    { id:'drw-1', number:'A-101', titleAr:'مخطط الدور الأرضي', titleEn:'Ground Floor Plan', projectId:'prj-2', deptId:'dep-tech', engineerId:'emp-6', discipline:'arch_plans', rev:'C', submission: D(-2), status:'internal', approvedBy:'', file:'A-101-RC.pdf', comments:'تعديل محاور الأعمدة', isDemo:true,
      revisions:[{ rev:'A', date:D(-20), status:'submitted', by:'emp-6', note:'الإصدار الأول' },{ rev:'B', date:D(-9), status:'approvedcomments', by:'emp-5', note:'ملاحظات على المحاور' },{ rev:'C', date:D(-2), status:'internal', by:'emp-6', note:'تعديل المحاور' }] },
    { id:'drw-2', number:'A-201', titleAr:'جدول الأبواب والشبابيك', titleEn:'Door & Window Schedule', projectId:'prj-2', deptId:'dep-tech', engineerId:'emp-6', discipline:'doors', rev:'B', submission: D(-1), status:'consultant', approvedBy:'الاستشاري', file:'A-201-RB.pdf', comments:'', isDemo:true,
      revisions:[{ rev:'A', date:D(-14), status:'submitted', by:'emp-6', note:'' },{ rev:'B', date:D(-1), status:'consultant', by:'emp-5', note:'مُسلّمة للاستشاري' }] },
    { id:'drw-3', number:'ID-CEIL-04', titleAr:'مخطط أسقف الدور الأول', titleEn:'First Floor Ceiling Plan', projectId:'prj-1', deptId:'dep-tech', engineerId:'emp-5', discipline:'ceiling', rev:'A', submission: D(3), status:'inprogress', approvedBy:'', file:'', comments:'', isDemo:true, revisions:[] },
    { id:'drw-4', number:'ID-FL-07', titleAr:'مخطط تشطيبات الحمامات', titleEn:'Toilet Finishes Plan', projectId:'prj-4', deptId:'dep-int', engineerId:'emp-9', discipline:'toilet', rev:'B', submission: D(1), status:'inprogress', approvedBy:'', file:'ID-FL-07-RB.pdf', comments:'', isDemo:true,
      revisions:[{ rev:'A', date:D(-6), status:'internal', by:'emp-9', note:'' },{ rev:'B', date:D(1), status:'inprogress', by:'emp-9', note:'تعديل بلاط الحوائط' }] },
    { id:'drw-5', number:'A-305', titleAr:'تفاصيل الواجهة الجنوبية', titleEn:'South Facade Details', projectId:'prj-3', deptId:'dep-arch', engineerId:'emp-3', discipline:'facade', rev:'A', submission: D(6), status:'notstarted', approvedBy:'', file:'', comments:'', isDemo:true, revisions:[] },
    { id:'drw-6', number:'A-401', titleAr:'تفاصيل السلم الرئيسي', titleEn:'Main Staircase Details', projectId:'prj-2', deptId:'dep-tech', engineerId:'emp-5', discipline:'staircase', rev:'B', submission: D(-12), status:'approved', approvedBy:'م. طارق', file:'A-401-RB.pdf', comments:'', isDemo:true,
      revisions:[{ rev:'A', date:D(-25), status:'approvedcomments', by:'emp-5', note:'' },{ rev:'B', date:D(-12), status:'approved', by:'emp-5', note:'معتمدة' }] },
    { id:'drw-7', number:'A-150', titleAr:'مخططات التشطيبات — الدور الأرضي', titleEn:'Floor Finishes Plan', projectId:'prj-1', deptId:'dep-tech', engineerId:'emp-6', discipline:'floor_finishes', rev:'A', submission: D(-6), status:'rejected', approvedBy:'الاستشاري', file:'A-150-RA.pdf', comments:'تعارض مع بلاط المدخل', isDemo:true,
      revisions:[{ rev:'A', date:D(-6), status:'rejected', by:'emp-6', note:'مرفوضة من الاستشاري' }] },
    { id:'drw-8', number:'JD-05', titleAr:'تفاصيل نجارة المكتبة', titleEn:'Library Joinery Details', projectId:'prj-4', deptId:'dep-tech', engineerId:'emp-5', discipline:'joinery', rev:'A', submission: D(-3), status:'internal', approvedBy:'', file:'JD-05-RA.pdf', comments:'', isDemo:true, revisions:[] },
    { id:'drw-9', number:'A-110', titleAr:'قطاعات وواجهات — فيلا', titleEn:'Sections & Elevations', projectId:'prj-1', deptId:'dep-arch', engineerId:'emp-4', discipline:'sections', rev:'B', submission: D(-8), status:'approvedcomments', approvedBy:'م. كريم', file:'A-110-RB.pdf', comments:'تعديل منسوب السقف', isDemo:true,
      revisions:[{ rev:'A', date:D(-18), status:'submitted', by:'emp-4', note:'' },{ rev:'B', date:D(-8), status:'approvedcomments', by:'emp-3', note:'ملاحظات منسوب' }] }
  ];
  const bim = {
    models: [
      { id:'mdl-1', name:'AR-Model — Down Town Mall', projectId:'prj-2', discipline:'Architectural', lod:'lod350', rev:'R12', status:'inprogress', ownerId:'emp-8', updated:D(-1), isDemo:true },
      { id:'mdl-2', name:'AR-Model — Yasmin Villa', projectId:'prj-1', discipline:'Architectural', lod:'lod300', rev:'R05', status:'review', ownerId:'emp-7', updated:D(-3), isDemo:true },
      { id:'mdl-3', name:'AR-Model — Admin HQ', projectId:'prj-3', discipline:'Architectural', lod:'lod200', rev:'R02', status:'inprogress', ownerId:'emp-8', updated:D(-5), isDemo:true }
    ],
    clashes: [
      { id:'cl-1', title:'تعارض دكت تكييف مع كمرة B-12', projectId:'prj-2', zone:'Level 1 / Grid C4', severity:'high', status:'progress', ownerId:'emp-7', date:D(-2), note:'تحويل مسار الدكت 40 سم', isDemo:true },
      { id:'cl-2', title:'تعارض فتحة سلم مع عمود', projectId:'prj-2', zone:'Level 0 / Core', severity:'medium', status:'open', ownerId:'emp-8', date:D(-1), note:'', isDemo:true },
      { id:'cl-3', title:'تداخل واجهة زجاجية مع هيكل معدني', projectId:'prj-1', zone:'Elevation South', severity:'low', status:'closed', ownerId:'emp-7', date:D(-9), note:'تم الحل', isDemo:true }
    ],
    reviews: [
      { id:'rv-1', title:'Navisworks Review — Clash Run 2', projectId:'prj-2', date:D(-6), attendees:['emp-7','emp-8','emp-5'], note:'12 تعارض، 9 تم حلها', isDemo:true },
      { id:'rv-2', title:'BIM Coordination — MEP Kickoff', projectId:'prj-3', date:D(2), attendees:['emp-7','emp-8'], note:'', isDemo:true }
    ],
    deliverables: [
      { id:'dv-1', name:'BIM Execution Plan (BEP) v1', projectId:'prj-2', due:D(-15), status:'done', note:'', isDemo:true },
      { id:'dv-2', name:'Clash Report #3', projectId:'prj-2', due:D(1), status:'inprogress', note:'', isDemo:true },
      { id:'dv-3', name:'Model Delivery — LOD 300', projectId:'prj-1', due:D(12), status:'pending', note:'', isDemo:true }
    ],
    issues: [
      { id:'is-1', title:'نموذج الإنشائي غير محدّث بعد تعديل المحاور', projectId:'prj-2', ownerId:'emp-7', status:'progress', date:D(-2), isDemo:true }
    ]
  };
  const meetings = [
    { id:'mt-1', type:'bim_coord', titleAr:'تنسيق BIM — مول داون تاون', titleEn:'BIM Coordination — Down Town Mall', projectId:'prj-2', date: D(1)+'T10:30', participants:['emp-7','emp-8','emp-5','emp-2'], decisions:'', notes:'مراجعة Clash Report #3', taskIds:[], isDemo:true },
    { id:'mt-2', type:'project_review', titleAr:'مراجعة مشروع فيلا الياسمين', titleEn:'Project Review — Yasmin Villa', projectId:'prj-1', date: D(-4)+'T12:00', participants:['emp-2','emp-3','emp-5'], decisions:'الموافقة على تعديل الواجهة الشمالية', notes:'', taskIds:[], isDemo:true }
  ];
  const crm = [
    { id:'crm-1', clientName:'م. هشام عبد الحميد', company:'شركة دلتا للتطوير', contact:'0100 000 0001', projectType:'villa', value:450000, stage:'proposal', lastContact:D(-3), nextAction:'متابعة العرض المالي', followUp:D(2), isDemo:true,
      proposals:[{ id:'pp-1', titleAr:'عرض فني ومالي — فيلا', titleEn:'Technical & Financial Proposal', value:450000, status:'sent', date:D(-3) }] },
    { id:'crm-2', clientName:'أ. نهى صبري', company:'مكتب النخبة الاستشاري', contact:'0100 000 0002', projectType:'interior', value:180000, stage:'meeting', lastContact:D(-1), nextAction:'اجتماع في المقر', followUp:D(1), isDemo:true, proposals:[] },
    { id:'crm-3', clientName:'م. وليد رمضان', company:'مجموعة رمضان العقارية', contact:'0100 000 0003', projectType:'commercial', value:1200000, stage:'negotiation', lastContact:D(0), nextAction:'تعديل نطاق العمل', followUp:D(3), isDemo:true,
      proposals:[{ id:'pp-2', titleAr:'عرض فني ومالي — مول', titleEn:'Technical & Financial Proposal', value:1200000, status:'sent', date:D(-7) }] },
    { id:'crm-4', clientName:'أ. سلمى فتحي', company:'عميل خاص', contact:'0100 000 0004', projectType:'interior', value:95000, stage:'won', lastContact:D(-10), nextAction:'بدء التنفيذ', followUp:D(5), isDemo:true, proposals:[] },
    { id:'crm-5', clientName:'م. إيهاب نصر', company:'شركة أفق', contact:'0100 000 0005', projectType:'admin', value:800000, stage:'contacted', lastContact:D(-5), nextAction:'إرسال بروفايل الشركة', followUp:D(4), isDemo:true, proposals:[] }
  ];
  const files = [
    { id:'fl-1', name:'A-101-RC.pdf', type:'pdf', projectId:'prj-2', deptId:'dep-tech', discipline:'arch_plans', rev:'C', link:'', date:D(-2), isDemo:true },
    { id:'fl-2', name:'DownTown-AR-R12.rvt', type:'revit', projectId:'prj-2', deptId:'dep-bim', discipline:'', rev:'R12', link:'', date:D(-1), isDemo:true },
    { id:'fl-3', name:'BOQ-FAC-01.xlsx', type:'boq', projectId:'prj-1', deptId:'dep-qs', discipline:'', rev:'A', link:'', date:D(0), isDemo:true },
    { id:'fl-4', name:'Villa-Specs.pdf', type:'specs', projectId:'prj-1', deptId:'dep-tech', discipline:'', rev:'B', link:'', date:D(-12), isDemo:true },
    { id:'fl-5', name:'Facade-Render-01.jpg', type:'render', projectId:'prj-3', deptId:'dep-arch', discipline:'facade', rev:'A', link:'', date:D(-8), isDemo:true },
    { id:'fl-6', name:'Client-Presentation-DD.pptx', type:'pres', projectId:'prj-3', deptId:'dep-mkt', discipline:'', rev:'A', link:'', date:D(-2), isDemo:true },
    { id:'fl-7', name:'Contract-Nile-Development.pdf', type:'contract', projectId:'prj-1', deptId:'dep-mgmt', discipline:'', rev:'A', link:'', date:D(-70), isDemo:true },
    { id:'fl-8', name:'A-201-RB.pdf', type:'pdf', projectId:'prj-2', deptId:'dep-tech', discipline:'doors', rev:'B', link:'', date:D(-1), isDemo:true }
  ];
  const decisions = [
    { id:'dc-1', title:'اعتماد تسليم رسومات A-101 للاستشاري', projectId:'prj-2', requestedBy:'emp-5', date:D(-1), status:'pending', isDemo:true },
    { id:'dc-2', title:'تعديل مدة التسليم النهائي لمول داون تاون', projectId:'prj-2', requestedBy:'emp-2', date:D(0), status:'pending', isDemo:true },
    { id:'dc-3', title:'اعتماد عرض مالي جديد — مجموعة رمضان', projectId:'', requestedBy:'emp-12', date:D(0), status:'pending', isDemo:true }
  ];
  const villa = villaSeedRecords();
  projects.push(villa.project);
  drawings.push.apply(drawings, villa.drawings);
  files.push.apply(files, villa.files);
  tasks.push.apply(tasks, villa.tasks);

  return {
    meta: { version: APP_VERSION, villaSeeded: true, companyName: '', lang: 'ar', theme: 'light', createdAt: new Date().toISOString(), demo: true },
    departments, employees, projects, tasks, drawings, bim, meetings, crm, files, decisions,
    integrations: ENUM.integrations.map(i => ({ id:i.id, connected:false, note:'' })),
    log: [{ at: new Date().toISOString(), actor:'System', action:'seed', detail:'Demo data created' }]
  };
}
