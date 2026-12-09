/* ===== DOM + UI primitives ===== */
function h(tag, attrs) {
  const el = document.createElement(tag);
  const a = attrs || {};
  for (const k in a) {
    const v = a[k];
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else el.setAttribute(k, v);
  }
  for (let i = 2; i < arguments.length; i++) {
    const c = arguments[i];
    if (c === null || c === undefined || c === false) continue;
    if (Array.isArray(c)) c.forEach(x => x && el.appendChild(typeof x === 'string' ? document.createTextNode(x) : x));
    else el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return el;
}
const $ = (sel, root) => (root || document).querySelector(sel);

function toast(msg, kind) {
  const el = h('div', { class:'toast' + (kind === 'bad' ? ' bad' : ''), text: msg });
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2200);
  setTimeout(() => el.remove(), 2600);
}

function closeOverlays() {
  document.querySelectorAll('.overlay,.drawer').forEach(n => n.remove());
}

function openModal(opts) {
  const overlay = h('div', { class:'overlay', onclick: (e) => { if (e.target === overlay && opts.dismissable !== false) closeOverlays(); } });
  const body = h('div', { class:'mbd' });
  if (opts.body) body.appendChild(opts.body);
  const modal = h('div', { class:'modal', style: opts.width ? { width: opts.width } : null },
    h('div', { class:'mhd' },
      h('div', { style:{ flex:'1' } }, h('h2', { text: opts.title || '' }), opts.subtitle ? h('div', { class:'muted', text: opts.subtitle }) : null),
      h('button', { class:'iconbtn', onclick: closeOverlays, title:'Close' }, ic('close', 16))),
    body,
    opts.footer ? h('div', { class:'mft' }, opts.footer) : null
  );
  overlay.appendChild(modal);
  document.body.appendChild(overlay);
  return { overlay, modal, body };
}

function openDrawer(opts) {
  const drawer = h('div', { class:'drawer' },
    h('div', { class:'dhd' },
      h('div', { style:{ flex:'1' } }, opts.title),
      h('button', { class:'iconbtn', onclick: closeOverlays, title: t('إغلاق','Close') }, ic('close', 16))),
    h('div', { class:'dbd' }, opts.body || ''),
    opts.footer ? h('div', { class:'dft' }, opts.footer) : null
  );
  document.body.appendChild(drawer);
  return drawer;
}

function confirmDialog(message, onYes) {
  const { modal } = openModal({
    title: t('تأكيد', 'Confirm'),
    width: '420px',
    body: h('div', { style:{ padding:'4px 2px' }, text: message }),
    footer: [
      h('button', { class:'btn ghost', onclick: closeOverlays }, t('إلغاء', 'Cancel')),
      h('button', { class:'btn danger', onclick: () => { closeOverlays(); onYes(); } }, t('تأكيد الحذف', 'Confirm'))
    ]
  });
  return modal;
}

/* ---------- form builder ---------- */
function fieldInput(f, value) {
  if (f.type === 'file') return fileField(f, value);
  const id = 'f_' + f.key;
  let input;
  if (f.type === 'select') {
    input = h('select', { class:'input', id });
    const opts = (typeof f.options === 'function' ? f.options() : f.options) || [];
    if (!f.required) input.appendChild(h('option', { value:'' }, f.placeholder || '—'));
    opts.forEach(o => {
      const op = h('option', { value:o.value }, o.label);
      if (String(o.value) === String(value === undefined ? '' : value)) op.selected = true;
      input.appendChild(op);
    });
  } else if (f.type === 'textarea') {
    input = h('textarea', { class:'input', id, rows: f.rows || 3 });
    input.value = value || '';
  } else if (f.type === 'checkbox') {
    input = h('input', { type:'checkbox', id });
    input.checked = !!value;
  } else {
    input = h('input', { class:'input', id, type: f.type || 'text' });
    if (f.type === 'date') input.type = 'date';
    if (f.type === 'datetime-local') input.type = 'datetime-local';
    if (f.type === 'number') input.type = 'number';
    if (f.step) input.step = f.step;
    if (f.min !== undefined) input.min = f.min;
    if (f.placeholder) input.placeholder = f.placeholder;
    input.value = value === undefined || value === null ? '' : value;
  }
  return input;
}

function formModal(opts) {
  const values = Object.assign({}, opts.values || {});
  const grid = h('div', { class:'form-grid' });
  const inputs = {};
  (opts.fields || []).forEach(f => {
    const input = fieldInput(f, values[f.key]);
    inputs[f.key] = input;
    grid.appendChild(h('div', { class:'field' + (f.full ? ' full' : '') },
      h('label', { for:'f_' + f.key }, f.label, f.required ? h('span', { style:{ color:'var(--bad)' } }, ' *') : null),
      input,
      f.hint ? h('div', { class:'muted', text: f.hint }) : null));
  });
  const err = h('div', { class:'muted', style:{ color:'var(--bad)', marginTop:'8px' } });
  const body = h('div', {}, opts.intro ? h('p', { class:'muted', style:{ marginTop:'0' }, text: opts.intro }) : null, grid, err);
  const submit = () => {
    const out = {};
    for (const f of opts.fields || []) {
      const inp = inputs[f.key];
      if (f.type === 'file') {
        const up = inp && inp.__upload;
        out[f.key] = up ? up.path : (values[f.key] || '');
        if (up && f.metaKey) out[f.metaKey] = { path: up.path, name: up.name, size: up.size, mime: up.mime, at: up.at };
        if (f.required && !up && !values[f.key]) {
          err.textContent = t('الحقل مطلوب: ', 'Required field: ') + f.label;
          return;
        }
        continue;
      }
      let v = f.type === 'checkbox' ? inp.checked : inp.value;
      if (typeof v === 'string') v = v.trim();
      if (f.type === 'number') v = v === '' ? '' : Number(v);
      if (f.required && (v === '' || v === null || v === undefined)) {
        err.textContent = t('الحقل مطلوب: ', 'Required field: ') + f.label;
        inp.focus();
        return;
      }
      out[f.key] = v;
    }
    const ok = opts.onSubmit(out);
    if (ok !== false) closeOverlays();
  };
  const { modal } = openModal({
    title: opts.title,
    subtitle: opts.subtitle,
    width: opts.width || '640px',
    body,
    footer: [
      h('button', { class:'btn ghost', onclick: closeOverlays }, t('إلغاء', 'Cancel')),
      h('button', { class:'btn', onclick: submit }, opts.submitLabel || t('حفظ', 'Save'))
    ]
  });
  modal.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') submit(); });
  const first = modal.querySelector('.input');
  if (first) setTimeout(() => first.focus(), 40);
}

/* ---------- table ---------- */
function dataTable(opts) {
  const wrap = h('div', { class:'tbl-wrap' });
  if (!opts.rows.length) {
    wrap.appendChild(emptyState(opts.empty || t('لا توجد بيانات بعد.', 'No records yet.'), opts.emptyHint || '', opts.emptyIcon || 'info'));
    return wrap;
  }
  const table = h('table');
  const thead = h('thead');
  const trh = h('tr');
  opts.columns.forEach(c => trh.appendChild(h('th', { style: c.width ? { width:c.width } : null }, c.label)));
  thead.appendChild(trh);
  const tbody = h('tbody');
  opts.rows.forEach(row => {
    const tr = h('tr', { style: opts.onRowClick ? { cursor:'pointer' } : null });
    if (opts.onRowClick) tr.addEventListener('click', (e) => { if (e.target.closest('button,a,input')) return; opts.onRowClick(row); });
    opts.columns.forEach(c => {
      const td = h('td');
      const v = c.render ? c.render(row) : (row[c.key] === undefined ? '—' : row[c.key]);
      if (v instanceof Node) td.appendChild(v); else td.textContent = v === '' || v === null ? '—' : v;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(thead); table.appendChild(tbody);
  wrap.appendChild(table);
  return wrap;
}

function progressBar(pct, kind) {
  const p = Math.max(0, Math.min(100, Math.round(pct || 0)));
  return h('div', { class:'row', style:{ gap:'8px', flexWrap:'nowrap' } },
    h('div', { class:'bar ' + (kind || (p < 35 ? 'bad' : p < 70 ? '' : 'ok')) }, h('i', { style:{ width:p + '%' } })),
    h('span', { class:'muted', style:{ minWidth:'32px' } }, p + '%'));
}

function avatarEl(name, size) {
  const s = size || 28;
  return h('div', { class:'avatar-dot', style:{ width:s+'px', height:s+'px', background:colorFor(name), fontSize: Math.round(s*0.38)+'px' } }, initials(name));
}

function empCell(id) {
  const e = get('employees', id);
  if (!e) return h('span', { class:'muted' }, '—');
  return h('div', { class:'row', style:{ gap:'7px', flexWrap:'nowrap' } }, avatarEl(e.name, 24), h('span', { text:e.name }));
}

function kpiCard(n, labelText, tone, sub, iconName) {
  return h('div', { class:'card kpi', dataset:{ tone: tone || '' } },
    iconName ? h('div', { class:'kpi-ico' }, ic(iconName, 16)) : null,
    h('div', { class:'n', style: tone ? { color:'var(--' + tone + ')' } : null }, String(n)),
    h('div', { class:'l' }, labelText),
    sub ? h('div', { class:'t', text: sub }) : null);
}

/* donut chart: items = [{label, value, color}] */
function donutChart(items, opts) {
  const o = opts || {};
  const size = o.size || 148, stroke = o.stroke || 16;
  const total = items.reduce((a, b) => a + b.value, 0) || 1;
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', size); svg.setAttribute('height', size);
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('class', 'chart');
  svg.style.height = size + 'px';
  const bg = document.createElementNS(ns, 'circle');
  bg.setAttribute('cx', size/2); bg.setAttribute('cy', size/2); bg.setAttribute('r', r);
  bg.setAttribute('fill', 'none'); bg.setAttribute('stroke', 'var(--line-2)'); bg.setAttribute('stroke-width', stroke);
  svg.appendChild(bg);
  let acc = 0;
  items.forEach(it => {
    if (!it.value) return;
    const seg = document.createElementNS(ns, 'circle');
    seg.setAttribute('cx', size/2); seg.setAttribute('cy', size/2); seg.setAttribute('r', r);
    seg.setAttribute('fill', 'none');
    seg.setAttribute('stroke', it.color || 'var(--gold)');
    seg.setAttribute('stroke-width', stroke);
    seg.setAttribute('stroke-linecap', 'butt');
    seg.setAttribute('stroke-dasharray', `${(it.value/total)*c} ${c}`);
    seg.setAttribute('stroke-dashoffset', `${-acc * c}`);
    seg.setAttribute('transform', `rotate(-90 ${size/2} ${size/2})`);
    acc += it.value / total;
    svg.appendChild(seg);
  });
  const center = h('div', { class:'center' },
    h('b', { text: String(o.centerValue !== undefined ? o.centerValue : total) }),
    h('span', { text: o.centerLabel || '' }));
  const wrap = h('div', { class:'donut', style:{ width:size+'px', height:size+'px' } }, svg, center);
  const legend = h('div', { class:'legend' },
    items.filter(i => i.value).map(i => h('span', {}, h('i', { style:{ background: i.color || 'var(--gold)' } }), i.label + ' · ' + i.value)));
  return h('div', { class:'donut-wrap' }, wrap, legend);
}

function emptyState(title, hint, iconName) {
  return h('div', { class:'empty-state' },
    h('div', { class:'es-ic' }, ic(iconName || 'info', 20)),
    h('b', { text: title }),
    hint ? h('span', { text: hint }) : null);
}

function barChart(items, opts) {
  const max = Math.max(1, ...items.map(i => i.value));
  const wrap = h('div', { style:{ display:'grid', gap:'7px' } });
  items.forEach(it => {
    wrap.appendChild(h('div', { style:{ display:'grid', gridTemplateColumns:'minmax(90px,34%) 1fr auto', gap:'9px', alignItems:'center' } },
      h('div', { style:{ fontSize:'12px', color:'var(--txt-2)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }, text: it.label }),
      h('div', { class:'bar', style:{ height:'9px' } }, h('i', { style:{ width: Math.round(it.value / max * 100) + '%', background: it.color || undefined } })),
      h('div', { style:{ fontSize:'12px', color:'var(--txt-3)', minWidth:'34px', textAlign: isRTL() ? 'left' : 'right' }, text: String(it.value) })));
  });
  return wrap;
}

function sectionTitle(text, action) {
  return h('div', { class:'sec-title' }, h('h2', { text }), h('div', { class:'line' }), action || null);
}

function pageHead(title, sub, actions) {
  return h('div', { class:'row', style:{ justifyContent:'space-between', marginBottom:'14px' } },
    h('div', {}, h('h1', { text: title }), sub ? h('div', { class:'muted', text: sub }) : null),
    h('div', { class:'row' }, actions || null));
}

function notAllowed() {
  return h('div', { class:'card' }, h('div', { class:'bd' },
    h('h2', { text: t('ليس لديك صلاحية', 'Not permitted') }),
    h('p', { class:'muted', text: t('الدور الحالي لا يسمح بهذا الإجراء. سجّل الدخول كمالك الشركة للتحكم الكامل.', 'Your current role does not allow this action. Sign in as Owner for full control.') })));
}
