/* ===== 3D virtual office (three.js) + 2D plan ===== */
const Office3D = (() => {
  let renderer, scene, camera, raf, container, opts, clock;
  let yaw = 0, pitch = -0.02, keys = {}, avatars = [], disposed = false;
  let pos = { x: 0, z: 11 };
  let tween = null, walkPhase = 0;
  const plaques = [];
  const EYE = 1.65;

  function roomOf(key) { return ROOMS.find(r => r.key === key); }
  function walkRects() {
    const rects = ROOMS.map(r => ({ x1:r.x + .45, z1:r.z + .45, x2:r.x + r.w - .45, z2:r.z + r.d - .45 }));
    rects.push({ x1:-21.6, z1:-2, x2:21.6, z2:2 });
    return rects;
  }
  const RECTS = walkRects();
  function inside(x, z) { return RECTS.some(r => x > r.x1 && x < r.x2 && z > r.z1 && z < r.z2); }

  /* ---------- procedural textures ---------- */
  function carpetTexture(hex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = hex; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2600; i++) {
      const a = Math.random() * 0.06;
      x.fillStyle = Math.random() > .5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      x.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }
  function woodTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#C9B79C'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) {
      x.strokeStyle = `rgba(120,96,66,${0.05 + Math.random() * 0.09})`;
      x.lineWidth = 1 + Math.random() * 1.6;
      x.beginPath();
      const y0 = Math.random() * 256;
      x.moveTo(0, y0);
      x.bezierCurveTo(80, y0 + 6, 170, y0 - 6, 256, y0 + 2);
      x.stroke();
    }
    for (let i = 0; i <= 256; i += 32) {
      x.strokeStyle = 'rgba(90,70,48,.16)'; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 3);
    return t;
  }
  function planTexture() {
    const c = document.createElement('canvas'); c.width = 900; c.height = 560;
    const x = c.getContext('2d');
    x.fillStyle = '#FBFAF7'; x.fillRect(0, 0, 900, 560);
    x.strokeStyle = '#1F4E79'; x.lineWidth = 4; x.strokeRect(40, 40, 820, 480);
    x.lineWidth = 1.4; x.strokeStyle = 'rgba(31,78,121,.5)';
    for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(40 + i * 91, 40); x.lineTo(40 + i * 91, 520); x.stroke(); }
    for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(40, 40 + i * 96); x.lineTo(860, 40 + i * 96); x.stroke(); }
    x.fillStyle = 'rgba(198,161,91,.3)'; x.fillRect(40, 232, 820, 96);
    x.fillStyle = '#1B2733'; x.font = '600 28px sans-serif';
    x.fillText('A-101  GROUND FLOOR', 60, 82);
    x.font = '500 19px sans-serif'; x.fillStyle = '#5A6672';
    x.fillText('SCALE 1:100   ·   REV C   ·   ISSUED FOR CONSTRUCTION', 60, 116);
    return new THREE.CanvasTexture(c);
  }
  function chartTexture() {
    const c = document.createElement('canvas'); c.width = 900; c.height = 520;
    const x = c.getContext('2d');
    x.fillStyle = '#0E1A24'; x.fillRect(0, 0, 900, 520);
    x.fillStyle = '#C6A15B'; x.font = '600 30px sans-serif'; x.fillText('PROJECT CONTROL', 44, 62);
    x.fillStyle = '#5C7285'; x.font = '500 18px sans-serif'; x.fillText('DELIVERY TRACKER', 44, 92);
    const vals = [0.62, 0.38, 0.85, 0.54, 0.72, 0.45];
    vals.forEach((v, i) => {
      const bw = 76, gap = 46, bx = 60 + i * (bw + gap), bh = v * 320;
      x.fillStyle = v > .7 ? '#2E9E68' : v > .5 ? '#C6A15B' : '#B84A4A';
      x.fillRect(bx, 450 - bh, bw, bh);
      x.fillStyle = '#8FA2B1'; x.font = '500 18px sans-serif';
      x.fillText(['P1','P2','P3','P4','P5','P6'][i], bx + 22, 480);
    });
    return new THREE.CanvasTexture(c);
  }

  /* ---------- geometry helpers ---------- */
  function box(w, h, d, color, opts2) {
    const o = opts2 || {};
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({
      color, roughness: o.roughness === undefined ? .82 : o.roughness,
      metalness: o.metalness || 0, transparent: !!o.opacity, opacity: o.opacity === undefined ? 1 : o.opacity
    }));
    m.castShadow = o.cast !== false; m.receiveShadow = true;
    return m;
  }

  function wallSeg(group, x1, z1, x2, z2, mat, th) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const h = OFFICE.wallH;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, th || .22), mat);
    m.position.set((x1 + x2) / 2, h / 2, (z1 + z2) / 2);
    m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    m.castShadow = true; m.receiveShadow = true;
    group.add(m);
    return m;
  }

  function glassWall(group, x1, z1, x2, z2) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const h = OFFICE.wallH;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(len, h - .28), new THREE.MeshStandardMaterial({
      color: 0xD6E6F0, transparent: true, opacity: .17, roughness: .08, metalness: .1, side: THREE.DoubleSide
    }));
    glass.position.set((x1 + x2) / 2, (h - .28) / 2 + .14, (z1 + z2) / 2);
    glass.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    group.add(glass);
    // frame: top rail + mullions
    const rail = box(len, .1, .1, 0x39434B, { roughness: .5, metalness: .5 });
    rail.position.set((x1 + x2) / 2, h - .06, (z1 + z2) / 2);
    rail.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    group.add(rail);
    const n = Math.max(2, Math.round(len / 2.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const px = x1 + (x2 - x1) * t, pz = z1 + (z2 - z1) * t;
      const post = box(.07, h, .07, 0x39434B, { roughness: .5, metalness: .5 });
      post.position.set(px, h / 2, pz);
      group.add(post);
    }
    return glass;
  }

  function buildRoom(group, room, matWall, matFloor, opts3) {
    const { x, z, w, d } = room;
    const o = opts3 || {};
    const gap = 1.9, doorH = 2.15, th = .22;

    const patch = new THREE.Mesh(new THREE.PlaneGeometry(w - .34, d - .34), matFloor);
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(x + w / 2, 0.014, z + d / 2);
    patch.receiveShadow = true;
    group.add(patch);

    const wallRun = (ax, az, bx, bz, doorAt) => {
      if (!doorAt) { wallSeg(group, ax, az, bx, bz, matWall, th); return; }
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      const horiz = Math.abs(bx - ax) > Math.abs(bz - az);
      const half = gap / 2;
      if (horiz) {
        wallSeg(group, ax, az, mx - half, mz, matWall, th);
        wallSeg(group, mx + half, mz, bx, bz, matWall, th);
      } else {
        wallSeg(group, ax, az, mx, mz - half, matWall, th);
        wallSeg(group, mx, mz + half, bx, bz, matWall, th);
      }
      // lintel above the opening + jambs
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(horiz ? gap : th, OFFICE.wallH - doorH, horiz ? th : gap), matWall);
      lintel.position.set(mx, doorH + (OFFICE.wallH - doorH) / 2, mz);
      lintel.castShadow = true; lintel.receiveShadow = true;
      group.add(lintel);
      const j1 = box(.08, doorH, .08, 0x3B454D, { roughness: .5, metalness: .4 });
      j1.position.set(horiz ? mx - half : mx, doorH / 2, horiz ? mz : mz - half);
      group.add(j1);
      const j2 = box(.08, doorH, .08, 0x3B454D, { roughness: .5, metalness: .4 });
      j2.position.set(horiz ? mx + half : mx, doorH / 2, horiz ? mz : mz + half);
      group.add(j2);
    };

    // corridor-facing wall is glazed; other three are solid
    const doorIsNorth = room.door === 'n';
    if (doorIsNorth) {
      glassWall(group, x, z, x + w, z);
      wallSeg(group, x, z + d, x + w, z + d, matWall, th);
    } else {
      glassWall(group, x, z + d, x + w, z + d);
      wallSeg(group, x, z, x + w, z, matWall, th);
    }
    wallRun(x, z, x, z + d, false);
    wallRun(x + w, z, x + w, z + d, false);

    // door frame inside the glazed wall (visual opening)
    const doorZ = doorIsNorth ? z : z + d;
    const lintel2 = new THREE.Mesh(new THREE.BoxGeometry(gap, .12, .1), new THREE.MeshStandardMaterial({ color: 0x39434B, roughness: .5, metalness: .5 }));
    lintel2.position.set(x + w / 2, doorH, doorZ);
    group.add(lintel2);
    const post1 = box(.07, doorH, .07, 0x39434B, { roughness: .5, metalness: .5 });
    post1.position.set(x + w / 2 - gap / 2, doorH / 2, doorZ); group.add(post1);
    const post2 = box(.07, doorH, .07, 0x39434B, { roughness: .5, metalness: .5 });
    post2.position.set(x + w / 2 + gap / 2, doorH / 2, doorZ); group.add(post2);
  }

  /* ---------- furniture ---------- */
  const MAT = {};
  function mats() {
    MAT.deskTop = new THREE.MeshStandardMaterial({ color: 0xF2F0EC, roughness: .55 });
    MAT.metal = new THREE.MeshStandardMaterial({ color: 0x3C464E, roughness: .45, metalness: .55 });
    MAT.screen = new THREE.MeshStandardMaterial({ color: 0x101820, roughness: .25, metalness: .2, emissive: 0x1B3550, emissiveIntensity: .9 });
    MAT.chair = new THREE.MeshStandardMaterial({ color: 0x25313A, roughness: .8 });
    MAT.leaf = new THREE.MeshStandardMaterial({ color: 0x2F7A4E, roughness: .85 });
    MAT.pot = new THREE.MeshStandardMaterial({ color: 0xB9B2A6, roughness: .9 });
  }

  function makeDesk() {
    const g = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, .06, .85), MAT.deskTop);
    top.position.y = .74; top.castShadow = true; top.receiveShadow = true; g.add(top);
    [-0.85, 0.85].forEach(dx => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.06, .72, .72), MAT.metal);
      leg.position.set(dx, .36, 0); leg.castShadow = true; g.add(leg);
    });
    const modesty = new THREE.Mesh(new THREE.BoxGeometry(1.7, .32, .04), new THREE.MeshStandardMaterial({ color: 0xE7E4DE, roughness: .7 }));
    modesty.position.set(0, .52, -.3); g.add(modesty);
    // monitor
    const screen = new THREE.Mesh(new THREE.BoxGeometry(.62, .38, .03), MAT.screen);
    screen.position.set(0, 1.02, -.22); screen.castShadow = true; g.add(screen);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(.06, .26, .06), MAT.metal);
    stand.position.set(0, .87, -.24); g.add(stand);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.3, .02, .16), MAT.metal);
    foot.position.set(0, .77, -.24); g.add(foot);
    // keyboard + papers
    const kb = new THREE.Mesh(new THREE.BoxGeometry(.42, .02, .14), new THREE.MeshStandardMaterial({ color: 0x2B333A, roughness: .8 }));
    kb.position.set(0, .79, .1); g.add(kb);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(.24, .004, .3), new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .9 }));
    paper.position.set(.6, .775, .05); paper.rotation.y = .2; g.add(paper);
    return g;
  }
  function makeChair() {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(.52, .07, .5), MAT.chair);
    seat.position.y = .45; seat.castShadow = true; g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(.5, .58, .07), MAT.chair);
    back.position.set(0, .78, -.22); back.castShadow = true; g.add(back);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .4, 10), MAT.metal);
    pole.position.y = .23; g.add(pole);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .035, 16), MAT.metal);
    base.position.y = .035; g.add(base);
    return g;
  }
  function makePlant() {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(.22, .17, .34, 14), MAT.pot);
    pot.position.y = .17; pot.castShadow = true; g.add(pot);
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(.2 + Math.random() * .12, 10, 8), MAT.leaf);
      leaf.position.set((Math.random() - .5) * .34, .5 + Math.random() * .3, (Math.random() - .5) * .34);
      leaf.scale.y = 1.25; leaf.castShadow = true; g.add(leaf);
    }
    return g;
  }
  function makeBoard() {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, .06), new THREE.MeshStandardMaterial({ color: 0xF7F6F3, roughness: .7 }));
    frame.position.y = 1.7; frame.castShadow = true; g.add(frame);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(2.2, .04, .08), MAT.metal);
    tray.position.set(0, 1.0, .04); g.add(tray);
    return g;
  }
  function drawingPanel(texture, w, h) {
    const grp = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + .1, h + .1, .07), new THREE.MeshStandardMaterial({ color: 0x1B2733, roughness: .5 }));
    frame.castShadow = true; grp.add(frame);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture }));
    scr.position.z = .045; grp.add(scr);
    return grp;
  }

  function makeAvatar(emp) {
    const g = new THREE.Group();
    const skin = new THREE.MeshStandardMaterial({ color: (emp.avatar && emp.avatar.skin) || '#C99B6E', roughness: .8 });
    const suit = new THREE.MeshStandardMaterial({ color: (emp.avatar && emp.avatar.suit) || colorFor(emp.name), roughness: .78 });
    const hair = new THREE.MeshStandardMaterial({ color: (emp.avatar && emp.avatar.hair) || '#1B1B1B', roughness: .9 });
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(.19, .16, .72, 12), new THREE.MeshStandardMaterial({ color: '#2B3440', roughness: .85 }));
    legs.position.y = .36; legs.castShadow = true; g.add(legs);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.24, .42, 6, 14) : new THREE.CylinderGeometry(.24, .24, .66, 14), suit);
    torso.position.y = 1.02; torso.castShadow = true; g.add(torso);
    [-0.27, 0.27].forEach(dx => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(.062, .34, 4, 8) : new THREE.CylinderGeometry(.062, .062, .42, 8), suit);
      arm.position.set(dx, 1.02, 0);
      arm.rotation.z = dx > 0 ? -0.12 : 0.12;
      arm.castShadow = true;
      g.add(arm);
    });
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(.06, .07, .09, 10), skin);
    neck.position.y = 1.34; g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.16, 18, 16), skin);
    head.position.y = 1.5; head.castShadow = true; g.add(head);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.168, 18, 12, 0, Math.PI * 2, 0, Math.PI * .55), hair);
    cap.position.y = 1.515; g.add(cap);
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(.13, .022, .02), new THREE.MeshStandardMaterial({ color: 0x1B1B1B }));
    eyes.position.set(0, 1.52, .152); g.add(eyes);
    g.userData.empId = emp.id;
    g.userData.phase = Math.random() * Math.PI * 2;
    g.userData.baseRot = 0;
    return g;
  }

  /* ---------- build ---------- */
  function build() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0A1218);
    scene.fog = new THREE.Fog(0x0A1218, 42, 78);
    mats();

    const _a = container.clientWidth / Math.max(1, container.clientHeight);
    camera = new THREE.PerspectiveCamera(_a < 1 ? 78 : 64, _a, 0.1, 220);

    const hemi = new THREE.HemisphereLight(0xEAF2FA, 0x2A343D, 0.55);
    scene.add(hemi);
    const amb = new THREE.AmbientLight(0xffffff, 0.22);
    scene.add(amb);
    const sun = new THREE.DirectionalLight(0xFFF4E2, 0.85);
    sun.position.set(16, 30, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -30; sc.right = 30; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 90;
    sun.shadow.bias = -0.0009;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xDCE9F5, 0.22);
    fill.position.set(-18, 16, -14);
    scene.add(fill);

    // floors
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(OFFICE.w + 6, OFFICE.d + 6), new THREE.MeshStandardMaterial({ color: 0x1B242C, roughness: .95 }));
    outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; outer.receiveShadow = true;
    scene.add(outer);

    const corridorMat = new THREE.MeshStandardMaterial({ map: carpetTexture('#2C3A45'), roughness: .95 });
    const corridor = new THREE.Mesh(new THREE.PlaneGeometry(OFFICE.w - 1, 4), corridorMat);
    corridor.rotation.x = -Math.PI / 2; corridor.position.y = 0.008; corridor.receiveShadow = true;
    scene.add(corridor);

    // corridor guide strips
    const stripMat = new THREE.MeshStandardMaterial({ color: 0xC6A15B, roughness: .6, emissive: 0x6B5220, emissiveIntensity: .25 });
    [-1.55, 1.55].forEach(dz => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(OFFICE.w - 3, .012, .05), stripMat);
      s.position.set(0, .01, dz); scene.add(s);
    });

    // ceiling
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(OFFICE.w, OFFICE.d),
      new THREE.MeshStandardMaterial({ color: 0xE9E6DF, roughness: 1, metalness: 0 }));
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = OFFICE.wallH;
    scene.add(ceiling);

    const lampMat = new THREE.MeshStandardMaterial({ color: 0xFFFDF6, emissive: 0xFFF6E4, emissiveIntensity: 1.1, roughness: .4 });
    ROOMS.forEach(r => {
      const cols = Math.max(1, Math.round(r.w / 4.5));
      for (let i = 0; i < cols; i++) {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.7, .05, .42), lampMat);
        lamp.position.set(r.x + (r.w / (cols + 1)) * (i + 1), OFFICE.wallH - .08, r.z + r.d / 2);
        scene.add(lamp);
      }
      const pl = new THREE.PointLight(0xFFF3DE, 0.42, Math.max(r.w, r.d) * 1.5, 2);
      pl.position.set(r.x + r.w / 2, OFFICE.wallH - .35, r.z + r.d / 2);
      scene.add(pl);
    });

    const matWall = new THREE.MeshStandardMaterial({ color: 0xF3F1EC, roughness: .95 });
    const wallGroup = new THREE.Group();
    scene.add(wallGroup);

    // shell walls
    const shell = new THREE.MeshStandardMaterial({ color: 0xE8E5DE, roughness: .95 });
    wallSeg(wallGroup, -OFFICE.w / 2, -OFFICE.d / 2, OFFICE.w / 2, -OFFICE.d / 2, shell, .3);
    wallSeg(wallGroup, -OFFICE.w / 2, OFFICE.d / 2, OFFICE.w / 2, OFFICE.d / 2, shell, .3);
    wallSeg(wallGroup, -OFFICE.w / 2, -OFFICE.d / 2, -OFFICE.w / 2, OFFICE.d / 2, shell, .3);
    wallSeg(wallGroup, OFFICE.w / 2, -OFFICE.d / 2, OFFICE.w / 2, OFFICE.d / 2, shell, .3);

    const depts = all('departments');
    const overlay = container.querySelector('.office-plaques');

    ROOMS.forEach(room => {
      const dep = depts.find(d => d.room === room.key);
      const base = dep && dep.color ? dep.color : '#8A9299';
      const matFloor = new THREE.MeshStandardMaterial({ map: carpetTexture(base), roughness: .96 });
      buildRoom(wallGroup, room, matWall, matFloor);

      // floating plaque
      if (overlay) {
        const el = h('div', { class:'plaque', title: dep ? nameOf(dep) : '', onclick: () => { Office3D.goToRoom(room.key); if (opts.onRoom) opts.onRoom(room.key); } },
          h('span', { class:'dot', style:{ background: base } }),
          h('span', {}, lang() === 'en' ? room.en : room.ar));
        overlay.appendChild(el);
        plaques.push({ el, room });
      }

      // whiteboard on the back wall for a few rooms
      if (['arch','tech','bim','control','interior'].includes(room.key)) {
        const b = makeBoard();
        const backZ = room.door === 'n' ? room.z + room.d - .16 : room.z + .16;
        b.position.set(room.x + room.w / 2, 0, backZ);
        b.rotation.y = room.door === 'n' ? Math.PI : 0;
        scene.add(b);
      }

      const emps = all('employees').filter(e => e.deptId === (dep ? dep.id : ''));
      const cols = Math.max(1, Math.min(3, Math.floor((room.w - 1.6) / 2.5)));
      const startX = room.x + 1.6;
      const startZ = room.z + 2.4;
      emps.slice(0, 9).forEach((e, i) => {
        const cx = startX + (i % cols) * 2.4;
        const cz = startZ + Math.floor(i / cols) * 2.7;
        if (cx > room.x + room.w - 1.3 || cz > room.z + room.d - 1.3) return;
        const desk = makeDesk();
        desk.position.set(cx, 0, cz);
        desk.rotation.y = room.door === 'n' ? 0 : Math.PI;
        scene.add(desk);
        const chair = makeChair();
        chair.position.set(cx, 0, cz + (room.door === 'n' ? .82 : -.82));
        chair.rotation.y = room.door === 'n' ? 0 : Math.PI;
        scene.add(chair);
        const av = makeAvatar(e);
        av.position.set(cx, 0, cz + (room.door === 'n' ? .82 : -.82));
        av.rotation.y = room.door === 'n' ? Math.PI : 0;
        av.userData.baseRot = av.rotation.y;
        av.userData.home = { x: cx, z: cz + (room.door === 'n' ? .82 : -.82) };
        scene.add(av);
        avatars.push(av);
      });

      // plant in a corner
      const plant = makePlant();
      plant.position.set(room.door === 'n' ? room.x + room.w - 1 : room.x + 1, 0, room.door === 'n' ? room.z + .9 : room.z + room.d - .9);
      scene.add(plant);
    });

    // reception counter
    const rec = roomOf('reception');
    if (rec) {
      const counter = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.05, .75), new THREE.MeshStandardMaterial({ color: 0x243039, roughness: .55 }));
      counter.position.set(rec.x + rec.w / 2, .52, rec.z + 3.4); counter.castShadow = true; counter.receiveShadow = true;
      scene.add(counter);
      const topSlab = new THREE.Mesh(new THREE.BoxGeometry(3.6, .06, .9), new THREE.MeshStandardMaterial({ color: 0xC6A15B, roughness: .35, metalness: .3 }));
      topSlab.position.set(rec.x + rec.w / 2, 1.07, rec.z + 3.4); scene.add(topSlab);
      // brand wall behind the desk
      const brand = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.5), new THREE.MeshStandardMaterial({ color: 0x14212C, roughness: .8 }));
      brand.position.set(rec.x + rec.w / 2, 1.9, rec.z + .18); scene.add(brand);
    }

    // presentation + control screens
    const pres = roomOf('presentation');
    if (pres) {
      const p1 = drawingPanel(planTexture(), 3.8, 2.3);
      p1.position.set(pres.x + pres.w / 2, 1.75, pres.z + .95);
      scene.add(p1);
      const p2 = drawingPanel(planTexture(), 2.6, 1.6);
      p2.position.set(pres.x + 1.7, 1.6, pres.z + 5.6); p2.rotation.y = Math.PI / 2; scene.add(p2);
    }
    const ctl = roomOf('control');
    if (ctl) {
      const p = drawingPanel(chartTexture(), 3.4, 2.0);
      p.position.set(ctl.x + ctl.w / 2, 1.8, ctl.z + .95); scene.add(p);
    }

    // meeting table + chairs
    const mt = roomOf('meeting');
    if (mt) {
      const cx = mt.x + mt.w / 2, cz = mt.z + mt.d / 2;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, .07, 36), new THREE.MeshStandardMaterial({ color: 0xB9A88F, roughness: .55 }));
      top.position.set(cx, .74, cz); top.castShadow = true; top.receiveShadow = true; scene.add(top);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(.15, .22, .74, 16), MAT.metal);
      leg.position.set(cx, .37, cz); leg.castShadow = true; scene.add(leg);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const ch = makeChair();
        ch.position.set(cx + Math.cos(a) * 1.85, 0, cz + Math.sin(a) * 1.85);
        ch.rotation.y = -a + Math.PI / 2;
        scene.add(ch);
      }
    }

    // entrance marker
    const ent = new THREE.Mesh(new THREE.BoxGeometry(4.4, .04, .5), stripMat);
    ent.position.set(rec ? rec.x + rec.w / 2 : 0, .02, 14.4); scene.add(ent);

    pos = { x: -19.4, z: 0 };
    yaw = Math.PI / 2;
    pitch = -0.09;
  }

  function updateCamera() {
    camera.position.set(pos.x, EYE, pos.z);
    const dirX = Math.sin(yaw) * Math.cos(pitch);
    const dirY = Math.sin(pitch);
    const dirZ = Math.cos(yaw) * Math.cos(pitch);
    camera.lookAt(pos.x + dirX, EYE + dirY, pos.z + dirZ);
  }

  function move(dt) {
    if (tween) return;
    const speed = 3.4 * dt;
    let fx = 0, fz = 0;
    if (keys.w || keys.arrowup) { fx += Math.sin(yaw); fz += Math.cos(yaw); }
    if (keys.s || keys.arrowdown) { fx -= Math.sin(yaw); fz -= Math.cos(yaw); }
    if (keys.a || keys.arrowleft) { fx += Math.sin(yaw - Math.PI / 2); fz += Math.cos(yaw - Math.PI / 2); }
    if (keys.d || keys.arrowright) { fx += Math.sin(yaw + Math.PI / 2); fz += Math.cos(yaw + Math.PI / 2); }
    if (keys.q) yaw += dt * 1.6;
    if (keys.e) yaw -= dt * 1.6;
    const len = Math.hypot(fx, fz);
    if (!len) return;
    walkPhase += dt * 7;
    const nx = pos.x + (fx / len) * speed;
    const nz = pos.z + (fz / len) * speed;
    if (inside(nx, nz)) { pos.x = nx; pos.z = nz; }
    else if (inside(nx, pos.z)) pos.x = nx;
    else if (inside(pos.x, nz)) pos.z = nz;
  }

  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function updateTween() {
    if (!tween) return;
    const k = Math.min(1, (performance.now() - tween.t0) / tween.dur);
    const e = easeInOut(k);
    pos.x = tween.from.x + (tween.to.x - tween.from.x) * e;
    pos.z = tween.from.z + (tween.to.z - tween.from.z) * e;
    yaw = tween.from.yaw + (tween.to.yaw - tween.from.yaw) * e;
    pitch = tween.from.pitch + (tween.to.pitch - tween.from.pitch) * e;
    if (k >= 1) tween = null;
  }

  let _v = null;
  function updatePlaques() {
    if (!plaques.length || !container) return;
    const w = container.clientWidth, hgt = container.clientHeight;
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const placed = [];
    const ordered = plaques.map(p => {
      const c = new THREE.Vector3(p.room.x + p.room.w / 2, 2.35, p.room.z + p.room.d / 2);
      return { p, d: c.distanceTo(camera.position) };
    }).sort((a, b) => a.d - b.d);
    ordered.forEach(({ p }) => {
      const room = p.room;
      _v.set(room.x + room.w / 2, 2.35, room.z + room.d / 2);
      const dist = _v.distanceTo(camera.position);
      _v.project(camera);
      const onScreen = _v.z < 1 && Math.abs(_v.x) < 1.25 && Math.abs(_v.y) < 1.25;
      const facing = camDir.z * (room.z + room.d / 2 - camera.position.z) + camDir.x * (room.x + room.w / 2 - camera.position.x) > 0;
      if (!onScreen || !facing || dist > 26 || dist < 2.4) { p.el.style.opacity = '0'; p.el.style.pointerEvents = 'none'; return; }
      const px = Math.max(64, Math.min(w - 64, (_v.x * .5 + .5) * w));
      const py = Math.max(34, Math.min(hgt - 66, (-_v.y * .5 + .5) * hgt));
      if (placed.some(q => Math.abs(q[0] - px) < 92 && Math.abs(q[1] - py) < 26)) {
        p.el.style.opacity = '0'; p.el.style.pointerEvents = 'none'; return;
      }
      placed.push([px, py]);
      p.el.style.opacity = String(Math.max(.3, Math.min(1, 1.3 - dist / 30)));
      p.el.style.pointerEvents = 'auto';
      p.el.style.left = px.toFixed(1) + 'px';
      p.el.style.top = py.toFixed(1) + 'px';
    });
  }

  function animate() {
    if (disposed) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    updateTween();
    move(dt);
    updateCamera();
    const t = performance.now() / 1000;
    avatars.forEach(a => {
      a.position.y = Math.sin(t * 1.5 + a.userData.phase) * 0.018;
      a.rotation.y = a.userData.baseRot + Math.sin(t * .55 + a.userData.phase) * .16;
    });
    updatePlaques();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(animate);
  }

  function raycast(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const rc = new THREE.Raycaster();
    rc.setFromCamera(ndc, camera);
    const hits = rc.intersectObjects(avatars, true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && !o.userData.empId) o = o.parent;
    return o ? o.userData.empId : null;
  }

  function bindInput() {
    const el = renderer.domElement;
    let dragging = false, lx = 0, ly = 0, moved = 0;
    el.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
    el.addEventListener('pointerup', () => { dragging = false; el.style.cursor = 'grab'; });
    el.addEventListener('pointerleave', () => { dragging = false; el.style.cursor = 'grab'; });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      yaw -= dx * 0.004;
      pitch = Math.max(-0.75, Math.min(0.55, pitch - dy * 0.003));
      tween = null;
    });
    el.addEventListener('click', (e) => {
      if (moved > 6) return;
      const id = raycast(e.clientX, e.clientY);
      if (id && opts.onEmployee) opts.onEmployee(id);
    });
    el.style.cursor = 'grab';
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);
  }
  function onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) {
      keys[k] = true;
      if (container && document.activeElement === document.body) e.preventDefault();
    }
  }
  function onKeyUp(e) { keys[e.key.toLowerCase()] = false; }
  function onResize() {
    if (!renderer || !container) return;
    const w = container.clientWidth, hgt = container.clientHeight;
    if (!w || !hgt) return;
    camera.aspect = w / hgt;
    camera.fov = camera.aspect < 1 ? 78 : 64;
    camera.updateProjectionMatrix();
    renderer.setSize(w, hgt, false);
  }

  return {
    mount(el, options) {
      if (!window.THREE) throw new Error('THREE_UNAVAILABLE');
      container = el; opts = options || {}; disposed = false;
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      if ('outputEncoding' in renderer && window.THREE.sRGBEncoding) renderer.outputEncoding = window.THREE.sRGBEncoding;
      if ('toneMapping' in renderer && window.THREE.ACESFilmicToneMapping) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
      }
      renderer.shadowMap.enabled = true;
      if (window.THREE.PCFSoftShadowMap) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(el.clientWidth, el.clientHeight, false);
      el.appendChild(renderer.domElement);
      clock = new THREE.Clock();
      _v = new THREE.Vector3();
      build();
      bindInput();
      updateCamera();
      animate();
    },
    goToRoom(key) {
      const r = roomOf(key);
      if (!r) return;
      const to = r.z < 0
        ? { x: r.x + r.w / 2, z: r.z + r.d - 1.9, yaw: Math.PI, pitch: -0.03 }
        : { x: r.x + r.w / 2, z: r.z + 1.9, yaw: 0, pitch: -0.03 };
      // walk out through the corridor so the camera never cuts through walls
      const via = { x: (pos.x + to.x) / 2, z: 0 };
      tween = { t0: performance.now(), dur: 780, from: { x: pos.x, z: pos.z, yaw, pitch }, to };
      const mid = Math.hypot(via.x - pos.x, via.z - pos.z) + Math.hypot(to.x - via.x, to.z - via.z);
      tween.dur = Math.max(520, Math.min(1100, mid * 90));
    },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      plaques.length = 0;
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      scene = null; renderer = null; avatars = []; container = null; tween = null;
    }
  };
})();

/* ---------- 2D plan (full-featured fallback) ---------- */
function office2DSVG(onEmp) {
  const pad = 2;
  const W = OFFICE.w + pad * 2, H = OFFICE.d + pad * 2;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `${-OFFICE.w / 2 - pad} ${-OFFICE.d / 2 - pad} ${W} ${H}`);
  svg.setAttribute('width', '100%');
  const bg = document.createElementNS(ns, 'rect');
  bg.setAttribute('x', -OFFICE.w / 2); bg.setAttribute('y', -OFFICE.d / 2);
  bg.setAttribute('width', OFFICE.w); bg.setAttribute('height', OFFICE.d);
  bg.setAttribute('fill', 'var(--panel-2)'); bg.setAttribute('stroke', 'var(--line)');
  svg.appendChild(bg);
  const cor = document.createElementNS(ns, 'rect');
  cor.setAttribute('x', -OFFICE.w / 2 + 1); cor.setAttribute('y', -2);
  cor.setAttribute('width', OFFICE.w - 2); cor.setAttribute('height', 4);
  cor.setAttribute('fill', 'rgba(198,161,91,.13)');
  svg.appendChild(cor);
  const depts = all('departments');
  ROOMS.forEach(room => {
    const dep = depts.find(d => d.room === room.key);
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'room-hit');
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', room.x + .25); rect.setAttribute('y', room.z + .25);
    rect.setAttribute('width', room.w - .5); rect.setAttribute('height', room.d - .5);
    rect.setAttribute('rx', .4);
    rect.setAttribute('fill', dep ? dep.color : '#889');
    rect.setAttribute('fill-opacity', .13);
    rect.setAttribute('stroke', 'var(--line)');
    g.appendChild(rect);
    const txt = document.createElementNS(ns, 'text');
    txt.setAttribute('x', room.x + room.w / 2); txt.setAttribute('y', room.z + 1.3);
    txt.setAttribute('text-anchor', 'middle'); txt.setAttribute('font-size', 1.05);
    txt.setAttribute('fill', 'var(--txt)'); txt.setAttribute('font-weight', '600');
    txt.textContent = lang() === 'en' ? room.en : room.ar;
    g.appendChild(txt);
    const sub = document.createElementNS(ns, 'text');
    sub.setAttribute('x', room.x + room.w / 2); sub.setAttribute('y', room.z + 2.5);
    sub.setAttribute('text-anchor', 'middle'); sub.setAttribute('font-size', .8);
    sub.setAttribute('fill', 'var(--txt-3)');
    sub.textContent = dep ? nameOf(dep) : '—';
    g.appendChild(sub);
    svg.appendChild(g);

    const emps = all('employees').filter(e => e.deptId === (dep ? dep.id : ''));
    const cols = Math.max(1, Math.min(3, Math.floor((room.w - 1.6) / 2.2)));
    emps.slice(0, 9).forEach((e, i) => {
      const cx = room.x + 1.6 + (i % cols) * 2.2;
      const cz = room.z + 4 + Math.floor(i / cols) * 2.2;
      if (cx > room.x + room.w - 1 || cz > room.z + room.d - .6) return;
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', cx); c.setAttribute('cy', cz); c.setAttribute('r', .62);
      c.setAttribute('fill', colorFor(e.name)); c.style.cursor = 'pointer';
      c.addEventListener('click', () => onEmp && onEmp(e.id));
      const t2 = document.createElementNS(ns, 'text');
      t2.setAttribute('x', cx); t2.setAttribute('y', cz + .28); t2.setAttribute('text-anchor', 'middle');
      t2.setAttribute('font-size', .62); t2.setAttribute('fill', '#fff'); t2.setAttribute('font-weight', '700');
      t2.textContent = initials(e.name);
      t2.style.pointerEvents = 'none';
      svg.appendChild(c); svg.appendChild(t2);
    });
  });
  return svg;
}

/* ---------- office view ---------- */
function viewOffice() {
  const wrap = h('div', { class:'fade-in' });
  const mode = S.officeMode || 'iso';

  wrap.appendChild(h('div', { class:'row', style:{ justifyContent:'space-between', alignItems:'flex-end', marginBottom:'16px', gap:'12px' } },
    h('div', {},
      h('div', { style:{ fontSize:'11px', letterSpacing:'.12em', textTransform:'uppercase', color:'var(--txt-3)', fontWeight:'600' } }, t('المقر', 'Office')),
      h('h1', { style:{ marginTop:'4px' }, text: t('المقر الافتراضي', 'Virtual office') }),
      h('div', { class:'muted', style:{ marginTop:'3px' }, text: t('شوف المكتب لايف: كل مهندس على مكتبه وحالته من المهام المسندة في التطبيق. اضغط على أي شخصية تفتح بطاقتها.', 'Watch the live office: every engineer at their desk, status taken from the tasks assigned in the app. Click any avatar to open its card.') })),
    h('div', { class:'seg' },
      h('button', { class: mode === 'iso' ? 'active' : '', onclick: () => { S.officeMode = 'iso'; render(); } }, ic('office', 15), t('لايف', 'Live')),
      h('button', { class: mode === '3d' ? 'active' : '', onclick: () => { S.officeMode = '3d'; render(); } }, ic('cube', 15), '3D'),
      h('button', { class: mode === '2d' ? 'active' : '', onclick: () => { S.officeMode = '2d'; render(); } }, ic('layers', 15), t('مخطط 2D', '2D plan')))));

  if (mode === 'iso') {
    const shell = h('div', { class:'office-shell iso-shell' });
    wrap.appendChild(shell);
    wrap.appendChild(h('div', { class:'card', style:{ marginTop:'16px' } }, h('div', { class:'bd' },
      h('div', { class:'muted', text: t('الحالة الحقيقية: «شغال دلوقتي» معناها إن فيه مهمة مسندة للمهندس حالتها قيد التنفيذ في التطبيق. الشخصيات بتعكس حالة المهام، مش بتشغّل شغل ذاتي. للتجول الكامل استخدم تبويب 3D.', 'What is real here: "working now" means an assigned task is in progress in the app. The avatars reflect task status; they do not run work by themselves. Use the 3D tab for the full walkthrough.') }))));
    setTimeout(() => {
      try {
        if (typeof IsoOffice === 'undefined') throw new Error('IsoOffice missing');
        IsoOffice.mount(shell, { onEmployee: (id) => openEmployeeCard(id) });
      } catch (e) {
        shell.remove();
        wrap.appendChild(h('div', { class:'card' }, h('div', { class:'bd' },
          h('h2', {}, t('مشغل 3D غير متاح', '3D renderer unavailable')),
          h('p', { class:'muted', text: t('المتصفح ده مش بيدعم WebGL. بنفعّل لك مخطط 2D كامل الوظائف.', 'This browser has no WebGL. Opening the fully functional 2D plan instead.') }),
          h('button', { class:'btn', onclick: () => { S.officeMode = '2d'; render(); } }, t('افتح مخطط 2D', 'Open 2D plan')))));
      }
    }, 30);
    return wrap;
  }

  if (mode === '2d') {
    const card = h('div', { class:'plan2d' });
    card.appendChild(office2DSVG((id) => openEmployeeCard(id)));
    wrap.appendChild(card);
    wrap.appendChild(h('div', { class:'card', style:{ marginTop:'16px' } }, h('div', { class:'bd' },
      h('div', { class:'muted', text: t('النسخة 2D كاملة الوظائف: نفس الأقسام والشخصيات والبطاقات، مناسبة للأجهزة الضعيفة.', 'The 2D version is fully functional: same departments, people and cards, and it works on low-end devices.') }))));
    return wrap;
  }

  const shell = h('div', { class:'office-shell' });
  const hud = h('div', { class:'office-hud' });
  const plaques = h('div', { class:'office-plaques' });
  const side = h('div', { class:'office-side' });
  const tip = h('div', { class:'office-tip' });

  const roomChips = () => {
    hud.innerHTML = '';
    ROOMS.forEach(r => {
      const dep = all('departments').find(d => d.room === r.key);
      hud.appendChild(h('button', { class:'chip', onclick: () => { if (Office3D.goToRoom) Office3D.goToRoom(r.key); showRoom(r.key); } },
        h('span', { class:'dot', style:{ background: dep ? dep.color : '#8A9299' } }),
        (lang() === 'en' ? r.en : r.ar)));
    });
  };
  const showRoom = (key) => {
    const r = ROOMS.find(x => x.key === key);
    const dep = all('departments').find(d => d.room === key);
    const emps = all('employees').filter(e => e.deptId === (dep ? dep.id : ''));
    side.innerHTML = '';
    side.appendChild(h('div', { style:{ fontSize:'10.5px', letterSpacing:'.1em', textTransform:'uppercase', color:'#7E93A3', fontWeight:'600' } }, t('غرفة', 'Room')));
    side.appendChild(h('h3', { style:{ marginTop:'3px' }, text: lang() === 'en' ? r.en : r.ar }));
    side.appendChild(h('div', { class:'muted', text: dep ? nameOf(dep) : t('غير مسند', 'Unassigned') }));
    if (emps.length) {
      const listEl = h('div', { style:{ marginTop:'12px', display:'grid', gap:'2px' } });
      emps.forEach(e => {
        const title = lang() === 'en' ? (e.titleEn || e.titleAr || '') : (e.titleAr || e.titleEn || '');
        const row = h('div', { class:'person', onclick: () => openEmployeeCard(e.id) });
        row.appendChild(avatarEl(e.name, 26));
        const info = h('div', { style:{ minWidth:0 } });
        info.appendChild(h('div', { style:{ fontSize:'12.5px', color:'#EAF1F6', fontWeight:'500' }, text:e.name }));
        info.appendChild(h('div', { style:{ fontSize:'10.5px', color:'#8FA2B1' }, text:title }));
        row.appendChild(info);
        row.appendChild(ic('chevron', 14));
        listEl.appendChild(row);
      });
      side.appendChild(listEl);
    } else {
      side.appendChild(h('div', { class:'muted', style:{ marginTop:'10px' }, text: t('لا يوجد موظفون في هذا القسم.', 'No people in this department.') }));
    }
  };

  shell.appendChild(hud);
  shell.appendChild(plaques);
  shell.appendChild(tip);
  shell.appendChild(side);
  wrap.appendChild(shell);

  roomChips();
  showRoom('arch');
  tip.textContent = t('اسحب بالماوس للاتجاه · W/A/S/D أو الأسهم للمشي · Q/E للدوران · اضغط على الشخصية لبطاقتها', 'Drag to look · W/A/S/D or arrows to walk · Q/E to turn · click an avatar for its card');

  setTimeout(() => {
    try {
      Office3D.dispose();
      Office3D.mount(shell, { onEmployee: (id) => openEmployeeCard(id), onRoom: (k) => showRoom(k) });
    } catch (e) {
      shell.remove();
      wrap.appendChild(h('div', { class:'card' }, h('div', { class:'bd' },
        h('h2', {}, t('مشغل 3D غير متاح', '3D renderer unavailable')),
        h('p', { class:'muted', text: t('المتصفح ده مش بيدعم WebGL أو مكتبة 3D محجوبة. بنفعّل لك مخطط 2D كامل الوظائف.', 'This browser has no WebGL or the 3D library is blocked. Switching to the full 2D plan.') }),
        h('button', { class:'btn', onclick: () => { S.officeMode = '2d'; render(); } }, t('افتح مخطط 2D', 'Open 2D plan')))));
    }
  }, 30);
  return wrap;
}
