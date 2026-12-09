/* ===== Live isometric office scene ("المكتب لايف") ===== */
const IsoOffice = (() => {
  let renderer, scene, camera, host, pillsEl, counterEl, raf, clock, disposed = false;
  let root, seats = [], pills = [], ray, hoverId = null, bounds = null, deskBounds = null;
  let yaw = 0, zoom = 1, drag = null, moved = 0, onEmp = null;
  const VIEW = 9.0;
  let _target = null, _deskTarget = null;
  function narrow() { return camera && camera.aspect < 1.25; }
  function targetVec() { return (narrow() && _deskTarget) ? _deskTarget : (_target || (_target = new THREE.Vector3(0, 1.5, 0.2))); }

  const C = {
    bg:'#08111A', floor:'#132430', desk:'#E2EBF0', metal:'#2B3D4B', dark:'#0F1A22',
    teal:'#2ED3C4', gold:'#C6A15B', chair:'#243543', paper:'#F4F7F9'
  };
  const SKIN = ['#EFC7A3','#D9A177','#C08756','#A96C43','#8A5233','#F2D3B4'];
  const HAIR = ['#1B242C','#33251C','#4A3524','#6B4B2E','#12262F','#2B2B2B'];
  const SHIRT = ['#2FB6A8','#E8735A','#5B9BD5','#D9C08A','#9B7BD4','#E7EEF2','#3F7F6E','#C6A15B'];

  function hash(s) { let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return Math.abs(x); }

  /* ---------- textures ---------- */
  function floorTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#0E1C26'; x.fillRect(0, 0, 256, 256);
    const g = x.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, 'rgba(46,211,196,.05)'); g.addColorStop(1, 'rgba(0,0,0,.10)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = 'rgba(78,150,170,.55)'; x.lineWidth = 2; x.strokeRect(1, 1, 254, 254);
    x.strokeStyle = 'rgba(78,150,170,.16)'; x.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 256); x.stroke();
      x.beginPath(); x.moveTo(0, i * 64); x.lineTo(256, i * 64); x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14);
    return t;
  }

  function skylineTexture() {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 512;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#0B1B29'); g.addColorStop(.55, '#0E2231'); g.addColorStop(1, '#0A151F');
    x.fillStyle = g; x.fillRect(0, 0, 2048, 512);
    const bands = [
      { base: 210, col: '#183347', win: 'rgba(64,224,208,.42)' },
      { base: 280, col: '#142C3E', win: 'rgba(226,186,110,.40)' },
      { base: 350, col: '#102434', win: 'rgba(140,205,235,.30)' }
    ];
    bands.forEach((b, bi) => {
      let px = -40 + bi * 17;
      while (px < 2088) {
        const w = 46 + (hash('b' + bi + px) % 70);
        const h = 70 + (hash('h' + bi + px) % (150 - bi * 26));
        x.fillStyle = b.col; x.fillRect(px, b.base - h, w, h + 40);
        x.fillStyle = 'rgba(255,255,255,.035)'; x.fillRect(px, b.base - h, w, 3);
        for (let wy = b.base - h + 12; wy < b.base + 20; wy += 14) {
          for (let wx = px + 7; wx < px + w - 7; wx += 13) {
            if (hash(wx + ':' + wy + ':' + bi) % 100 < 34) { x.fillStyle = b.win; x.fillRect(wx, wy, 5, 6); }
          }
        }
        px += w + 12 + (hash('g' + px) % 16);
      }
    });
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function glowTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0, 'rgba(46,211,196,.30)');
    g.addColorStop(.5, 'rgba(46,211,196,.09)');
    g.addColorStop(1, 'rgba(46,211,196,0)');
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  function screenTexture(tint) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160;
    const x = c.getContext('2d');
    x.fillStyle = '#0B141B'; x.fillRect(0, 0, 256, 160);
    x.fillStyle = tint; x.globalAlpha = .85; x.fillRect(16, 18, 224, 10);
    x.globalAlpha = .55;
    for (let i = 0; i < 7; i++) x.fillRect(16, 44 + i * 14, 60 + ((i * 37) % 150), 5);
    x.globalAlpha = .8; x.fillRect(16, 132, 90, 6);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  /* ---------- geometry helpers ---------- */
  function mat(color, opts) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .82, metalness: .04 }, opts || {})); }
  function box(w, h, d, color) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), color.isMaterial ? color : mat(color));
    m.castShadow = true; m.receiveShadow = true; return m;
  }
  function cyl(rt, rb, h, color, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 18), color.isMaterial ? color : mat(color));
    m.castShadow = true; m.receiveShadow = true; return m;
  }
  function ball(r, color, wseg) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, wseg || 18, 14), color.isMaterial ? color : mat(color));
    m.castShadow = true; m.receiveShadow = true; return m;
  }

  /* ---------- furniture ---------- */
  function makeDesk(emp) {
    const g = new THREE.Group();
    const top = box(2.5, .09, 1.32, C.desk); top.position.y = .74; g.add(top);
    [-1.12, 1.12].forEach(sx => {
      [.52, -.52].forEach(sz => { const leg = box(.10, .72, .10, C.metal); leg.position.set(sx, .36, sz); g.add(leg); });
    });
    const bar = box(2.1, .06, .06, C.metal); bar.position.set(0, .18, .5); g.add(bar);
    const mon = new THREE.Group();
    const stand = box(.30, .03, .16, C.metal); stand.position.y = .015; mon.add(stand);
    const neck = box(.07, .22, .07, C.metal); neck.position.y = .13; mon.add(neck);
    const frame = box(.84, .50, .05, '#16232D'); frame.position.y = .47; mon.add(frame);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(.76, .42), new THREE.MeshBasicMaterial({ map: screenTexture(C.teal) }));
    scr.position.set(0, .47, .028); mon.add(scr);
    mon.position.set(.66, .79, -.18); mon.rotation.y = -.55; g.add(mon);
    const kb = box(.58, .02, .19, '#2C3E4C'); kb.position.set(-.18, .79, .26); kb.rotation.y = .06; g.add(kb);
    const mouse = ball(.045, '#2C3E4C'); mouse.position.set(.22, .80, .28); g.add(mouse);
    const mug = cyl(.055, .05, .10, SHIRT[(hash(emp.id) >> 5) % SHIRT.length], 14); mug.position.set(-.94, .84, .10); g.add(mug);
    if (hash(emp.id) % 2) {
      const p1 = box(.30, .006, .21, C.paper); p1.position.set(-.60, .795, -.30); p1.rotation.y = .18; g.add(p1);
      const p2 = box(.30, .006, .21, '#E9EFF3'); p2.position.set(-.58, .802, -.34); p2.rotation.y = .06; g.add(p2);
    }
    if (hash(emp.id + 'p') % 3 === 0) {
      const pot = cyl(.07, .055, .12, '#D9C08A', 12); pot.position.set(.86, .85, -.30); g.add(pot);
      const leaf = ball(.11, '#2E9E68', 10); leaf.position.set(.86, .95, -.30); leaf.scale.set(1, .8, 1); g.add(leaf);
    }
    return { group: g, screen: scr, frame };
  }

  function makePerson(emp) {
    const h = hash(emp.id);
    const skin = SKIN[h % SKIN.length], hair = HAIR[(h >> 3) % HAIR.length], shirt = SHIRT[(h >> 5) % SHIRT.length];
    const g = new THREE.Group();
    const seat = box(.52, .08, .50, C.chair); seat.position.set(0, .46, 0); g.add(seat);
    const back = box(.52, .58, .09, C.chair); back.position.set(0, .74, -.24); g.add(back);
    const post = cyl(.045, .045, .30, '#1B2833', 12); post.position.set(0, .28, 0); g.add(post);
    const foot = cyl(.26, .26, .05, '#1B2833', 16); foot.position.set(0, .04, 0); g.add(foot);
    const torso = ball(.24, shirt); torso.scale.set(1, 1.22, .78); torso.position.set(0, .78, .01); g.add(torso);
    const neck = cyl(.055, .06, .07, skin, 12); neck.position.set(0, 1.00, .01); g.add(neck);
    const head = ball(.20, skin); head.scale.set(1, 1.02, .99); head.position.set(0, 1.12, .02); g.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(.209, 20, 14, 0, Math.PI * 2, 0, Math.PI * .33), mat(hair));
    hairCap.position.copy(head.position); hairCap.castShadow = true; g.add(hairCap);
    [-.075, .075].forEach(ex => { const e = ball(.030, '#1B242B', 10); e.position.set(ex, 1.135, .185); g.add(e); });
    const mouth = box(.055, .014, .012, '#8E5A46'); mouth.position.set(0, 1.065, .196); g.add(mouth);
    const armL = cyl(.045, .05, .40, shirt, 10); armL.position.set(-.19, .88, .16); armL.rotation.set(-1.05, 0, .16); g.add(armL);
    const armR = cyl(.045, .05, .40, shirt, 10); armR.position.set(.19, .88, .16); armR.rotation.set(-1.05, 0, -.16); g.add(armR);
    const handL = ball(.048, skin, 10); handL.position.set(-.23, .74, .33); g.add(handL);
    const handR = ball(.048, skin, 10); handR.position.set(.23, .74, .33); g.add(handR);
    [-.11, .11].forEach(lx => { const leg = cyl(.06, .06, .42, '#2A3B48', 10); leg.position.set(lx, .26, .20); g.add(leg); });
    return { group: g, head, torso, armL, armR, handL, handR, hairCap };
  }

  function makeChairDesk(emp) {
    const g = new THREE.Group();
    const d = makeDesk(emp), p = makePerson(emp);
    d.group.position.set(0, 0, .18);
    p.group.position.set(0, 0, -.80); p.group.scale.setScalar(1.06);
    g.add(d.group); g.add(p.group);
    g.userData.empId = emp.id;
    return { group: g, desk: d, person: p };
  }

  /* ---------- live status from app data ---------- */
  function statusOf(emp) {
    const tasks = all('tasks').filter(x => x.assigneeId === emp.id);
    const live = tasks.find(x => x.status === 'inprogress');
    if (live) return { key:'work', label: t('شغال دلوقتي', 'Working now'), color:'#2ED3C4', task: live };
    if (emp.status === 'busy') return { key:'busy', label: t('مشغول', 'Busy'), color:'#C6A15B', task: null };
    const rv = tasks.find(x => x.status === 'review');
    if (rv) return { key:'review', label: t('مراجعة', 'In review'), color:'#5B9BD5', task: rv };
    return { key:'free', label: t('متاح', 'Available'), color:'#6E8798', task: null };
  }
  function arNum(n) {
    const s = String(n);
    return lang() === 'ar' ? s.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]) : s;
  }

  /* ---------- scene ---------- */
  function buildScene(employees) {
    scene = new THREE.Scene();
    scene.background = null;

    root = new THREE.Group(); scene.add(root);
    const hemi = new THREE.HemisphereLight(0x8fc7d8, 0x08121b, .40); scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff0d8, .92);
    key.position.set(9, 16, 7); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 3.2; key.shadow.bias = -0.0006;
    const sc = key.shadow.camera; sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 60;
    root.add(key);
    const rim = new THREE.DirectionalLight(0x2ED3C4, .34); rim.position.set(-10, 7, -9); root.add(rim);
    const fill = new THREE.DirectionalLight(0xdcecf5, .48); fill.position.set(-2, 7, 16); root.add(fill);

    // skyline backdrop + glow band
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(13, 13),
      new THREE.MeshBasicMaterial({ map: glowTexture(), transparent:true, opacity:.38, blending: THREE.AdditiveBlending, depthWrite:false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = .015; root.add(glow);

    // floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(25, 25), mat(0x54687a, { map: floorTexture(), roughness: .95 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);

    // desks: 3 columns x 4 rows, staggered
    const xs = [-4.45, 0, 4.45], zs = [-4.55, -1.5, 1.55, 4.6];
    employees.forEach((emp, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const seat = makeChairDesk(emp);
      const sx = xs[col] + (row % 2 ? .5 : -.25);
      seat.group.position.set(sx, 0, zs[row]);
      seat.group.rotation.y = row % 2 ? -.06 : .06;
      root.add(seat.group);
      const ring = new THREE.Mesh(new THREE.RingGeometry(.62, .70, 40),
        new THREE.MeshBasicMaterial({ color: 0x2ED3C4, transparent:true, opacity:.0, side: THREE.DoubleSide, depthWrite:false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(sx, .02, zs[row] - .78); root.add(ring);
      seats.push({ emp, ...seat, ring, st: statusOf(emp), phase: Math.random() * 6.28, base: seat.group.position.clone() });
    });

    bounds = new THREE.Box3().setFromObject(root);
    deskBounds = new THREE.Box3();
    seats.forEach(st => deskBounds.expandByObject(st.group));
    deskBounds.expandByScalar(.7);
    const c = bounds.getCenter(new THREE.Vector3());
    _target = new THREE.Vector3(c.x, c.y + .2, c.z);
    const dc = deskBounds.getCenter(new THREE.Vector3());
    _deskTarget = new THREE.Vector3(dc.x, dc.y + .35, dc.z);

    // corner plants
    [[-9.4, -6.6], [9.4, -6.6], [-9.4, 6.6], [9.4, 6.6]].forEach(([px, pz]) => {
      const g = new THREE.Group();
      const pot = cyl(.34, .26, .62, '#D9C08A', 16); pot.position.y = .31; g.add(pot);
      for (let i = 0; i < 5; i++) {
        const leaf = ball(.42, i % 2 ? '#2E9E68' : '#256F4C', 10);
        leaf.position.set(Math.cos(i * 1.7) * .22, 1.02 + (i % 3) * .16, Math.sin(i * 1.7) * .22);
        leaf.scale.set(1, .82, 1); g.add(leaf);
      }
      g.position.set(px, 0, pz); root.add(g);
    });
  }

  /* ---------- overlay UI ---------- */
  function shortName(n) { return String(n).replace(/^(م\.|أ\.|د\.)\s*/, '').split(' ').slice(0, 2).join(' '); }

  function skylineSVG(w) {
    let out = '', x = -30, i = 0;
    const bands = [
      { col:'#122A3B', win:'rgba(64,224,208,.30)', base: 1.0, hmin: 58, hmax: 108 },
      { col:'#0E2130', win:'rgba(226,186,110,.26)', base: 1.0, hmin: 34, hmax: 82 },
      { col:'#0A1826', win:'rgba(140,205,235,.18)', base: 1.0, hmin: 18, hmax: 56 }
    ];
    bands.forEach((b, bi) => {
      x = -30 - bi * 11;
      while (x < w + 30) {
        const bw = 24 + (hash('w' + bi + x) % 46);
        const bh = b.hmin + (hash('h' + bi + x) % (b.hmax - b.hmin));
        const y = 260 - bh;
        out += `<rect x="${x}" y="${y}" width="${bw}" height="${bh + 60}" fill="${b.col}"/>`;
        for (let wy = y + 10; wy < 240; wy += 15) {
          for (let wx = x + 6; wx < x + bw - 6; wx += 12) {
            if (hash(wx + ':' + wy + ':' + bi) % 100 < 30) out += `<rect x="${wx}" y="${wy}" width="4" height="6" fill="${b.win}"/>`;
          }
        }
        x += bw + 8 + (hash('g' + bi + x) % 14);
        i++;
      }
    });
    return out;
  }

  function buildUI(hostEl) {
    const sky = h('div', { class:'iso-sky' });
    sky.innerHTML = `<svg viewBox="0 0 1000 260" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${skylineSVG(1000)}</svg>`;
    hostEl.appendChild(sky);
    const ui = h('div', { class:'iso-ui' });

    ui.appendChild(h('div', { class:'iso-title' },
      h('div', { class:'iso-kicker' }, h('span', { class:'iso-livedot' }), t('مباشر', 'Live')),
      h('h2', {}, t('المكتب لايف', 'Office live')),
      h('p', {}, t('كل مهندس قاعد على مكتبه — أول ما ياخد تاسك هتشوفه بيشتغل قدامك.',
        'Every engineer sits at their desk - as soon as a task is assigned you see them working.'))));

    counterEl = h('div', { class:'iso-counter' });
    ui.appendChild(counterEl);

    pillsEl = h('div', { class:'iso-pills' });
    ui.appendChild(pillsEl);

    ui.appendChild(h('button', { class:'iso-cta', onclick: () => { yaw = -0.62; zoom = 1; placeCamera(); } },
      ic('cube', 14), t('كل المكتب', 'Whole office')));

    ui.appendChild(h('div', { class:'iso-hint' },
      t('اسحب للتدوير · عجلة الماوس للتقريب · اضغط على أي مهندس تفتح بطاقته',
        'Drag to rotate · scroll to zoom · click an engineer to open the card')));

    hostEl.appendChild(ui);

    pills = seats.map((s, si) => {
      const el = h('div', { class:'iso-pill is-' + s.st.key },
        h('span', { class:'iso-dot', style:{ background: s.st.color } }),
        h('span', { class:'iso-pname' }, shortName(s.emp.name)),
        h('span', { class:'iso-pstat' }, s.st.label));
      pillsEl.appendChild(el);
      return { el, seat: s, stagger: si % 3 === 0 ? -19 : (si % 3 === 1 ? 9 : -6) };
    });
    refresh();
  }

  function refresh() {
    let working = 0;
    seats.forEach(s => {
      s.st = statusOf(s.emp);
      if (s.st.key === 'work') working++;
    });
    pills.forEach(p => {
      const st = p.seat.st;
      p.el.className = 'iso-pill is-' + st.key;
      p.el.title = st.label;
      p.el.querySelector('.iso-dot').style.background = st.color;
      p.el.querySelector('.iso-pstat').textContent = st.label;
    });
    if (counterEl) {
      counterEl.innerHTML = '';
      counterEl.appendChild(h('b', {}, arNum(working)));
      counterEl.appendChild(h('span', {}, t('شغالين دلوقتي', 'working now')));
      counterEl.classList.toggle('is-zero', working === 0);
    }
  }

  /* ---------- camera ---------- */
  function fitHalf() {
    const b = (narrow() && deskBounds) ? deskBounds : bounds;
    if (!b) return { x: VIEW, y: VIEW };
    camera.updateMatrixWorld();
    const inv = new THREE.Matrix4().copy(camera.matrixWorld).invert();
    const v = new THREE.Vector3();
    let mx = 0, my = 0;
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(inv);
      mx = Math.max(mx, Math.abs(v.x)); my = Math.max(my, Math.abs(v.y));
    }
    return { x: mx, y: my };
  }

  function placeCamera() {
    const el = 30.0 * Math.PI / 180;
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(el), Math.sin(el), Math.cos(yaw) * Math.cos(el));
    camera.position.copy(targetVec()).addScaledVector(dir, 42);
    camera.lookAt(targetVec());
    const need = fitHalf();
    const h = Math.max(need.y, need.x / Math.max(camera.aspect, .2)) * 1.06 / zoom;
    camera.top = h; camera.bottom = -h;
    camera.left = -h * camera.aspect; camera.right = h * camera.aspect;
    camera.updateProjectionMatrix();
  }
  function resize() {
    if (!renderer || !host) return;
    const w = host.clientWidth || 900, hgt = host.clientHeight || 560;
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    placeCamera();
  }

  /* ---------- animation ---------- */
  let ro = null, tickAcc = 0;
  function animate() {
    raf = requestAnimationFrame(animate);
    if (disposed || !renderer) return;
    const dt = Math.min(clock.getDelta(), .05), tt = clock.elapsedTime;
    const w = host.clientWidth || 900, hgt = host.clientHeight || 560;
    const v = new THREE.Vector3();
    tickAcc += dt; if (tickAcc > 2) { tickAcc = 0; refresh(); }

    seats.forEach(s => {
      const working = s.st.key === 'work';
      const sp = working ? 8.5 : 1.5, amp = working ? 1 : .3;
      const bob = Math.sin(tt * sp * .55 + s.phase) * (working ? .018 : .006);
      s.person.head.position.y = 1.13 + bob;
      s.person.hairCap.position.y = 1.13 + bob;
      s.person.torso.position.y = .78 + bob * .35;
      s.person.armL.rotation.x = -1.05 + Math.sin(tt * sp + s.phase) * .08 * amp;
      s.person.armR.rotation.x = -1.05 - Math.sin(tt * sp + s.phase) * .08 * amp;
      s.person.handL.position.y = .74 + Math.sin(tt * sp + s.phase) * .014 * amp;
      s.person.handR.position.y = .74 - Math.sin(tt * sp + s.phase) * .014 * amp;
      s.ring.material.opacity = working ? .30 + .22 * Math.sin(tt * 2.4 + s.phase) : 0;
      const k = working ? 1.15 + .08 * Math.sin(tt * 3 + s.phase) : .78;
      s.desk.screen.material.color.setRGB(k, k, k);
    });

    pills.forEach(p => {
      const s = p.seat;
      v.set(0, 1.68, -.78); s.group.localToWorld(v); v.project(camera);
      const x = (v.x * .5 + .5) * w, y = (-v.y * .5 + .5) * hgt;
      const lift = p.stagger || 0;
      p.el.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${(y + lift).toFixed(1)}px)`;
      p.el.style.opacity = (x < -60 || x > w + 60 || y < -30 || y > hgt + 60) ? '0' : '1';
    });

    renderer.render(scene, camera);
  }

  /* ---------- input ---------- */
  function pick(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    const nd = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(nd, camera);
    const hits = ray.intersectObjects(seats.map(s => s.group), true);
    for (const hit of hits) {
      let o = hit.object;
      while (o && !(o.userData && o.userData.empId)) o = o.parent;
      if (o && o.userData.empId) return o.userData.empId;
    }
    return null;
  }
  function onDown(ev) { drag = { x: ev.clientX, y: ev.clientY, yaw, moved: 0 }; }
  function onMove(ev) {
    if (!drag) return;
    const dx = ev.clientX - drag.x;
    drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(ev.clientY - drag.y));
    yaw = Math.max(-.75, Math.min(.35, drag.yaw + dx * .005));
    placeCamera();
  }
  function onUp(ev) {
    if (drag && drag.moved < 6) { const id = pick(ev); if (id && onEmp) onEmp(id); }
    drag = null;
  }
  function onWheel(ev) { ev.preventDefault(); zoom = Math.max(.72, Math.min(1.7, zoom * (ev.deltaY > 0 ? .93 : 1.07))); placeCamera(); }
  function onHover(ev) { if (!renderer) return; renderer.domElement.style.cursor = pick(ev) ? 'pointer' : 'grab'; }

  function bindEvents() {
    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointermove', onHover);
    if (window.ResizeObserver) { ro = new ResizeObserver(() => resize()); ro.observe(host); }
    window.addEventListener('resize', resize);
  }

  /* ---------- public ---------- */
  function mount(hostEl, o) {
    dispose();
    disposed = false; host = hostEl; onEmp = (o && o.onEmployee) || null;
    seats = []; pills = []; yaw = -.26; zoom = 1;
    const emps = ((o && o.employees) || all('employees')).slice(0, 12);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
    if (THREE.ACESFilmicToneMapping !== undefined) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; }
    host.appendChild(renderer.domElement);

    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200);
    ray = new THREE.Raycaster();
    buildScene(emps);
    resize();
    buildUI(host);
    clock = new THREE.Clock();
    bindEvents();
    animate();
  }

  function dispose() {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    if (ro) { try { ro.disconnect(); } catch (e) {} ro = null; }
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('resize', resize);
    if (renderer) {
      try {
        if (host) { renderer.domElement.remove(); const ui = host.querySelector('.iso-ui'); if (ui) ui.remove(); }
        scene.traverse(o => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }
        });
        renderer.dispose();
      } catch (e) {}
      renderer = null;
    }
    scene = null; camera = null; seats = []; pills = []; counterEl = null; pillsEl = null;
  }

  return { mount, dispose, statusOf, refresh };
})();
