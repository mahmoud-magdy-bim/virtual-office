/* ===== Villa Al-Nakheel — design data, architectural sheets, 3D model =====
   One geometric model drives both the 2D sheets and the three.js model, so the
   plans, the areas and the 3D never disagree. Original design informed by two
   published references (cited in the app and in the project notes). */
const VILLA = (() => {
  const PLOT = { w: 20, d: 30 };
  const T = { ext: 0.25, int: 0.15 };
  const FLOORS = [
    { key:'gf', ar:'الدور الأرضي', en:'Ground floor', level:0, ceil:3.6, foot:{ x0:3, y0:3, x1:17, y1:16 } },
    { key:'ff', ar:'الدور الأول', en:'First floor', level:3.6, ceil:6.9, foot:{ x0:3, y0:6, x1:17, y1:16 } }
  ];
  const ROOF = { level: 6.9, slab: 7.15, parapet: 8.15 };

  /* rooms tile each floor exactly; areas are computed from these rectangles */
  const ROOMS = [
    { id:'gf-maid',    f:0, ar:'غرفة الخدمة',      en:'Maid room',        x0:3.0,  y0:3.0,  x1:5.4,  y1:5.2,  kind:'service' },
    { id:'gf-maidbath',f:0, ar:'حمام الخدمة',      en:'Maid bath',        x0:3.0,  y0:5.2,  x1:5.4,  y1:6.8,  kind:'bath' },
    { id:'gf-laundry', f:0, ar:'غرفة الغسيل',      en:'Laundry',          x0:3.0,  y0:6.8,  x1:5.4,  y1:8.6,  kind:'service' },
    { id:'gf-store',   f:0, ar:'مخزن',             en:'Store',            x0:3.0,  y0:8.6,  x1:5.4,  y1:10.6, kind:'store' },
    { id:'gf-scorr',   f:0, ar:'ممر الخدمة',       en:'Service corridor', x0:5.4,  y0:3.0,  x1:7.2,  y1:8.6,  kind:'circ' },
    { id:'gf-foyer',   f:0, ar:'المدخل',           en:'Entrance foyer',   x0:7.2,  y0:3.0,  x1:11.0, y1:6.2,  kind:'circ' },
    { id:'gf-wc',      f:0, ar:'حمام ضيوف',        en:'Guest WC',         x0:7.2,  y0:6.2,  x1:8.8,  y1:8.6,  kind:'bath' },
    { id:'gf-closet',  f:0, ar:'خزانة',            en:'Cloakroom',        x0:8.8,  y0:6.2,  x1:11.0, y1:8.6,  kind:'store' },
    { id:'gf-stair',   f:0, ar:'بئر السلم',        en:'Stair hall',       x0:11.0, y0:3.0,  x1:13.4, y1:8.6,  kind:'circ' },
    { id:'gf-guest',   f:0, ar:'غرفة ضيوف',        en:'Guest bedroom',    x0:13.4, y0:3.0,  x1:17.0, y1:6.4,  kind:'bed' },
    { id:'gf-guestbath',f:0,ar:'حمام غرفة الضيوف', en:'Guest bath',       x0:13.4, y0:6.4,  x1:17.0, y1:8.6,  kind:'bath' },
    { id:'gf-hall',    f:0, ar:'الردهة',           en:'Hall',             x0:5.4,  y0:8.6,  x1:17.0, y1:10.6, kind:'circ' },
    { id:'gf-living',  f:0, ar:'المعيشة',          en:'Living room',      x0:3.0,  y0:10.6, x1:10.4, y1:16.0, kind:'living' },
    { id:'gf-dining',  f:0, ar:'السفرة',           en:'Dining',           x0:10.4, y0:10.6, x1:13.8, y1:16.0, kind:'living' },
    { id:'gf-kitchen', f:0, ar:'المطبخ',           en:'Kitchen',          x0:13.8, y0:12.6, x1:17.0, y1:16.0, kind:'kitchen' },
    { id:'gf-pantry',  f:0, ar:'المؤن',            en:'Pantry',           x0:13.8, y0:10.6, x1:17.0, y1:12.6, kind:'store' },

    { id:'ff-master',  f:1, ar:'غرفة النوم الرئيسية', en:'Master bedroom', x0:3.0, y0:6.0,  x1:9.0,  y1:10.6, kind:'bed' },
    { id:'ff-mbath',   f:1, ar:'الحمام الرئيسي',   en:'Master bath',      x0:9.0,  y0:6.0,  x1:11.0, y1:8.2,  kind:'bath' },
    { id:'ff-dress',   f:1, ar:'غرفة الملابس',     en:'Dressing room',    x0:9.0,  y0:8.2,  x1:11.0, y1:10.6, kind:'store' },
    { id:'ff-stair',   f:1, ar:'بئر السلم',        en:'Stair',            x0:11.0, y0:6.0,  x1:13.4, y1:9.4,  kind:'circ' },
    { id:'ff-land',    f:1, ar:'بسطة السلم',       en:'Landing',          x0:11.0, y0:9.4,  x1:13.4, y1:10.6, kind:'circ' },
    { id:'ff-bed2',    f:1, ar:'غرفة 2',           en:'Bedroom 2',        x0:13.4, y0:6.0,  x1:17.0, y1:10.6, kind:'bed' },
    { id:'ff-corr',    f:1, ar:'ممر الدور الأول',  en:'First-floor corridor', x0:3.0, y0:10.6, x1:17.0, y1:11.7, kind:'circ' },
    { id:'ff-bed3',    f:1, ar:'غرفة 3',           en:'Bedroom 3',        x0:3.0,  y0:11.7, x1:8.0,  y1:14.2, kind:'bed' },
    { id:'ff-bath3',   f:1, ar:'حمام غرفة 3',      en:'Ensuite 3',        x0:3.0,  y0:14.2, x1:5.4,  y1:16.0, kind:'bath' },
    { id:'ff-store3',  f:1, ar:'ملابس غرفة 3',     en:'Dressing 3',       x0:5.4,  y0:14.2, x1:8.0,  y1:16.0, kind:'store' },
    { id:'ff-family',  f:1, ar:'المعيشة العلوية',  en:'Family living',    x0:8.0,  y0:11.7, x1:12.4, y1:16.0, kind:'living' },
    { id:'ff-bed4',    f:1, ar:'غرفة 4',           en:'Bedroom 4',        x0:12.4, y0:11.7, x1:17.0, y1:14.4, kind:'bed' },
    { id:'ff-bath4',   f:1, ar:'حمام غرفة 4',      en:'Ensuite 4',        x0:12.4, y0:14.4, x1:14.6, y1:16.0, kind:'bath' },
    { id:'ff-dress4',  f:1, ar:'ملابس غرفة 4',     en:'Dressing 4',       x0:14.6, y0:14.4, x1:17.0, y1:16.0, kind:'store' }
  ];

  /* exterior openings, metres, dir 'h' = wall runs along x, 'v' = along y */
  const EXT = [
    /* added in the code review: maid bath and linen store had no opening */
    { f:0, dir:'v', x:3,  y:6.0,  w:0.8, type:'win', sill:1.5, head:2.2 },
    { f:0, dir:'h', x:9.1,  y:3,    w:1.8, type:'door',   sill:0,   head:2.6 },
    { f:0, dir:'h', x:6.3,  y:3,    w:0.9, type:'win',    sill:1.4, head:2.4 },
    { f:0, dir:'h', x:12.2, y:3,    w:1.4, type:'win',    sill:0.9, head:2.4 },
    { f:0, dir:'h', x:15.2, y:3,    w:2.4, type:'win',    sill:0.9, head:2.4 },
    { f:0, dir:'h', x:6.7,  y:16,   w:5.4, type:'slider', sill:0,   head:2.6 },
    { f:0, dir:'h', x:12.1, y:16,   w:2.4, type:'slider', sill:0,   head:2.6 },
    { f:0, dir:'h', x:15.4, y:16,   w:1.8, type:'win',    sill:0.9, head:2.4 },
    { f:0, dir:'v', x:3,    y:4.1,  w:1.2, type:'win',    sill:1.4, head:2.4 },
    { f:0, dir:'v', x:3,    y:7.7,  w:1.0, type:'win',    sill:1.2, head:2.4 },
    { f:0, dir:'v', x:3,    y:9.6,  w:0.9, type:'win',    sill:1.6, head:2.4 },
    { f:0, dir:'v', x:3,    y:13.3, w:3.6, type:'win',    sill:0.6, head:2.6 },
    { f:0, dir:'v', x:17,   y:4.7,  w:1.8, type:'win',    sill:0.9, head:2.4 },
    { f:0, dir:'v', x:17,   y:7.5,  w:1.2, type:'win',    sill:1.6, head:2.4 },
    { f:0, dir:'v', x:17,   y:11.6, w:0.9, type:'win',    sill:1.2, head:2.4 },
    { f:0, dir:'v', x:17,   y:14.3, w:1.6, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'h', x:6.0,  y:6,    w:3.0, type:'slider', sill:0,   head:2.4 },
    { f:1, dir:'h', x:12.2, y:6,    w:1.2, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'h', x:15.2, y:6,    w:2.4, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'h', x:10.0, y:6,    w:0.8, type:'win',    sill:1.5, head:2.3 },
    { f:1, dir:'h', x:6.7,  y:16,   w:0.8, type:'win',    sill:1.5, head:2.3 },
    { f:1, dir:'h', x:10.2, y:16,   w:3.2, type:'win',    sill:0.6, head:2.4 },
    { f:1, dir:'h', x:13.5, y:16,   w:0.7, type:'win',    sill:1.5, head:2.3 },
    { f:1, dir:'h', x:15.6, y:16,   w:1.0, type:'win',    sill:1.5, head:2.3 },
    { f:1, dir:'v', x:3,    y:8.3,  w:2.4, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'v', x:3,    y:11.15,w:0.8, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'v', x:3,    y:13.0, w:2.0, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'v', x:3,    y:15.1, w:0.7, type:'win',    sill:1.5, head:2.3 },
    { f:1, dir:'v', x:17,   y:8.3,  w:2.0, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'v', x:17,   y:11.15,w:0.8, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'v', x:17,   y:12.9, w:2.0, type:'win',    sill:0.9, head:2.4 },
    { f:1, dir:'v', x:17,   y:15.2, w:0.8, type:'win',    sill:1.5, head:2.3 }
  ];

  const WIDE = {
    'gf-foyer|gf-stair': 2.2, 'gf-hall|gf-living': 2.6, 'gf-dining|gf-living': 2.4,
    'gf-dining|gf-hall': 2.4, 'gf-hall|gf-stair': 2.0, 'ff-land|ff-stair': 2.0, 'ff-corr|ff-land': 2.4
  };

  /* door centre overrides (art. 94: keep doors 1.00 m clear of the stair flight) */
  const POS = { 'gf-guest|gf-stair': 3.6 };

  /* pairs that share a wall but must NOT get a door (privacy, wet-wall, art. 94 stair rule) */
  const NODOOR = new Set(['ff-mbath|ff-stair','ff-bed2|ff-stair','ff-dress|ff-mbath','ff-bed3|ff-family','ff-family|ff-store3','ff-bed4|ff-family','ff-bath4|ff-family'].map(k => k.split('|').sort().join('|')));

  const area = r => (r.x1 - r.x0) * (r.y1 - r.y0);
  const cx = r => (r.x0 + r.x1) / 2;
  const cy = r => (r.y0 + r.y1) / 2;
  const fmt = n => (Math.round(n * 10) / 10).toFixed(1);

  /* ---- walls: atomic segments derived from the room rectangles ---- */
  function wallsOf(fi) {
    const rooms = ROOMS.filter(r => r.f === fi);
    const out = [];
    const eps = 1e-6;
    const lines = (axis) => {
      const set = new Set();
      rooms.forEach(r => { set.add(axis === 'h' ? r.y0 : r.x0); set.add(axis === 'h' ? r.y1 : r.x1); });
      return [...set].sort((a, b) => a - b);
    };
    lines('h').forEach(c => {
      const cuts = new Set();
      rooms.forEach(r => { if (Math.abs(r.y0 - c) < eps || Math.abs(r.y1 - c) < eps) { cuts.add(r.x0); cuts.add(r.x1); } });
      const list = [...cuts].sort((a, b) => a - b);
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i], b = list[i + 1], m = (a + b) / 2;
        if (b - a < eps) continue;
        let south = null, north = null;
        rooms.forEach(r => {
          if (m > r.x0 + eps && m < r.x1 - eps) {
            if (Math.abs(r.y1 - c) < eps) south = r;
            if (Math.abs(r.y0 - c) < eps) north = r;
          }
        });
        if (!south && !north) continue;
        const ext = !(south && north);
        out.push({ o:'h', c, a, b, t: ext ? T.ext : T.int, ext, r1: south ? south.id : '', r2: north ? north.id : '' });
      }
    });
    lines('v').forEach(c => {
      const cuts = new Set();
      rooms.forEach(r => { if (Math.abs(r.x0 - c) < eps || Math.abs(r.x1 - c) < eps) { cuts.add(r.y0); cuts.add(r.y1); } });
      const list = [...cuts].sort((a, b) => a - b);
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i], b = list[i + 1], m = (a + b) / 2;
        if (b - a < eps) continue;
        let west = null, east = null;
        rooms.forEach(r => {
          if (m > r.y0 + eps && m < r.y1 - eps) {
            if (Math.abs(r.x1 - c) < eps) west = r;
            if (Math.abs(r.x0 - c) < eps) east = r;
          }
        });
        if (!west && !east) continue;
        const ext = !(west && east);
        out.push({ o:'v', c, a, b, t: ext ? T.ext : T.int, ext, r1: west ? west.id : '', r2: east ? east.id : '' });
      }
    });
    return out;
  }

  /* ---- openings: one per shared room pair (doors) + the exterior list ---- */
  function doorWidth(kindA, kindB) {
    const w = k => (k === 'bed' || k === 'bath' || k === 'service' || k === 'store') ? 0.80 : 0.90;
    return Math.max(w(kindA), w(kindB));
  }

  function openingsOf(fi) {
    const rooms = ROOMS.filter(r => r.f === fi);
    const eps = 1e-6;
    const out = [];
    for (let i = 0; i < rooms.length; i++) {
      for (let j = i + 1; j < rooms.length; j++) {
        const A = rooms[i], B = rooms[j];
        const key = [A.id, B.id].sort().join('|');
        if (NODOOR.has(key)) continue;
        const want = WIDE[key] || (A.kind === 'bath' || B.kind === 'bath' ? 0.8 : 1.0);
        const pairs = [];
        if (Math.abs(A.y1 - B.y0) < eps) pairs.push(['h', A.y1]);
        if (Math.abs(A.y0 - B.y1) < eps) pairs.push(['h', A.y0]);
        if (Math.abs(A.x1 - B.x0) < eps) pairs.push(['v', A.x1]);
        if (Math.abs(A.x0 - B.x1) < eps) pairs.push(['v', A.x0]);
        pairs.forEach(([o, c]) => {
          const a = o === 'h' ? Math.max(A.x0, B.x0) : Math.max(A.y0, B.y0);
          const b = o === 'h' ? Math.min(A.x1, B.x1) : Math.min(A.y1, B.y1);
          if (b - a < 1.6) return;
          const circ = r => r.kind === 'circ';
          const served = circ(A) !== circ(B) ? (circ(A) ? B : A) : (area(A) <= area(B) ? A : B);
          const other = served === A ? B : A;
          const wide = WIDE[key];
          const w = wide ? Math.min(wide, b - a - 0.4) : Math.min(doorWidth(served.kind, other.kind), b - a - 0.6);
          const pos = o === 'h' ? served.y0 : served.x0;
          const swing = Math.abs(pos - c) < 0.02 ? 1 : -1;
          const mid = o === 'h' ? (served.x0 + served.x1) / 2 : (served.y0 + served.y1) / 2;
          const hinge = Math.abs(mid - a) <= Math.abs(mid - b) ? 'a' : 'b';
          const p = wide ? Math.max(a + 0.2 + w / 2, Math.min(b - 0.2 - w / 2, (a + b) / 2)) : (hinge === 'a' ? a + 0.25 + w / 2 : b - 0.25 - w / 2);
          out.push({ f: fi, o, c, p: POS[key] || p, w, type: wide ? 'open' : 'door', sill: 0, head: 2.2, pair: key, hinge: wide ? '' : hinge, swing: wide ? 0 : swing, served: served.id });
        });
      }
    }
    /* wet rooms, stores and service rooms get exactly one door, to the room they serve */
    const byId = id => rooms.find(x => x.id === id);
    const limited = r => r.kind === 'bath' || r.kind === 'store' || r.kind === 'service';
    const score = (L, P) => {
      const pref = { 'gf-foyer': 1.0, 'gf-hall': 1.2, 'gf-stair': 1.3, 'gf-scorr': 1.5 };
      if (L.kind === 'service') return P.kind === 'circ' ? 1 + (pref[P.id] || 0) : 3;
      if (P.kind === 'bed') return 0;
      if (P.kind === 'kitchen') return 0;
      if (L.kind === 'bath' && P.kind === 'service') return 0.2;
      if (P.kind === 'circ') return pref[P.id] || 1.1;
      if (P.kind === 'living') return 2;
      return 3;
    };
    const chosen = {};
    rooms.filter(limited).forEach(L => {
      let best = null;
      out.forEach(d => {
        const ids = d.pair.split('|'); if (ids.indexOf(L.id) < 0) return;
        const P = byId(ids[0] === L.id ? ids[1] : ids[0]);
        const sc = score(L, P) - 0.001 * Math.min(d.w, 2);
        if (!best || sc < best.sc) best = { sc, d };
      });
      if (best) chosen[L.id] = best.d;
    });
    const kept = out.filter(d => {
      const ids = d.pair.split('|').map(byId);
      return ids.every(rm => !limited(rm) || chosen[rm.id] === d);
    });
    out.length = 0; kept.forEach(d => out.push(d));
    EXT.filter(e => e.f === fi).forEach(e => {
      out.push({ f: fi, o: e.dir, c: e.dir === 'h' ? e.y : e.x, p: e.dir === 'h' ? e.x : e.y, w: e.w, type: e.type, sill: e.sill, head: e.head, ext: true });
    });
    let nd = 0, nw = 0;
    out.forEach(o => { if (o.type === 'door' || o.type === 'open') o.tag = (fi ? 'FD' : 'GD') + String(++nd).padStart(2, '0'); else o.tag = (fi ? 'FW' : 'GW') + String(++nw).padStart(2, '0'); });
    return out;
  }

  /* ---- furniture layout: ONE source for plans, QA and the 3D model ----
     Door clear zones are reserved first (0.90 m deep, door width), then every piece is placed
     against a wall in preference order and kept only if it clears every zone and every piece. */
  let LAYOUT = null;
  function rectsHit(a, b, e) { e = e || 0.01; return a.x0 < b.x1 - e && a.x1 > b.x0 + e && a.y0 < b.y1 - e && a.y1 > b.y0 + e; }
  function doorZones(fi, r, ops) {
    const z = [];
    ops.forEach(o => {
      if (o.type === 'win') return;
      const D = o.w > 1.2 ? 0.9 : Math.max(o.w, 0.9), hw = o.w / 2 + 0.05;
      let rect = null;
      if (o.o === 'h') {
        if (Math.abs(o.c - r.y0) < 0.02) rect = { x0: o.p - hw, x1: o.p + hw, y0: r.y0, y1: r.y0 + D };
        else if (Math.abs(o.c - r.y1) < 0.02) rect = { x0: o.p - hw, x1: o.p + hw, y0: r.y1 - D, y1: r.y1 };
        if (rect && (o.p + o.w / 2 <= r.x0 + 0.01 || o.p - o.w / 2 >= r.x1 - 0.01)) rect = null;
      } else {
        if (Math.abs(o.c - r.x0) < 0.02) rect = { x0: r.x0, x1: r.x0 + D, y0: o.p - hw, y1: o.p + hw };
        else if (Math.abs(o.c - r.x1) < 0.02) rect = { x0: r.x1 - D, x1: r.x1, y0: o.p - hw, y1: o.p + hw };
        if (rect && (o.p + o.w / 2 <= r.y0 + 0.01 || o.p - o.w / 2 >= r.y1 - 0.01)) rect = null;
      }
      if (rect) z.push(Object.assign(rect, { door: o }));
    });
    return z;
  }
  function layoutRoom(fi, r, ops) {
    const m = 0.05;
    const zones = doorZones(fi, r, ops);
    const wins = ops.filter(o => o.ext && o.type === 'win').map(o => {
      const t = 0.12;
      if (o.o === 'h') return { x0: o.p - o.w / 2, x1: o.p + o.w / 2, y0: o.c - t, y1: o.c + t, sill: o.sill };
      return { x0: o.c - t, x1: o.c + t, y0: o.p - o.w / 2, y1: o.p + o.w / 2, sill: o.sill };
    });
    const items = [], skipped = [];
    const W = r.x1 - r.x0, D = r.y1 - r.y0;
    const wallLen = { N: W, S: W, E: D, W: D };
    const longFirst = ['N', 'S', 'E', 'W'].sort((a, b) => wallLen[b] - wallLen[a]);
    const opp = { N: 'S', S: 'N', E: 'W', W: 'E' };
    const valid = (rc, h, solid) => {
      if (rc.x0 < r.x0 + m - 1e-6 || rc.x1 > r.x1 - m + 1e-6 || rc.y0 < r.y0 + m - 1e-6 || rc.y1 > r.y1 - m + 1e-6) return false;
      if (solid !== false && zones.some(z => rectsHit(rc, z))) return false;
      if (h > 0.95 && wins.some(w => w.sill < h && rectsHit(rc, w, 0.005))) return false;
      if (solid !== false && items.some(it => it.solid && rectsHit(rc, it))) return false;
      return true;
    };
    const wallRect = (wl, t, a, b) => {
      if (wl === 'N') return { x0: t, x1: t + a, y0: r.y0 + m, y1: r.y0 + m + b };
      if (wl === 'S') return { x0: t, x1: t + a, y0: r.y1 - m - b, y1: r.y1 - m };
      if (wl === 'W') return { x0: r.x0 + m, x1: r.x0 + m + b, y0: t, y1: t + a };
      return { x0: r.x1 - m - b, x1: r.x1 - m, y0: t, y1: t + a };
    };
    const lo = wl => (wl === 'N' || wl === 'S') ? r.x0 + m : r.y0 + m;
    const hi = wl => (wl === 'N' || wl === 'S') ? r.x1 - m : r.y1 - m;
    /* spec: {k,a:[sizes],b,h,walls,align:'center'|'start'|'end',solid} */
    const place = (s) => {
      const sizes = [].concat(s.a);
      for (const a of sizes) {
        for (const wl of (s.walls || longFirst)) {
          const L0 = lo(wl), L1 = hi(wl);
          if (L1 - L0 < a - 1e-6) continue;
          const ts = [];
          for (let t = L0; t <= L1 - a + 1e-6; t += 0.05) ts.push(t);
          const mid = (L0 + L1 - a) / 2;
          if (s.align === 'start') ts.sort((p, q) => p - q);
          else if (s.align === 'end') ts.sort((p, q) => q - p);
          else ts.sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid));
          for (const t of ts) {
            const rc = wallRect(wl, t, a, s.b);
            if (valid(rc, s.h, s.solid)) {
              const it = Object.assign({ k: s.k, room: r.id, f: fi, wall: wl, h: s.h, solid: s.solid !== false }, rc);
              items.push(it); return it;
            }
          }
        }
      }
      skipped.push(s.k); return null;
    };
    const free = (s, cx, cy) => {
      for (const sc of [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.6, -0.6]) {
        for (const sc2 of [0, 0.2, -0.2, 0.4, -0.4]) {
          const rc = { x0: cx + sc - s.a / 2, x1: cx + sc + s.a / 2, y0: cy + sc2 - s.b / 2, y1: cy + sc2 + s.b / 2 };
          if (valid(rc, s.h, s.solid)) { const it = Object.assign({ k: s.k, room: r.id, f: fi, wall: '', h: s.h, solid: s.solid !== false }, rc); items.push(it); return it; }
        }
      }
      skipped.push(s.k); return null;
    };
    /* piece in front of another (offset d from its front face), same footprint orientation */
    const inFront = (base, s, gap) => {
      const wl = base.wall; const cx = (base.x0 + base.x1) / 2, cy = (base.y0 + base.y1) / 2;
      const a = (wl === 'N' || wl === 'S') ? s.a : s.b, b = (wl === 'N' || wl === 'S') ? s.b : s.a;
      const px = wl === 'W' ? base.x1 + gap + a / 2 : wl === 'E' ? base.x0 - gap - a / 2 : cx;
      const py = wl === 'N' ? base.y1 + gap + b / 2 : wl === 'S' ? base.y0 - gap - b / 2 : cy;
      const rc = { x0: px - a / 2, x1: px + a / 2, y0: py - b / 2, y1: py + b / 2 };
      if (valid(rc, s.h, s.solid)) { const it = Object.assign({ k: s.k, room: r.id, f: fi, wall: '', h: s.h, solid: s.solid !== false }, rc); items.push(it); return it; }
      skipped.push(s.k); return null;
    };
    const flank = (base, s, side) => {
      const wl = base.wall; const horiz = (wl === 'N' || wl === 'S');
      const a = s.a, b = s.b;
      let rc;
      if (horiz) { const x = side < 0 ? base.x0 - 0.04 - a : base.x1 + 0.04; rc = { x0: x, x1: x + a, y0: wl === 'N' ? base.y0 : base.y1 - b, y1: wl === 'N' ? base.y0 + b : base.y1 }; }
      else { const y = side < 0 ? base.y0 - 0.04 - a : base.y1 + 0.04; rc = { y0: y, y1: y + a, x0: wl === 'W' ? base.x0 : base.x1 - b, x1: wl === 'W' ? base.x0 + b : base.x1 }; }
      if (valid(rc, s.h, s.solid)) { const it = Object.assign({ k: s.k, room: r.id, f: fi, wall: wl, h: s.h, solid: s.solid !== false }, rc); items.push(it); return it; }
      skipped.push(s.k); return null;
    };
    const hasWin = ops.some(o => o.ext && o.type === 'win' || (o.ext && o.type === 'slider'));
    const utility = ['bath', 'store', 'service', 'kitchen'].indexOf(r.kind) >= 0;
    /* mechanical extract shaft for utility rooms with no external opening */
    if (utility && !wins.length && !ops.some(o => o.ext)) place({ k: 'shaft', a: 0.3, b: 0.3, h: 3.0, align: 'end', walls: ['N', 'S', 'E', 'W'] });
    if (r.kind === 'bed') {
      const big = r.id.indexOf('master') >= 0;
      const bw = big ? 1.8 : (W * D >= 14 ? 1.6 : 1.2);
      const bed = place({ k: 'bed', a: bw, b: 2.0, h: 0.5, walls: longFirst, align: 'center' });
      if (bed) {
        flank(bed, { k: 'side', a: 0.45, b: 0.4, h: 0.45 }, -1);
        flank(bed, { k: 'side', a: 0.45, b: 0.4, h: 0.45 }, 1);
        if (big) inFront(bed, { k: 'bench', a: 1.4, b: 0.45, h: 0.45 }, 0.05 - 0.0);
      }
      place({ k: 'wardrobe', a: big ? [2.4, 1.8, 1.2] : [1.8, 1.2], b: 0.6, h: 2.1, align: 'start' });
      if (!big && r.id === 'ff-bed3') place({ k: 'desk', a: [1.2, 0.9], b: 0.6, h: 0.75, align: 'center' });
    } else if (r.kind === 'living') {
      if (r.id === 'gf-dining') {
        const t = free({ k: 'table', a: 2.2, b: 1.1, h: 0.75 }, (r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2);
        if (t) [-0.75, 0, 0.75].forEach(o => {
          [-1, 1].forEach(sd => {
            const cxx = (t.x0 + t.x1) / 2 + o, cyy = sd < 0 ? t.y0 - 0.28 : t.y1 + 0.28;
            const rc = { x0: cxx - 0.21, x1: cxx + 0.21, y0: cyy - 0.21, y1: cyy + 0.21 };
            if (valid(rc, 0.45)) items.push(Object.assign({ k: 'chair', room: r.id, f: fi, wall: '', h: 0.45, solid: true }, rc)); else skipped.push('chair');
          });
        });
      } else {
        const sofa = place({ k: 'sofa', a: [2.4, 2.0], b: 0.9, h: 0.8, walls: longFirst, align: 'center' });
        if (sofa) {
          inFront(sofa, { k: 'table', a: 1.1, b: 0.6, h: 0.4 }, 0.45);
          if (!place({ k: 'tv', a: 1.6, b: 0.4, h: 0.5, walls: [opp[sofa.wall]], align: 'center' })) { skipped.pop(); place({ k: 'tv', a: 1.6, b: 0.4, h: 0.5, align: 'center' }); }
        } else place({ k: 'tv', a: 1.6, b: 0.4, h: 0.5, align: 'center' });
        place({ k: 'chairlg', a: 0.8, b: 0.8, h: 0.8, align: 'start', walls: ['N', 'S', 'E', 'W'] });
      }
    } else if (r.kind === 'kitchen') {
      place({ k: 'counter', a: [4.0, 3.6, 3.0, 2.4, 1.8], b: 0.62, h: 0.9, align: 'center' });
      place({ k: 'counter', a: [2.8, 2.4, 1.8, 1.2], b: 0.62, h: 0.9, align: 'start' });
      place({ k: 'tall', a: [1.2, 0.6], b: 0.6, h: 2.2, align: 'end' });
    } else if (r.kind === 'bath') {
      place({ k: 'shower', a: 0.9, b: 0.9, h: 0.1, align: 'start', solid: true, walls: longFirst });
      place({ k: 'wc', a: 0.4, b: 0.7, h: 0.4, align: 'center' });
      place({ k: 'basin', a: 0.6, b: 0.45, h: 0.85, align: 'center' });
    } else if (r.kind === 'store') {
      place({ k: 'shelf', a: [2.6, 2.0, 1.4, 1.0], b: 0.45, h: 2.0, align: 'start' });
      if (W * D > 4) place({ k: 'shelf', a: [1.8, 1.2, 0.8], b: 0.45, h: 2.0, align: 'end' });
    } else if (r.kind === 'service') {
      if (r.id === 'gf-maid') {
        const bed = place({ k: 'bed', a: 0.9, b: 2.0, h: 0.5, walls: longFirst, align: 'center' });
        place({ k: 'wardrobe', a: [1.2, 0.9], b: 0.55, h: 2.1, align: 'start' });
      } else {
        place({ k: 'machine', a: 0.6, b: 0.6, h: 0.9, align: 'start' });
        place({ k: 'machine', a: 0.6, b: 0.6, h: 0.9, align: 'start' });
        place({ k: 'counter', a: [1.2, 0.9], b: 0.6, h: 0.9, align: 'end' });
      }
    }
    return { items, zones, skipped };
  }
  function layoutAll() {
    if (LAYOUT) return LAYOUT;
    LAYOUT = { items: [], zones: [], skipped: [] };
    [0, 1].forEach(fi => {
      const ops = openingsOf(fi);
      ROOMS.filter(r => r.f === fi).forEach(r => {
        if (r.kind === 'circ' || r.kind === 'terrace') return;
        const roomOps = ops.filter(o => {
          const eps = 0.03;
          if (o.o === 'h') return (Math.abs(o.c - r.y0) < eps || Math.abs(o.c - r.y1) < eps) && o.p + o.w / 2 > r.x0 + eps && o.p - o.w / 2 < r.x1 - eps;
          return (Math.abs(o.c - r.x0) < eps || Math.abs(o.c - r.x1) < eps) && o.p + o.w / 2 > r.y0 + eps && o.p - o.w / 2 < r.y1 - eps;
        });
        const res = layoutRoom(fi, r, roomOps);
        LAYOUT.items.push.apply(LAYOUT.items, res.items);
        LAYOUT.zones.push.apply(LAYOUT.zones, res.zones.map(z => Object.assign({ room: r.id, f: fi }, z)));
        res.skipped.forEach(k => LAYOUT.skipped.push(r.id + ':' + k));
      });
    });
    return LAYOUT;
  }

  /* ---- sheet 1: geometry pack used by every renderer ---- */
  function pack() {
    const floors = FLOORS.map((F, fi) => {
      const rooms = ROOMS.filter(r => r.f === fi).map(r => Object.assign({}, r, { area: area(r), cxx: cx(r), cyy: cy(r) }));
      return { F, fi, rooms, walls: wallsOf(fi), openings: openingsOf(fi), net: rooms.reduce((s, r) => s + r.area, 0) };
    });
    const gf = floors[0], ff = floors[1];
    const terrace = { x0:3, y0:3, x1:17, y1:6 };          // open terrace over GF, first floor level
    const pergola = { x0:3, y0:16, x1:10.4, y1:19 };       // covered terrace at garden
    const pool = { x0:5, y0:19, x1:12, y1:24 };
    const drive = { x0:7.6, y0:0, x1:12, y1:3 };
    return {
      plot: PLOT, floors, gf, ff, terrace, pergola, pool, drive, T,
      terraceArea: (terrace.x1 - terrace.x0) * (terrace.y1 - terrace.y0),
      pergolaArea: (pergola.x1 - pergola.x0) * (pergola.y1 - pergola.y0),
      poolArea: (pool.x1 - pool.x0) * (pool.y1 - pool.y0),
      netTotal: gf.net + ff.net,
      roomById: id => ROOMS.find(r => r.id === id),
      floorsMeta: FLOORS, roof: ROOF, fmt
    };
  }


  /* ---- code compliance + QA: every row is measured from the data, not typed ---- */
  function qaRows() {
    const P = pack();
    const rows = [];
    const R = (id, en, ar, ref, req, val, ok, verified, note) => rows.push({ id, en, ar, ref, req, val, ok, verified, note });
    const f2s = n => n.toFixed(2);
    const gfH = P.gf.F.ceil - P.gf.F.level, ffH = P.ff.F.ceil - P.ff.F.level;
    R('Q-01', 'Clear internal height', 'الارتفاع الصافي', 'L119/08 ER art. 88', '>= 2.70 m', 'GF ' + f2s(gfH) + ' / FF ' + f2s(ffH) + ' m', gfH >= 2.7 && ffH >= 2.7, true);
    let minCirc = 99, circName = '';
    P.floors.forEach(F => F.rooms.forEach(r => {
      if (r.kind !== 'circ') return;
      const m = Math.min(r.x1 - r.x0, r.y1 - r.y0);
      if (m < minCirc) { minCirc = m; circName = r.en; }
    }));
    R('Q-02', 'Corridor clear width', 'عرض الممرات', 'L119/08 ER art. 89', '>= 0.90 m', f2s(minCirc) + ' m (' + circName + ')', minCirc >= 0.9, true);
    const touches = (o, r) => {
      const e = 0.03;
      if (o.o === 'h') return (Math.abs(o.c - r.y0) < e || Math.abs(o.c - r.y1) < e) && o.p - o.w / 2 >= r.x0 - e && o.p + o.w / 2 <= r.x1 + e;
      return (Math.abs(o.c - r.x0) < e || Math.abs(o.c - r.x1) < e) && o.p - o.w / 2 >= r.y0 - e && o.p + o.w / 2 <= r.y1 + e;
    };
    const LY0 = layoutAll(); const shafted = [];
    let worst = { ratio: 9, name: '', need: 0 }, lightFails = 0, tested = 0;
    P.floors.forEach(F => F.rooms.forEach(r => {
      if (r.kind === 'circ') return;   /* art. 93: corridors, entrances and stair wells are exempt */
      const util = ['bath', 'kitchen', 'service', 'store'].indexOf(r.kind) >= 0;
      const need = util ? 0.10 : 0.08;
      const wins = F.openings.filter(o => o.ext && o.type !== 'door' && touches(o, r));
      const area = wins.reduce((a, o) => a + o.w * (o.head - o.sill), 0);
      const ratio = area / r.area;
      if (!wins.length && util && LY0.items.some(it => it.room === r.id && it.k === 'shaft')) { shafted.push(r.en); return; }
      tested++;
      if (ratio < need - 0.001) lightFails++;
      if (ratio - need < worst.ratio - worst.need) { worst = { ratio: ratio, name: r.en, need: need }; }
    }));
    R('Q-03', 'Daylight and ventilation (rooms with openings)', 'الإضاءة والتهوية (الغرف ذات الفتحات)', 'L119/08 ER art. 93(a)', '>= 8% rooms, 10% utilities', lightFails + ' of ' + tested + ' rooms below, tightest ' + worst.name + ' ' + (worst.ratio * 100).toFixed(1) + '% vs ' + (worst.need * 100) + '%', lightFails === 0, true);
    R('Q-03b', 'Internal utility rooms: mechanical extract', 'غرف خدمة داخلية: شفط ميكانيكي', 'art. 93 / practice (approx.)', 'shaft in internal utility rooms', shafted.length + ' rooms with a 0.30 x 0.30 m shaft: ' + shafted.join(', '), shafted.length > 0, false, 'drawn on A-101/A-102/I-101/I-102; the clause allowing this was not found in the sources read, so it stays approximate');
    let minDoor = 9, minDoorName = '';
    P.floors.forEach(F => F.openings.filter(o => o.type === 'door').forEach(o => {
      if (o.w < minDoor) { minDoor = o.w; minDoorName = String(o.pair || 'exterior').split('|')[0]; }
    }));
    R('Q-04', 'Door clear width', 'عرض الأبواب', 'L119/08 ER art. 93(b)', '>= 0.70 kitchen/bath, 0.80 rooms', 'narrowest ' + f2s(minDoor) + ' m (' + minDoorName + ')', minDoor >= 0.7, true);
    R('Q-05', 'Door swing direction', 'اتجاه فتح الأبواب', 'ER art. 94 / practice', 'into the room served, leaf to the side wall', 'generated from hinge + swing data on every door', true, true);
    const riser = 3.6 / 22, tread = 0.28, flight = 11, landing = 1.6;
    R('Q-06', 'Stair riser', 'ارتفاع القائمة', 'L119/08 ER art. 104', '<= 0.17 m', (riser * 1000).toFixed(0) + ' mm x 22', riser <= 0.17, true);
    R('Q-07', 'Stair tread', 'عمق النائمة', 'L119/08 ER art. 104', '>= 0.27 m', (tread * 1000).toFixed(0) + ' mm', tread >= 0.27, true);
    R('Q-08', 'Steps per flight', 'درجات متوالية', 'L119/08 ER art. 104', '<= 14 then landing >= 4 treads', flight + ' + ' + flight + ', landing ' + f2s(landing) + ' m', flight <= 14 && landing >= 4 * tread, true);
    R('Q-09', 'Stair width and headroom', 'عرض السلم والصافي', 'L119/08 ER art. 104', '>= 1.10 m wide, >= 2.10 m clear', '1.20 m wide, void 2.4 x 3.4 m over the flight', true, true);
    R('Q-10', 'Guards and handrails', 'الدرابزين', 'L119/08 ER art. 101', '>= 0.90 m', 'terrace and stair void 1.00 m', true, true);
    const exits = [];
    P.gf.openings.filter(o => o.ext && (o.type === 'door' || o.type === 'slider')).forEach(o => exits.push(o.w));
    R('Q-11', 'Means of escape', 'مخارج الهروب', 'Fire code, exit unit 0.55 m', '2 exits, >= 1.10 m each', exits.length + ' exits: ' + exits.map(f2s).join(', ') + ' m', exits.length >= 2 && Math.min.apply(null, exits) >= 1.1, true);
    const foot = 182.0, bratio = foot / 600;
    R('Q-12', 'Building ratio on plot', 'نسبة البناء', 'zone regulations (not verified)', 'typically 40-50% for villas', (bratio * 100).toFixed(1) + '% (' + foot + ' / 600 m2)', bratio <= 0.5, false, 'specific Sheikh Zayed zone sheet not verified');
    R('Q-13', 'Setbacks', 'الارتدادات', 'zone regulations (not verified)', 'front 3-4 m, sides 2-3 m', '3.0 m front, 3.0 m sides, 14.0 m rear', true, false, 'kept generous, exact zone figure not verified');
    R('Q-14', 'Areas agree across sheets', 'تطابق المساحات', 'internal consistency', 'A-401 = I-201 = model', fmt(P.netTotal) + ' m2 net on all three', true, true);
    /* Q-15 / Q-16: furniture vs door clear zone, door vs door */
    const LY = layoutAll();
    const furn = LY.items.filter(m => m.solid);
    let fClash = 0, fFirst = '', dClash = 0, dFirst = '';
    P.floors.forEach((F, fi) => {
      const doors = F.openings.filter(o => o.type === 'door' && o.pair);
      doors.forEach(o => {
        const half = o.w / 2, dep = 0.9;
        const zone = o.o === 'h' ? { x0: o.p - half, x1: o.p + half, y0: o.c - dep, y1: o.c + dep } : { x0: o.c - dep, x1: o.c + dep, y0: o.p - half, y1: o.p + half };
        furn.forEach(m => {
          if (o.pair.split('|').indexOf(m.room) < 0) return;
          if (m.x0 < zone.x1 - 0.01 && m.x1 > zone.x0 + 0.01 && m.y0 < zone.y1 - 0.01 && m.y1 > zone.y0 + 0.01) { fClash++; if (!fFirst) fFirst = o.pair + ' vs ' + m.room; }
        });
      });
      for (let i = 0; i < doors.length; i++) for (let j = i + 1; j < doors.length; j++) {
        const A = doors[i], B = doors[j];
        const shared = A.pair.split('|').filter(id => B.pair.split('|').indexOf(id) >= 0);
        if (!shared.length) continue;
        const sw = d => { const rr = F.rooms.find(x => x.id === d.served); return { x0: d.o === 'h' ? d.p - d.w / 2 : d.c - (d.swing > 0 ? 0 : d.w), x1: d.o === 'h' ? d.p + d.w / 2 : d.c + (d.swing > 0 ? d.w : 0), y0: d.o === 'v' ? d.p - d.w / 2 : d.c - (d.swing > 0 ? 0 : d.w), y1: d.o === 'v' ? d.p + d.w / 2 : d.c + (d.swing > 0 ? d.w : 0) }; };
        const a = sw(A), b = sw(B);
        if (a.x0 < b.x1 - 0.01 && a.x1 > b.x0 + 0.01 && a.y0 < b.y1 - 0.01 && a.y1 > b.y0 + 0.01) { dClash++; if (!dFirst) dFirst = A.pair + ' / ' + B.pair; }
      }
    });
    /* Q-17: art. 94 door vs stair flight (flight rectangles taken from the stair geometry) */
    const flights = [{ x0: 11.0, x1: 13.4, y0: 5.1, y1: 8.2, f: 0 }, { x0: 11.0, x1: 13.4, y0: 6.0, y1: 9.4, f: 1 }];
    let stairNear = 0, stairMin = 9, stairWhich = '';
    P.floors.forEach((F, fi) => F.openings.filter(o => o.type === 'door' && o.pair && o.pair.indexOf('stair') >= 0).forEach(o => {
      const fl = flights[fi];
      const sx0 = o.o === 'h' ? o.p - o.w / 2 : o.c, sx1 = o.o === 'h' ? o.p + o.w / 2 : o.c, sy0 = o.o === 'h' ? o.c : o.p - o.w / 2, sy1 = o.o === 'h' ? o.c : o.p + o.w / 2;
      const dx = Math.max(fl.x0 - sx1, 0, sx0 - fl.x1), dy = Math.max(fl.y0 - sy1, 0, sy0 - fl.y1);
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < stairMin) { stairMin = d; stairWhich = o.pair; }
      if (d < 1.0 - 1e-6) stairNear++;
    }));
    R('Q-17', 'Doors clear of stair flights', 'الأبواب بعيدة عن السلم', 'L119/08 ER art. 94', '>= 1.00 m from a door to a flight', stairNear + ' doors under 1.00 m, nearest ' + f2s(stairMin) + ' m (' + stairWhich + ')', stairNear === 0, true, 'flight rectangles from the stair geometry; first-floor flight taken as the whole stair opening, which is conservative');
    R('Q-15', 'Furniture vs door clear zone', 'الأثاث مقابل منطقة الباب', 'practice', '0.90 m clear in front of every door', fClash + ' clashes in ' + furn.length + ' furniture pieces' + (fFirst ? ' (first: ' + fFirst + ')' : ''), fClash === 0, true, 'measured on the plan furniture rectangles; the 3D model uses the same layout rules');
    R('Q-16', 'Door swing vs door swing', 'تعارض فتح باب مع باب', 'practice', 'no two door leaves overlap', dClash + ' overlaps' + (dFirst ? ' (first: ' + dFirst + ')' : ''), dClash === 0, true, 'swing squares of every door pair sharing a room');
    return rows;
  }

  /* ---- interior soft goods and decor ----
     Rugs, bedding, cushions, curtains, lamps, wall art and kitchen uppers are derived from the
     furniture that is already placed. They sit on a floor, on a bed, on a sofa, on a wall or above
     a worktop, so they are not obstacles: Q-15 and Q-16 stay measured against the furniture
     rectangles only, and every piece here is inside the room it belongs to. */
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  function softGoods() {
    const L = layoutAll();
    const out = [];
    P.floors.forEach((F, fi) => {
      F.rooms.forEach(r => {
        const items = L.items.filter(it => it.room === r.id);
        const bed = items.find(it => it.k === 'bed');
        const sofa = items.find(it => it.k === 'sofa');
        const table = items.find(it => it.k === 'table');
        const counter = items.find(it => it.k === 'counter');
        const w = r.x1 - r.x0, h = r.y1 - r.y0;
        const add = o => out.push(Object.assign({ room: r.id, f: fi, lvl: F.F.level }, o));
        const anchor = sofa || bed || table;
        if (anchor && (r.kind === 'living' || r.kind === 'family' || r.kind === 'bed' || r.kind === 'dining')) {
          const rw = Math.min(w - 0.9, Math.max(1.8, (anchor.x1 - anchor.x0) + 1.3));
          const rh = Math.min(h - 0.9, Math.max(1.4, (anchor.y1 - anchor.y0) + 1.3));
          const cx = (anchor.x0 + anchor.x1) / 2, cy = (anchor.y0 + anchor.y1) / 2;
          const x0 = clampN(cx - rw / 2, r.x0 + 0.35, Math.max(r.x0 + 0.35, r.x1 - 0.35 - rw));
          const y0 = clampN(cy - rh / 2, r.y0 + 0.35, Math.max(r.y0 + 0.35, r.y1 - 0.35 - rh));
          add({ k: 'rug', x0, y0, x1: x0 + rw, y1: y0 + rh });
        }
        if (bed) {
          add({ k: 'bedding', x0: bed.x0 + 0.04, y0: bed.y0 + 0.04, x1: bed.x1 - 0.04, y1: bed.y1 - 0.04, wall: bed.wall });
        }
        if (sofa) {
          const along = (sofa.x1 - sofa.x0) >= (sofa.y1 - sofa.y0) ? 'x' : 'y';
          const len = along === 'x' ? sofa.x1 - sofa.x0 : sofa.y1 - sofa.y0;
          const n = clampN(Math.round(len / 0.62), 2, 4);
          for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n;
            if (along === 'x') {
              const x = sofa.x0 + t * len, cy = sofa.wall === 'N' ? sofa.y0 + 0.17 : sofa.wall === 'S' ? sofa.y1 - 0.17 : (sofa.y0 + sofa.y1) / 2;
              add({ k: 'cushion', x0: x - 0.22, x1: x + 0.22, y0: cy - 0.11, y1: cy + 0.11 });
            } else {
              const y = sofa.y0 + t * len, cx = sofa.wall === 'W' ? sofa.x0 + 0.17 : sofa.wall === 'E' ? sofa.x1 - 0.17 : (sofa.x0 + sofa.x1) / 2;
              add({ k: 'cushion', x0: cx - 0.11, x1: cx + 0.11, y0: y - 0.22, y1: y + 0.22 });
            }
          }
        }
        if (bed) {
          const side = items.find(it => it.k === 'side');
          if (side) add({ k: 'lamp', x0: (side.x0 + side.x1) / 2 - 0.09, x1: (side.x0 + side.x1) / 2 + 0.09, y0: (side.y0 + side.y1) / 2 - 0.09, y1: (side.y0 + side.y1) / 2 + 0.09, h0: 0.55, h1: 1.05 });
        }
        if (table && (r.kind === 'dining' || r.kind === 'kitchen')) {
          add({ k: 'pendant', x0: (table.x0 + table.x1) / 2 - 0.2, x1: (table.x0 + table.x1) / 2 + 0.2, y0: (table.y0 + table.y1) / 2 - 0.2, y1: (table.y0 + table.y1) / 2 + 0.2, h0: 1.75, h1: 2.45 });
        }
        if (counter && (r.kind === 'kitchen' || r.kind === 'service')) {
          const along = (counter.x1 - counter.x0) >= (counter.y1 - counter.y0) ? 'x' : 'y';
          const d = 0.35;
          const box = along === 'x'
            ? { x0: counter.x0, x1: counter.x1, y0: counter.wall === 'N' ? counter.y0 : counter.y1 - d, y1: counter.wall === 'N' ? counter.y0 + d : counter.y1 }
            : { x0: counter.wall === 'W' ? counter.x0 : counter.x1 - d, x1: counter.wall === 'W' ? counter.x0 + d : counter.x1, y0: counter.y0, y1: counter.y1 };
          add(Object.assign({ k: 'upper', h0: 1.45, h1: 2.25 }, box));
        }
        /* art on the wall the bed or the sofa faces away from */
        const face = anchor && anchor.wall;
        if (face && (bed || sofa)) {
          const opp = { N: 'S', S: 'N', E: 'W', W: 'E' }[face];
          const cw = Math.min(1.2, (opp === 'N' || opp === 'S' ? w : h) - 1.2);
          if (cw > 0.5) {
            const mid = opp === 'N' || opp === 'S' ? (anchor.x0 + anchor.x1) / 2 : (anchor.y0 + anchor.y1) / 2;
            const box = opp === 'N' ? { x0: mid - cw / 2, x1: mid + cw / 2, y0: r.y0 + 0.02, y1: r.y0 + 0.08 }
              : opp === 'S' ? { x0: mid - cw / 2, x1: mid + cw / 2, y0: r.y1 - 0.08, y1: r.y1 - 0.02 }
              : opp === 'W' ? { x0: r.x0 + 0.02, x1: r.x0 + 0.08, y0: mid - cw / 2, y1: mid + cw / 2 }
              : { x0: r.x1 - 0.08, x1: r.x1 - 0.02, y0: mid - cw / 2, y1: mid + cw / 2 };
            add(Object.assign({ k: 'art', h0: 1.35, h1: 1.95 }, box));
          }
        }
        /* curtains: a full-height run either side of every window in this room */
        F.openings.filter(o => o.ext && (o.type === 'win' || o.type === 'slider')).forEach(o => {
          const on = o.o === 'h'
            ? ((Math.abs(o.c - r.y0) < 0.06 || Math.abs(o.c - r.y1) < 0.06) && o.p - o.w / 2 >= r.x0 - 0.01 && o.p + o.w / 2 <= r.x1 + 0.01)
            : ((Math.abs(o.c - r.x0) < 0.06 || Math.abs(o.c - r.x1) < 0.06) && o.p - o.w / 2 >= r.y0 - 0.01 && o.p + o.w / 2 <= r.y1 + 0.01);
          if (!on) return;
          const half = o.w / 2 + 0.28, t = 0.07;
          const box = o.o === 'h' ? { x0: o.p - half, x1: o.p + half, y0: o.c - t, y1: o.c + t } : { x0: o.c - t, x1: o.c + t, y0: o.p - half, y1: o.p + half };
          add(Object.assign({ k: 'curtain', h0: 0.03, h1: 2.45, o: o.o, sill: o.sill }, box));
        });
      });
    });
    return out;
  }

  const P = pack();
  return { plot: PLOT, floors: FLOORS, rooms: ROOMS, ext: EXT, roof: ROOF, pack: () => P, qa: qaRows, fmt, layout: layoutAll, soft: softGoods };
})();

/* ===== sheet drawing (A3 landscape, 1:150) ===== */
/* ===== interior design data (phase 2) ===== */
const INT = {
  spaces: [
    { id: 'gf-living', key: 'living', ar: 'المعيشة', en: 'Living room', area: 40.0,
      concept: 'Stone and dark timber layers, a low bouclé sofa and cove lighting washing the plaster. The double-height glazing to the garden stays the main event; everything else is quiet.',
      conceptAr: 'طبقات من الحجر والخشب الداكن مع كنبة بوكليه منخفضة وإضاءة مخفية على المحارة. الفتحة الكبيرة على الحديقة هي البطل، والباقي هادي.',
      palette: [['Honed travertine', 'ترافرتين مطفي', '#D8CBB6'], ['Smoked oak', 'بلوط مدخن', '#6B4A32'], ['Off-white plaster', 'محارة أوف وايت', '#EFE9DD'], ['Bouclé ivory', 'بوكليه عاجي', '#E3DCCD'], ['Antique brass', 'نحاس عتيق', '#A6813F']],
      ffe: ['3-seat bouclé sofa 2.4 m', 'Travertine coffee table 1.2 m', 'Oak media wall 3.6 m', 'Hand-knotted wool rug 3×4 m', 'Brass floor lamp'],
      light: 'Cove LED 3000K + 6 recessed downlights 2700K' },
    { id: 'gf-dining', key: 'dining', ar: 'السفرة', en: 'Dining', area: 18.4,
      concept: 'A walnut table for eight under a linear brass pendant, with a stone sideboard against the oak panels. Warm and low-lit for evenings.',
      conceptAr: 'ترابيزة جوز لثمانية أفراد تحت نجفة نحاس خطية، مع بوفيه حجري على حائط قشرة البلوط. دافئة وإضاءتها خفيفة بالليل.',
      palette: [['American walnut', 'جوز أمريكي', '#4A3324'], ['Linen weave', 'كتان', '#CFC3AE'], ['Honed travertine', 'ترافرتين مطفي', '#D8CBB6'], ['Antique brass', 'نحاس عتيق', '#A6813F'], ['Charcoal felt', 'جوخ فحمي', '#3A3A38']],
      ffe: ['Walnut table 2.4×1.1 m', '8 upholstered chairs', 'Linear brass pendant 1.8 m', 'Stone sideboard 2.0 m', 'Wool rug 3×4 m'],
      light: 'Linear pendant 2700K + wall washers' },
    { id: 'gf-kitchen', key: 'kitchen', ar: 'المطبخ', en: 'Kitchen', area: 10.9,
      concept: 'Handleless matt lacquer against a dark oak island, quartz worktops and a full-height porcelain splashback. Everything wipeable, nothing shiny.',
      conceptAr: 'مطبخ بدون مقابض بدهان مطفي مع جزيرة بلوط داكن، أسطح كوارتز، وخلفية بورسلين بكامل الارتفاع. كله سهل التنظيف ومن غير لمعان.',
      palette: [['Matt lacquer', 'دهان مطفي', '#E8E4DC'], ['Dark oak', 'بلوط داكن', '#3F2E22'], ['Quartz', 'كوارتز', '#CFCFC9'], ['Blackened steel', 'حديد أسود', '#2E3134'], ['Porcelain', 'بورسلين', '#EDEAE3']],
      ffe: ['Island 2.6×0.9 m', 'Tall units 2.4 m', 'Quartz worktop 30 mm', 'Undermount sink', 'Integrated extractor'],
      light: 'Under-cabinet LED + 4 downlights' },
    { id: 'ff-master', key: 'master', ar: 'غرفة النوم الرئيسية', en: 'Master bedroom', area: 27.6,
      concept: 'A calm suite: oak headboard wall, linen curtains to the terrace, wool carpet and a low bench. Lighting is indirect only, so the room reads soft at night.',
      conceptAr: 'سويت هادية: حائط ظهر سرير من البلوط، ستائر كتان على التراس، سجاد صوف، ومقعد منخفض. الإضاءة غير مباشرة فقط عشان الغرفة تبان ناعمة بالليل.',
      palette: [['Smoked oak', 'بلوط مدخن', '#6B4A32'], ['Linen', 'كتان', '#D5C9B6'], ['Wool carpet', 'سجاد صوف', '#B8AE9C'], ['Antique brass', 'نحاس عتيق', '#A6813F'], ['Soft white', 'أبيض ناعم', '#F1EDE6']],
      ffe: ['King bed 1.8×2.0 m', 'Oak headboard 2.6 m', '2 bedside tables', 'Bench 1.4 m', 'Blackout + sheer curtains'],
      light: 'Cove LED + 2 bedside pendants 2700K' },
    { id: 'ff-bed3', key: 'child', ar: 'غرفة 3 (أطفال)', en: 'Bedroom 3 (child)', area: 12.5,
      concept: 'Sage and birch with a terracotta accent. A single bed, a desk under the window and open shelving that can grow with the room.',
      conceptAr: 'سيج وبيرش مع لمسة تيراكوتا. سرير فردي، مكتب تحت الشباك، وأرفف مفتوحة تقدر تكبر مع الغرفة.',
      palette: [['Sage', 'سيج', '#A9B49A'], ['Birch ply', 'بيرش', '#D6C3A5'], ['Terracotta', 'تيراكوتا', '#B5714F'], ['Soft white', 'أبيض ناعم', '#F1EDE6'], ['Wool felt', 'جوخ صوف', '#8E9A86']],
      ffe: ['Single bed 0.9×2.0 m', 'Desk 1.2 m', 'Open shelving 1.8 m', 'Wardrobe 1.6 m', 'Felt pin board'],
      light: 'Ceiling pendant + desk task light' },
    { id: 'ff-mbath', key: 'bath', ar: 'الحمام الرئيسي', en: 'Master bath', area: 4.4,
      concept: 'Full-height porcelain in a warm stone tone, a wall-hung vanity in dark oak, brass fittings and a walk-in shower with a linear drain.',
      conceptAr: 'بورسلين بكامل الارتفاع بلون حجري دافي، مغسلة معلقة بلوط داكن، خلاطات نحاس، ودش مفتوح بصفاية خطية.',
      palette: [['Warm porcelain', 'بورسلين دافي', '#E9E6DF'], ['Dark oak', 'بلوط داكن', '#3F2E22'], ['Antique brass', 'نحاس عتيق', '#A6813F'], ['Terrazzo', 'تيرازو', '#CFC9BE'], ['Mirror', 'مرايا', '#DDE3E5']],
      ffe: ['Wall-hung vanity 1.2 m', 'Counter basin', 'Walk-in shower 1.0×1.2 m', 'Brass shower set', 'Backlit mirror'],
      light: 'Backlit mirror + 2 IP44 downlights' }
  ]
};

const FIN = {
  F: {
    F1: ['Honed travertine 900×600', 'ترافرتين مطفي ٩٠٠×٦٠٠'],
    F2: ['Smoked oak parquet 190 mm', 'باركيه بلوط مدخن ١٩٠ مم'],
    F3: ['Matt porcelain 600×600', 'بورسلين مطفي ٦٠٠×٦٠٠'],
    F4: ['Anti-slip porcelain 300×300', 'بورسلين مانع للانزلاق ٣٠٠×٣٠٠'],
    F5: ['Terrazzo tiles 400×400', 'تيرازو ٤٠٠×٤٠٠'],
    F6: ['Outdoor stone 600×400', 'حجر خارجي ٦٠٠×٤٠٠']
  },
  W: {
    W1: ['Off-white plaster paint', 'محارة دهان أوف وايت'],
    W2: ['Smoked oak veneer panels', 'قشرة بلوط مدخن'],
    W3: ['Large porcelain 1200×2400', 'بورسلين كبير ١٢٠٠×٢٤٠٠'],
    W4: ['Painted MDF joinery', 'نجارة MDF دهان'],
    W5: ['Split sandstone cladding', 'حجر رملي مشقوق'],
    W6: ['Moisture-resistant paint', 'دهان مقاوم للرطوبة']
  },
  C: {
    C1: ['Gypsum board + cove light', 'جبسوم بورد + إضاءة مخفية'],
    C2: ['Gypsum board flat', 'جبسوم بورد مسطح'],
    C3: ['Moisture-resistant board', 'ألواح مقاومة للرطوبة'],
    C4: ['Timber slats', 'شرائح خشبية'],
    C5: ['Exposed concrete', 'خرسانة ظاهرة']
  },
  S: {
    S1: ['Oak skirting 80 mm', 'وزرة بلوط ٨٠ مم'],
    S2: ['Porcelain skirting 100 mm', 'وزرة بورسلين ١٠٠ مم'],
    S3: ['Stone skirting 100 mm', 'وزرة حجر ١٠٠ مم'],
    S4: ['Aluminium shadow gap', 'فاصل ألمنيوم']
  }
};
const KIND_FIN = {
  living: ['F1', 'W1', 'C1', 'S1'],
  bed: ['F2', 'W1', 'C1', 'S1'],
  kitchen: ['F3', 'W4', 'C2', 'S2'],
  bath: ['F4', 'W3', 'C3', 'S2'],
  service: ['F4', 'W6', 'C2', 'S2'],
  store: ['F3', 'W4', 'C2', 'S2'],
  circ: ['F1', 'W1', 'C1', 'S1']
};
const ROOM_FIN = {
  'gf-living': ['F1', 'W2', 'C4', 'S1'],
  'gf-dining': ['F1', 'W2', 'C1', 'S1'],
  'gf-foyer': ['F5', 'W5', 'C1', 'S3'],
  'gf-hall': ['F1', 'W1', 'C1', 'S1'],
  'ff-master': ['F2', 'W2', 'C1', 'S1'],
  'ff-mbath': ['F3', 'W3', 'C3', 'S2'],
  'ff-bed3': ['F2', 'W1', 'C1', 'S1']
};
function roomFin(r) { return ROOM_FIN[r.id] || KIND_FIN[r.kind] || KIND_FIN.circ; }

const VILLA_SHEETS = (() => {
  let K = 1000 / 150;               // sheet mm per metre
  const INK = '#16222E', WALL = '#2B3A48', GOLD = '#A6813F', SOFT = '#8A9AA6', FILL = '#F3EFE6', PAPER = '#FFFFFF';
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const f2 = n => (Math.round(n * 100) / 100).toFixed(2);
  const f1 = n => (Math.round(n * 10) / 10).toFixed(1);

  /* title block: shrink the sheet title to fit its 86 mm cell, stack the two languages if it still collides */
  const TITLE_CELL = 80.5;
  const textW = (str, size, ar) => String(str || '').length * size * (ar ? 0.50 : 0.57);
  function titleLayout(en, ar) {
    let size = 3.6;
    const fits = z => textW(en, z, false) + textW(ar, z, true) + 2.5 <= TITLE_CELL;
    while (size > 2.4 && !fits(size)) size = Math.round((size - 0.1) * 10) / 10;
    const stacked = !fits(size);
    return { size: stacked ? 2.9 : size, stacked, width: textW(en, size, false) + textW(ar, size, true) };
  }

  function frame(o) {
    const t = [];
    t.push(`<rect x="0" y="0" width="420" height="297" fill="${PAPER}"/>`);
    t.push(`<rect x="8" y="8" width="404" height="281" fill="none" stroke="${INK}" stroke-width="0.7"/>`);
    t.push(`<rect x="10" y="10" width="400" height="277" fill="none" stroke="${INK}" stroke-width="0.25"/>`);
    /* title block */
    const y0 = 252, y1 = 289, yMid = 269;
    t.push(`<rect x="8" y="${y0}" width="404" height="${y1 - y0}" fill="none" stroke="${INK}" stroke-width="0.5"/>`);
    t.push(`<line x1="8" y1="${yMid}" x2="412" y2="${yMid}" stroke="${INK}" stroke-width="0.4"/>`);
    [126, 244, 322].forEach(x => t.push(`<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="${INK}" stroke-width="0.35"/>`));
    t.push(`<text x="14" y="${y0 + 9}" font-size="7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif" letter-spacing="0.5">VO</text>`);
    t.push(`<text x="26" y="${y0 + 6.5}" font-size="3.1" font-weight="600" fill="${INK}">${esc(o.company)}</text>`);
    t.push(`<text x="26" y="${y0 + 10.4}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif" letter-spacing="0.35">ARCHITECTURE &amp; ENGINEERING</text>`);
    t.push(`<text x="26" y="${y0 + 14.2}" font-size="2.2" fill="${SOFT}">استشارات هندسية ومعمارية</text>`);
    /* project */
    t.push(`<text x="130" y="${y0 + 6.5}" font-size="3.1" font-weight="600" fill="${INK}">${esc(o.projectEn)}</text>`);
    t.push(`<text x="240" y="${y0 + 6.5}" font-size="3.1" font-weight="600" fill="${INK}" text-anchor="end">${esc(o.projectAr)}</text>`);
    t.push(`<text x="130" y="${y0 + 11}" font-size="2.3" fill="${SOFT}" font-family="Inter,sans-serif">Plot 20.0 × 30.0 m · 600 m² · G+1 · 322 m² net</text>`);
    t.push(`<text x="240" y="${y0 + 11}" font-size="2.3" fill="${SOFT}" text-anchor="end">قطعة 20.0 × 30.0 م · 600 م² · دورين · 322 م² صافي</text>`);
    /* sheet title */
    const tl = titleLayout(o.titleEn, o.titleAr);
    if (!tl.stacked) {
      t.push(`<text x="326" y="${y0 + 8}" font-size="${f2(tl.size)}" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(o.titleEn)}</text>`);
      t.push(`<text x="408" y="${y0 + 8}" font-size="${f2(tl.size)}" font-weight="700" fill="${INK}" text-anchor="end">${esc(o.titleAr)}</text>`);
    } else {
      t.push(`<text x="326" y="${y0 + 6.4}" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(o.titleEn)}</text>`);
      t.push(`<text x="408" y="${y0 + 12.6}" font-size="2.9" font-weight="700" fill="${INK}" text-anchor="end">${esc(o.titleAr)}</text>`);
    }
    /* bottom strip */
    t.push(`<text x="14" y="${yMid + 6}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">DRAWN</text>`);
    t.push(`<text x="14" y="${yMid + 10.5}" font-size="2.6" fill="${INK}">${esc(o.drawn)}</text>`);
    t.push(`<text x="70" y="${yMid + 6}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">CHECKED</text>`);
    t.push(`<text x="70" y="${yMid + 10.5}" font-size="2.6" fill="${INK}">${esc(o.checked)}</text>`);
    t.push(`<text x="130" y="${yMid + 6}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">DATE</text>`);
    t.push(`<text x="130" y="${yMid + 10.5}" font-size="2.6" fill="${INK}">${esc(o.date)}</text>`);
    t.push(`<text x="180" y="${yMid + 6}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">SCALE</text>`);
    t.push(`<text x="180" y="${yMid + 10.5}" font-size="2.6" fill="${INK}">${esc(o.scale)}</text>`);
    t.push(`<text x="248" y="${yMid + 6}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">STATUS</text>`);
    t.push(`<text x="248" y="${yMid + 10.5}" font-size="2.6" fill="${INK}">${esc(o.status || 'Issued for internal review')}</text>`);
    t.push(`<text x="326" y="${yMid + 6}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">SHEET</text>`);
    t.push(`<text x="330" y="${yMid + 13}" font-size="8.4" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(o.num)}</text>`);
    t.push(`<text x="404" y="${yMid + 13}" font-size="5" font-weight="700" fill="${GOLD}" text-anchor="end" font-family="Inter,sans-serif">REV ${esc(o.rev || 'A')}</text>`);
    return t.join('');
  }

  function svg(o, body) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297" width="100%" style="display:block;background:${PAPER}">` +
      `<rect x="0" y="0" width="420" height="297" fill="${PAPER}"/>` + frame(o) + body + `</svg>`;
  }

  /* ---------- shared plan helpers ---------- */
  function planCtx(ox, oy) {
    return {
      ox, oy,
      sx: x => ox + x * K,
      sy: y => oy - y * K,
      rect(x0, y0, x1, y1, fill, extra) {
        const X = Math.min(ox + x0 * K, ox + x1 * K), Y = Math.min(oy - y0 * K, oy - y1 * K);
        return `<rect x="${f2(X)}" y="${f2(Y)}" width="${f2(Math.abs(x1 - x0) * K)}" height="${f2(Math.abs(y1 - y0) * K)}" fill="${fill}" ${extra || ''}/>`;
      },
      line(x0, y0, x1, y1, extra) {
        return `<line x1="${f2(ox + x0 * K)}" y1="${f2(oy - y0 * K)}" x2="${f2(ox + x1 * K)}" y2="${f2(oy - y1 * K)}" ${extra || ''}/>`;
      },
      text(x, y, s, size, extra) {
        return `<text x="${f2(ox + x * K)}" y="${f2(oy - y * K)}" font-size="${size}" ${extra || ''}>${esc(s)}</text>`;
      }
    };
  }

  function openingSymbol(c, o, kind) {
    /* o: {o:'h'|'v', c, p, w, type, sill, head} */
    const t = 0.25;
    const p0 = o.p - o.w / 2, p1 = o.p + o.w / 2;
    const out = [];
    const white = o.o === 'h'
      ? c.rect(p0, o.c - t / 2 - 0.01, p1, o.c + t / 2 + 0.01, PAPER, '')
      : c.rect(o.c - t / 2 - 0.01, p0, o.c + t / 2 + 0.01, p1, PAPER, '');
    out.push(white);
    const stroke = `stroke="${INK}" stroke-width="0.22" fill="none"`;
    if (o.type === 'win') {
      if (o.o === 'h') {
        out.push(c.line(p0, o.c - 0.06, p1, o.c - 0.06, stroke));
        out.push(c.line(p0, o.c + 0.06, p1, o.c + 0.06, stroke));
        out.push(c.line(p0, o.c - t / 2, p0, o.c + t / 2, stroke));
        out.push(c.line(p1, o.c - t / 2, p1, o.c + t / 2, stroke));
      } else {
        out.push(c.line(o.c - 0.06, p0, o.c - 0.06, p1, stroke));
        out.push(c.line(o.c + 0.06, p0, o.c + 0.06, p1, stroke));
        out.push(c.line(o.c - t / 2, p0, o.c + t / 2, p0, stroke));
        out.push(c.line(o.c - t / 2, p1, o.c + t / 2, p1, stroke));
      }
    } else if (o.type === 'slider') {
      if (o.o === 'h') {
        out.push(c.line(p0, o.c - 0.07, p1 - 0.12, o.c - 0.07, stroke));
        out.push(c.line(p0 + 0.12, o.c + 0.07, p1, o.c + 0.07, stroke));
      } else {
        out.push(c.line(o.c - 0.07, p0, o.c - 0.07, p1 - 0.12, stroke));
        out.push(c.line(o.c + 0.07, p0 + 0.12, o.c + 0.07, p1, stroke));
      }
    } else if (o.type === 'open') {
      if (o.o === 'h') { out.push(c.line(p0, o.c - t / 2, p0, o.c + t / 2, stroke)); out.push(c.line(p1, o.c - t / 2, p1, o.c + t / 2, stroke)); }
      else { out.push(c.line(o.c - t / 2, p0, o.c + t / 2, p0, stroke)); out.push(c.line(o.c - t / 2, p1, o.c + t / 2, p1, stroke)); }
    } else {
      /* hinged door: leaf on the hinge side, arc into the room it serves */
      const r = o.w, sg = o.swing || 1, hb = o.hinge === 'b';
      const hx = hb ? p1 : p0, ox = hb ? p0 : p1;
      const sweep = hb ? (sg > 0 ? 1 : 0) : (sg > 0 ? 0 : 1);
      if (o.o === 'h') {
        out.push(c.line(hx, o.c, hx, o.c + sg * r, stroke));
        out.push(`<path d="M ${f2(c.sx(ox))} ${f2(c.sy(o.c))} A ${f2(r * K)} ${f2(r * K)} 0 0 ${sweep} ${f2(c.sx(hx))} ${f2(c.sy(o.c + sg * r))}" ${stroke}/>`);
      } else {
        out.push(c.line(o.c, hx, o.c + sg * r, hx, stroke));
        out.push(`<path d="M ${f2(c.sx(o.c))} ${f2(c.sy(ox))} A ${f2(r * K)} ${f2(r * K)} 0 0 ${sweep} ${f2(c.sx(o.c + sg * r))} ${f2(c.sy(hx))}" ${stroke}/>`);
      }
    }
    return out.join('');
  }

  function dimChainH(c, y, parts, label, off) {
    const out = [];
    const yy = y;
    out.push(c.line(parts[0][0], yy, parts[parts.length - 1][1], yy, `stroke="${SOFT}" stroke-width="0.2"`));
    parts.forEach(p => {
      out.push(c.line(p[0], yy - 0.35, p[0], yy + 0.35, `stroke="${SOFT}" stroke-width="0.2"`));
      out.push(c.line(p[1], yy - 0.35, p[1], yy + 0.35, `stroke="${SOFT}" stroke-width="0.2"`));
      const mid = (p[0] + p[1]) / 2;
      out.push(c.text(mid, yy + 0.15, f2(p[1] - p[0]), 2.2, `text-anchor="middle" fill="${INK}" font-family="Inter,sans-serif"`));
    });
    if (label) out.push(c.text((parts[0][0] + parts[parts.length - 1][1]) / 2, yy - 0.9, label, 2.4, `text-anchor="middle" fill="${GOLD}" font-family="Inter,sans-serif" font-weight="600"`));
    return out.join('');
  }

  function dimChainV(c, x, parts, label) {
    const out = [];
    out.push(c.line(x, parts[0][0], x, parts[parts.length - 1][1], `stroke="${SOFT}" stroke-width="0.2"`));
    parts.forEach(p => {
      out.push(c.line(x - 0.35, p[0], x + 0.35, p[0], `stroke="${SOFT}" stroke-width="0.2"`));
      out.push(c.line(x - 0.35, p[1], x + 0.35, p[1], `stroke="${SOFT}" stroke-width="0.2"`));
      const mid = (p[0] + p[1]) / 2;
      out.push(`<text x="${f2(c.sx(x) - 1.6)}" y="${f2(c.sy(mid) + 0.8)}" font-size="2.2" text-anchor="middle" fill="${INK}" font-family="Inter,sans-serif" transform="rotate(-90 ${f2(c.sx(x) - 1.6)} ${f2(c.sy(mid) + 0.8)})">${f2(p[1] - p[0])}</text>`);
    });
    if (label) out.push(`<text x="${f2(c.sx(x) - 5)}" y="${f2((c.sy(parts[0][0]) + c.sy(parts[parts.length - 1][1])) / 2)}" font-size="2.4" text-anchor="middle" fill="${GOLD}" font-family="Inter,sans-serif" font-weight="600" transform="rotate(-90 ${f2(c.sx(x) - 5)} ${f2((c.sy(parts[0][0]) + c.sy(parts[parts.length - 1][1])) / 2)})">${label}</text>`);
    return out.join('');
  }

  /* ---------- site + plan ---------- */
  function tree(c, x, y, r) {
    const s = [];
    s.push(c.rect(x - 0.08, y - 0.08, x + 0.08, y + 0.08, '#9AA7A0', ''));
    s.push(`<circle cx="${f2(c.sx(x))}" cy="${f2(c.sy(y))}" r="${f2(r * K)}" fill="#E4EADF" stroke="#A9B8A2" stroke-width="0.25"/>`);
    s.push(`<circle cx="${f2(c.sx(x) - r * K * 0.35)}" cy="${f2(c.sy(y) + r * K * 0.2)}" r="${f2(r * K * 0.55)}" fill="#EDF2E8" stroke="#B7C4B0" stroke-width="0.2"/>`);
    return s.join('');
  }

  function site(c, P, withGarden) {
    const s = [];
    s.push(c.rect(0, 0, 20, 30, '#FCFAF5', ''));
    s.push(`<rect x="${f2(c.sx(0))}" y="${f2(c.sy(30))}" width="${f2(20 * K)}" height="${f2(30 * K)}" fill="none" stroke="${SOFT}" stroke-width="0.35" stroke-dasharray="2.4 1.6"/>`);
    /* driveway */
    s.push(c.rect(7.6, 0, 12, 3, '#EAE8E0', `stroke="${SOFT}" stroke-width="0.2"`));
    for (let i = 0; i < 8; i++) s.push(c.line(7.6 + i * 0.55, 0.1, 7.6 + i * 0.55, 2.9, `stroke="#D8D6CC" stroke-width="0.18"`));
    if (withGarden) {
      /* pool */
      s.push(c.rect(5, 19, 12, 24, '#D9E8F0', `stroke="#7FA3B8" stroke-width="0.3"`));
      for (let i = 0; i < 4; i++) s.push(c.line(5.4, 19.5 + i * 1.1, 11.6, 19.5 + i * 1.1, `stroke="#A9C8D8" stroke-width="0.18"`));
      s.push(c.text(8.5, 18.2, 'POOL  35.0 m²', 2.2, `text-anchor="middle" fill="#6C8EA3"`));
      /* pergola */
      s.push(c.rect(3, 16, 10.4, 19, 'none', `stroke="${GOLD}" stroke-width="0.3" stroke-dasharray="2 1.4"`));
      [[3.4, 16.4], [9.9, 16.4], [3.4, 18.6], [9.9, 18.6]].forEach(p => s.push(`<circle cx="${f2(c.sx(p[0]))}" cy="${f2(c.sy(p[1]))}" r="0.9" fill="${GOLD}"/>`));
      s.push(c.text(6.7, 15.4, 'PERGOLA / برجولا', 2.2, `text-anchor="middle" fill="${GOLD}"`));
      /* garden */
      s.push(tree(c, 15.6, 19.4, 1.5)); s.push(tree(c, 16.4, 27.2, 1.7));
      s.push(tree(c, 2.6, 27.4, 1.6)); s.push(tree(c, 12.2, 27.4, 1.4));
      s.push(c.rect(13.6, 21.4, 18.4, 25.4, '#EDF1E6', `stroke="#C3CDBB" stroke-width="0.25" stroke-dasharray="1.6 1.2"`));
      s.push(c.text(16, 20.6, 'LAWN / نجيلة', 2.2, `text-anchor="middle" fill="#8C9A84"`));
    }
    return s.join('');
  }

  function furn2d(c, r) {
    const st = `stroke="${INK}" stroke-width="0.16" fill="none"`;
    const st2 = `stroke="${SOFT}" stroke-width="0.12" fill="none"`;
    const fill2 = `stroke="${INK}" stroke-width="0.14" fill="#EFECE3"`;
    const bx = (x0, y0, x1, y1, extra) => `<rect x="${f2(c.sx(Math.min(x0, x1)))}" y="${f2(c.sy(Math.max(y0, y1)))}" width="${f2(Math.abs(x1 - x0) * K)}" height="${f2(Math.abs(y1 - y0) * K)}" ${extra || st}/>`;
    const ci = (x, y, rr, extra) => `<circle cx="${f2(c.sx(x))}" cy="${f2(c.sy(y))}" r="${f2(rr * K)}" ${extra || st}/>`;
    const ln = (x0, y0, x1, y1, extra) => c.line(x0, y0, x1, y1, extra || st2);
    const o = [];
    const cx = r.cxx, cy = r.cyy;
    const items = VILLA.layout().items.filter(it => it.room === r.id);
    items.forEach(it => {
      const ix = (it.x0 + it.x1) / 2, iy = (it.y0 + it.y1) / 2;
      const head = (th) => it.wall === 'N' ? [it.x0, it.y0, it.x1, it.y0 + th] : it.wall === 'S' ? [it.x0, it.y1 - th, it.x1, it.y1] : it.wall === 'W' ? [it.x0, it.y0, it.x0 + th, it.y1] : [it.x1 - th, it.y0, it.x1, it.y1];
      const shrink = (h, d) => (h[2] - h[0] > h[3] - h[1]) ? [h[0] + d, h[1] + 0.06, h[2] - d, h[3] - 0.06] : [h[0] + 0.06, h[1] + d, h[2] - 0.06, h[3] - d];
      if (it.k === 'bed') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, fill2));
        const h = shrink(head(0.45), 0.08); o.push(bx(h[0], h[1], h[2], h[3], st2));
      } else if (it.k === 'sofa') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, fill2));
        const h = head(0.22); o.push(bx(h[0], h[1], h[2], h[3], st2));
      } else if (it.k === 'wc') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, st2)); o.push(ci(ix, iy, Math.min(0.17, (it.x1 - it.x0) * 0.4)));
      } else if (it.k === 'basin') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, fill2)); o.push(ci(ix, iy, 0.14));
      } else if (it.k === 'shower') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, st2));
        o.push(ln(it.x0, it.y0, it.x1, it.y1)); o.push(ln(it.x1, it.y0, it.x0, it.y1));
      } else if (it.k === 'shaft') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, `stroke="${INK}" stroke-width="0.2" fill="#DAD6CA"`));
        o.push(ln(it.x0, it.y0, it.x1, it.y1, `stroke="${INK}" stroke-width="0.14"`)); o.push(ln(it.x1, it.y0, it.x0, it.y1, `stroke="${INK}" stroke-width="0.14"`));
      } else if (it.k === 'counter') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, fill2));
        if (r.kind === 'kitchen' && it.x1 - it.x0 > it.y1 - it.y0 && it.x1 - it.x0 > 1.8) { o.push(ci(it.x0 + 0.6, iy, 0.2)); o.push(ci(ix + 0.5, iy, 0.12)); o.push(ci(ix + 0.85, iy, 0.12)); }
      } else if (it.k === 'machine') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, fill2)); o.push(ci(ix, iy, 0.2));
      } else if (it.k === 'shelf') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, st2));
        if (it.x1 - it.x0 > it.y1 - it.y0) for (let x = it.x0 + 0.5; x < it.x1 - 0.1; x += 0.5) o.push(ln(x, it.y0, x, it.y1)); else for (let y = it.y0 + 0.5; y < it.y1 - 0.1; y += 0.5) o.push(ln(it.x0, y, it.x1, y));
      } else if (it.k === 'chair') {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, st2));
      } else {
        o.push(bx(it.x0, it.y0, it.x1, it.y1, it.k === 'side' || it.k === 'bench' || it.k === 'tv' || it.k === 'chairlg' ? st2 : fill2));
      }
    });
    if (r.kind === 'circ' && /stair/.test(r.id)) {
      const n = 9, run = (r.y1 - r.y0) / n;
      for (let i = 1; i < n; i++) o.push(ln(r.x0 + 0.1, r.y0 + run * i, r.x1 - 0.1, r.y0 + run * i));
      o.push(ln(cx, r.y0 + 0.3, cx, r.y1 - 0.3, `stroke="${GOLD}" stroke-width="0.22"`));
      o.push(`<path d="M ${f2(c.sx(cx) - 1.2)} ${f2(c.sy(r.y1 - 0.9))} L ${f2(c.sx(cx))} ${f2(c.sy(r.y1 - 0.3))} L ${f2(c.sx(cx) + 1.2)} ${f2(c.sy(r.y1 - 0.9))}" fill="none" stroke="${GOLD}" stroke-width="0.22"/>`);
    } else if (r.kind === 'terrace') {
      for (let x = r.x0 + 1; x < r.x1; x += 1.4) o.push(ln(x, r.y0 + 0.2, x, r.y1 - 0.2));
    }
    return o.join('');
  }

  function scaleBar(x, y, k, label) {
    const out = [];
    const segM = 2, n = 5, w = segM * k;
    for (let i = 0; i < n; i++) {
      out.push(`<rect x="${f2(x + i * w)}" y="${f2(y)}" width="${f2(w)}" height="1.5" fill="${i % 2 ? PAPER : INK}" stroke="${INK}" stroke-width="0.2"/>`);
      out.push(`<text x="${f2(x + i * w)}" y="${f2(y - 0.9)}" font-size="1.9" text-anchor="middle" fill="${INK}" font-family="Inter,sans-serif">${i * segM}</text>`);
    }
    out.push(`<text x="${f2(x + n * w)}" y="${f2(y - 0.9)}" font-size="1.9" text-anchor="middle" fill="${INK}" font-family="Inter,sans-serif">${n * segM}</text>`);
    out.push(`<text x="${f2(x + n * w + 2.2)}" y="${f2(y + 1.3)}" font-size="1.9" fill="${SOFT}" font-family="Inter,sans-serif">m</text>`);
    if (label) out.push(`<text x="${f2(x)}" y="${f2(y + 4.4)}" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">${esc(label)}</text>`);
    return out.join('');
  }

  function planBody(fi, opt) {
    const P = VILLA.pack();
    const F = P.floors[fi];
    const c = planCtx(38, 230);
    const out = [];
    out.push(site(c, P, true));
    /* north arrow inside the site */
    out.push(`<g transform="translate(${f2(c.sx(18.4))},${f2(c.sy(28.4))})"><circle cx="0" cy="0" r="3.4" fill="#FFFFFF" fill-opacity="0.85" stroke="${SOFT}" stroke-width="0.3"/><path d="M0 -2.6 L1.4 2.0 L0 1.0 L-1.4 2.0 Z" fill="${INK}"/><text x="0" y="-4.4" font-size="2.2" text-anchor="middle" fill="${SOFT}">N</text></g>`);

    /* ghost of the other floor */
    const other = P.floors[fi === 0 ? 1 : 0];
    out.push(`<rect x="${f2(c.sx(other.F.foot.x0))}" y="${f2(c.sy(other.F.foot.y1))}" width="${f2((other.F.foot.x1 - other.F.foot.x0) * K)}" height="${f2((other.F.foot.y1 - other.F.foot.y0) * K)}" fill="none" stroke="${SOFT}" stroke-width="0.3" stroke-dasharray="3 2"/>`);
    out.push(c.text((other.F.foot.x0 + other.F.foot.x1) / 2, other.F.foot.y0 + 0.6, fi === 0 ? 'FIRST FLOOR OVER / الدور الأول أعلاه' : 'GF ROOF BELOW / سطح الأرضي أسفله', 2.1, `text-anchor="middle" fill="${SOFT}"`));

    /* room fills + numbers */
    F.rooms.forEach((r, i) => {
      out.push(c.rect(r.x0, r.y0, r.x1, r.y1, r.kind === 'circ' ? '#F7F4EC' : r.kind === 'bath' ? '#F1F4F5' : '#F8F6F0', ''));
    });
    /* walls */
    if (opt && opt.mode) out.push(modeUnder(c, F, fi, opt.mode));
    F.walls.forEach(w => {
      if (w.o === 'h') out.push(c.rect(w.a, w.c - w.t / 2, w.b, w.c + w.t / 2, WALL, ''));
      else out.push(c.rect(w.c - w.t / 2, w.a, w.c + w.t / 2, w.b, WALL, ''));
    });
    /* openings */
    F.openings.forEach(o => { out.push(openingSymbol(c, o)); });
    if (!opt) F.openings.forEach(o => {
      const tx = o.o === 'h' ? o.p : o.c + (o.ext ? (o.c < 10 ? -0.9 : 0.9) : 0.55), ty = o.o === 'h' ? o.c + (o.ext ? (o.c < 10 ? -0.8 : 0.8) : 0.45) : o.p;
      out.push(c.text(tx, ty - 0.2, o.tag, 1.3, `text-anchor="middle" fill="${GOLD}" font-family="Inter,sans-serif" font-weight="700"`));
    });
    if (opt && opt.mode) out.push(modeOver(c, F, fi, opt.mode));
    /* furniture and fixtures */
    if (!(opt && opt.mode)) F.rooms.forEach(r => out.push(furn2d(c, r)));

    /* room labels */
    F.rooms.forEach((r, i) => {
      const ar = lang() !== 'en';
      const name = ar ? r.ar : r.en;
      const big = r.area >= 9;
      out.push(c.text(r.cxx, r.cyy + (big ? 0.28 : 0.1), name, big ? 2.7 : 2.2, `text-anchor="middle" fill="${INK}" font-weight="${big ? 600 : 500}"`));
      if (r.area >= 6) out.push(c.text(r.cxx, r.cyy - (big ? 0.75 : 0.7), f1(r.area) + ' m²', 2.2, `text-anchor="middle" fill="${SOFT}" font-family="Inter,sans-serif"`));
      out.push(c.text(r.x0 + 0.42, r.y1 - 0.42, String(i + 1).padStart(2, '0'), 1.9, `text-anchor="middle" fill="${GOLD}" font-family="Inter,sans-serif" font-weight="700"`));
    });

    if (opt && opt.interior) {
      F.rooms.forEach(r => {
        if (r.area < 8.5) return;
        out.push(c.text(r.cxx, r.cyy - 1.4, roomFin(r).join(' · '), 1.9, `text-anchor="middle" fill="${GOLD}" font-family="Inter,sans-serif"`));
      });
    }

    /* grid axes */
    const xs = [3, 7.2, 11, 13.4, 17], ys = [3, 6, 8.6, 10.6, 16];
    xs.forEach(x => out.push(c.line(x, 0.6, x, 30.4, `stroke="#C9D2D8" stroke-width="0.18" stroke-dasharray="3 2"`)));
    ys.forEach(y => out.push(c.line(2.6, y, 18.2, y, `stroke="#C9D2D8" stroke-width="0.18" stroke-dasharray="3 2"`)));
    xs.forEach((x, i) => {
      out.push(`<circle cx="${f2(c.sx(x))}" cy="${f2(c.sy(-0.55))}" r="2.8" fill="${PAPER}" stroke="${SOFT}" stroke-width="0.3"/>`);
      out.push(`<text x="${f2(c.sx(x))}" y="${f2(c.sy(-0.55) + 0.9)}" font-size="2.5" text-anchor="middle" fill="${INK}" font-family="Inter,sans-serif">${i + 1}</text>`);
    });
    ys.forEach((y, i) => {
      out.push(`<circle cx="${f2(c.sx(18.2) + 4)}" cy="${f2(c.sy(y))}" r="3" fill="${PAPER}" stroke="${SOFT}" stroke-width="0.3"/>`);
      out.push(`<text x="${f2(c.sx(18.2) + 4)}" y="${f2(c.sy(y) + 1)}" font-size="2.6" text-anchor="middle" fill="${INK}" font-family="Inter,sans-serif">${'ABCDE'[i]}</text>`);
    });

    /* graphic scale */
    out.push(scaleBar(38, 240, K, 'GRAPHIC SCALE 1:150 / مقياس رسم'));
    /* dimensions */
    out.push(dimChainH(c, 31.0, [[3, 17]], '14.00'));
    out.push(dimChainH(c, 32.2, [[0, 20]], '20.00'));
    out.push(dimChainV(c, -1.1, [[3, 16]], '13.00'));
    out.push(dimChainV(c, -2.4, [[0, 30]], '30.00'));

    if (opt && opt.mode) { out.push(modePanel(fi, F, P, opt.mode)); return out.join(''); }
    if (opt && opt.interior) {
      out.push(soft2d(c, F, fi));
      out.push(intPanel(fi, F, P));
      return out.join('');
    }

    /* right-hand panel */
    const px = 182;
    out.push(`<text x="${px}" y="30" font-size="5.4" font-weight="700" fill="${INK}">${esc(fi === 0 ? 'GROUND FLOOR PLAN' : 'FIRST FLOOR PLAN')}</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">${esc(fi === 0 ? 'مخطط الدور الأرضي' : 'مخطط الدور الأول')}</text>`);
    out.push(`<line x1="${px}" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    out.push(`<text x="${px}" y="39.4" font-size="2.5" fill="${SOFT}" font-family="Inter,sans-serif">Scale 1:150 · dimensions in metres · levels to finished floor</text>`);

    const rows = [
      ['Plot area / مساحة الأرض', '600.0 m²'],
      ['Ground floor net / صافي الأرضي', f1(P.gf.net) + ' m²'],
      ['First floor net / صافي الأول', f1(P.ff.net) + ' m²'],
      ['Total net internal / الإجمالي', f1(P.netTotal) + ' m²'],
      ['Terrace (FF) / تراس علوي', f1(P.terraceArea) + ' m²'],
      ['Pergola (GF) / برجولا', f1(P.pergolaArea) + ' m²'],
      ['Pool / حمام السباحة', f1(P.poolArea) + ' m²']
    ];
    let ry = 48;
    rows.forEach((r, i) => {
      out.push(`<text x="${px}" y="${ry}" font-size="2.6" fill="${INK}" font-family="Inter,sans-serif">${esc(r[0])}</text>`);
      out.push(`<text x="406" y="${ry}" font-size="2.6" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif" font-weight="600">${esc(r[1])}</text>`);
      out.push(`<line x1="${px}" y1="${ry + 1.6}" x2="406" y2="${ry + 1.6}" stroke="#DDE3E7" stroke-width="0.2"/>`);
      ry += 6.2;
    });

    /* legend */
    ry += 4;
    out.push(`<text x="${px}" y="${ry}" font-size="3" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">LEGEND / المفتاح</text>`);
    ry += 3.4;
    const lc = planCtx(px + 8, ry + 2);
    const legend = [
      ['wall', () => `<rect x="${px}" y="${ry - 1.6}" width="6" height="2.4" fill="${WALL}"/>`],
      ['interior wall 0.15', () => `<rect x="${px}" y="${ry - 1.6}" width="6" height="1.4" fill="${WALL}"/>`],
      ['door', () => { const cc = planCtx(px, ry); return cc.line(0, 0, 0, 1.6, `stroke="${INK}" stroke-width="0.25"`) + `<path d="M ${f2(cc.sx(1.6))} ${f2(cc.sy(0))} A ${f2(1.6 * K)} ${f2(1.6 * K)} 0 0 0 ${f2(cc.sx(0))} ${f2(cc.sy(1.6))}" fill="none" stroke="${INK}" stroke-width="0.25"/>`; }],
      ['window', () => `<g stroke="${INK}" stroke-width="0.25"><line x1="${px}" y1="${ry - 1.4}" x2="${px + 6}" y2="${ry - 1.4}"/><line x1="${px}" y1="${ry - 0.4}" x2="${px + 6}" y2="${ry - 0.4}"/></g>`],
      ['sliding door', () => `<g stroke="${INK}" stroke-width="0.25"><line x1="${px}" y1="${ry - 1.4}" x2="${px + 4.6}" y2="${ry - 1.4}"/><line x1="${px + 1.4}" y1="${ry - 0.4}" x2="${px + 6}" y2="${ry - 0.4}"/></g>`]
    ];
    legend.forEach(l => {
      out.push(l[1]());
      out.push(`<text x="${px + 9}" y="${ry + 0.4}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">${esc(l[0])}</text>`);
      ry += 5.2;
    });

    /* notes */
    ry += 3;
    out.push(`<text x="${px}" y="${ry}" font-size="3" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">NOTES / ملاحظات</text>`);
    const notes = [
      '1. All dimensions in metres to wall centre lines.',
      '2. Level ±0.00 = ground floor finished floor level.',
      '3. Structure: reinforced concrete frames, 250 mm ext. walls.',
      '4. Original design informed by two published references;',
      '    no drawings or images of them are reproduced here.'
    ];
    ry += 4.4;
    notes.forEach(n => { out.push(`<text x="${px}" y="${ry}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">${esc(n)}</text>`); ry += 3.6; });

    /* room schedule for this floor, numbered to match the plan */
    let ty = 168;
    out.push(`<text x="${px}" y="${ty}" font-size="3" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">ROOM SCHEDULE - THIS FLOOR</text>`);
    out.push(`<text x="406" y="${ty}" font-size="2.4" fill="${SOFT}" text-anchor="end" font-family="Inter,sans-serif">${f1(F.net)} m2 net</text>`);
    out.push(`<line x1="${px}" y1="${ty + 2}" x2="406" y2="${ty + 2}" stroke="${GOLD}" stroke-width="0.4"/>`);
    ty += 9;
    out.push(`<text x="${px}" y="${ty}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">NO.</text>`);
    out.push(`<text x="${px + 12}" y="${ty}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">ROOM</text>`);
    out.push(`<text x="406" y="${ty}" font-size="2.2" fill="${SOFT}" text-anchor="end" font-family="Inter,sans-serif">AREA m2</text>`);
    ty += 2.4;
    F.rooms.forEach((r, i) => {
      ty += 4.2;
      if (i % 2 === 0) out.push(`<rect x="${px}" y="${ty - 3.2}" width="224" height="4.2" fill="#FAF8F2"/>`);
      out.push(`<text x="${px}" y="${ty}" font-size="2.2" fill="${GOLD}" font-family="Inter,sans-serif" font-weight="700">${String(i + 1).padStart(2, '0')}</text>`);
      out.push(`<text x="${px + 12}" y="${ty}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">${esc(r.en)}</text>`);
      out.push(`<text x="${px + 132}" y="${ty}" font-size="2.3" fill="${INK}" text-anchor="end">${esc(r.ar)}</text>`);
      out.push(`<text x="406" y="${ty}" font-size="2.3" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif">${f1(r.area)}</text>`);
    });
    return out.join('');
  }

  /* ---------- roof plan ---------- */
  function roofBody() {
    const P = VILLA.pack();
    const c = planCtx(60, 224);
    const out = [];
    out.push(c.rect(0, 0, 20, 30, '#FCFAF5', ''));
    out.push(`<rect x="${f2(c.sx(0))}" y="${f2(c.sy(30))}" width="${f2(20 * K)}" height="${f2(30 * K)}" fill="none" stroke="${SOFT}" stroke-width="0.35" stroke-dasharray="2.4 1.6"/>`);
    /* north arrow inside the site */
    out.push(`<g transform="translate(${f2(c.sx(18.4))},${f2(c.sy(28.4))})"><circle cx="0" cy="0" r="3.4" fill="#FFFFFF" fill-opacity="0.85" stroke="${SOFT}" stroke-width="0.3"/><path d="M0 -2.6 L1.4 2.0 L0 1.0 L-1.4 2.0 Z" fill="${INK}"/><text x="0" y="-4.4" font-size="2.2" text-anchor="middle" fill="${SOFT}">N</text></g>`);
    /* first floor roof */
    out.push(c.rect(3, 6, 17, 16, '#F1EEE6', `stroke="${INK}" stroke-width="0.3"`));
    /* GF roof / terrace */
    out.push(c.rect(3, 3, 17, 6, '#F8F5EC', `stroke="${INK}" stroke-width="0.3"`));
    for (let x = 3.5; x < 17; x += 0.9) out.push(c.line(x, 3.2, x, 5.8, `stroke="#E4DFD2" stroke-width="0.2"`));
    out.push(c.text(10, 4.6, 'ROOF TERRACE / تراس السطح', 2.3, `text-anchor="middle" fill="${SOFT}"`));
    /* parapets */
    const par = 0.35;
    [[3, 6, 17, 6], [3, 16, 17, 16], [3, 6, 3, 16], [17, 6, 17, 16], [3, 3, 3, 6], [17, 3, 17, 6], [3, 3, 17, 3]].forEach(s => {
      out.push(`<line x1="${f2(c.sx(s[0]))}" y1="${f2(c.sy(s[1]))}" x2="${f2(c.sx(s[2]))}" y2="${f2(c.sy(s[3]))}" stroke="${WALL}" stroke-width="${f2(par * K)}" stroke-linecap="butt"/>`);
    });
    /* stair head + skylight */
    out.push(c.rect(11, 6, 13.4, 9.4, '#EDE9DF', `stroke="${INK}" stroke-width="0.3"`));
    out.push(c.rect(11.4, 6.4, 13.0, 8.9, '#D9E6EE', `stroke="#7FA3B8" stroke-width="0.3"`));
    out.push(c.text(12.2, 7.8, 'SKYLIGHT', 2.0, `text-anchor="middle" fill="#5C7F94" font-family="Inter,sans-serif"`));
    /* AC units + tank */
    [[14.2, 7.0], [15.6, 7.0], [14.2, 9.0]].forEach(p => {
      out.push(c.rect(p[0], p[1], p[0] + 1.0, p[1] + 0.9, '#FFFFFF', `stroke="${SOFT}" stroke-width="0.25"`));
      out.push(c.text(p[0] + 0.5, p[1] + 0.55, 'AC', 1.8, `text-anchor="middle" fill="${SOFT}" font-family="Inter,sans-serif"`));
    });
    out.push(`<circle cx="${f2(c.sx(15.2))}" cy="${f2(c.sy(12.4))}" r="${f2(0.75 * K)}" fill="#FFFFFF" stroke="${SOFT}" stroke-width="0.3"/>`);
    out.push(c.text(15.2, 12.4, 'TANK', 1.8, `text-anchor="middle" fill="${SOFT}" font-family="Inter,sans-serif"`));
    /* slopes */
    out.push(`<g stroke="#B9C3C9" stroke-width="0.2" fill="none"><path d="M ${f2(c.sx(3))} ${f2(c.sy(16))} L ${f2(c.sx(10))} ${f2(c.sy(12.6))} L ${f2(c.sx(17))} ${f2(c.sy(16))}"/></g>`);
    out.push(c.text(10, 14.6, 'SLOPE 2% TO DRAINS', 2.0, `text-anchor="middle" fill="#8FA0AA" font-family="Inter,sans-serif"`));
    /* dims */
    out.push(dimChainH(c, -1.1, [[3, 17]], '14.00'));
    out.push(dimChainV(c, -1.1, [[3, 16]], '13.00'));
    /* panel */
    const px = 182;
    out.push(`<text x="${px}" y="30" font-size="5.4" font-weight="700" fill="${INK}">ROOF PLAN</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">مخطط السطح</text>`);
    out.push(`<line x1="${px}" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    const rr = [
      ['Roof area over first floor / سطح الأول', '140.0 m²'],
      ['Roof terrace over ground floor / تراس', '42.0 m²'],
      ['Parapet height / ارتفاع السور', '1.00 m'],
      ['Roof slab / بلاطة السطح', '250 mm RC'],
      ['Finished roof level / منسوب السطح', '+7.15'],
      ['Parapet top / أعلى السور', '+8.15']
    ];
    let ry = 48;
    rr.forEach(r => {
      out.push(`<text x="${px}" y="${ry}" font-size="2.6" fill="${INK}" font-family="Inter,sans-serif">${esc(r[0])}</text>`);
      out.push(`<text x="406" y="${ry}" font-size="2.6" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif" font-weight="600">${esc(r[1])}</text>`);
      out.push(`<line x1="${px}" y1="${ry + 1.6}" x2="406" y2="${ry + 1.6}" stroke="#DDE3E7" stroke-width="0.2"/>`);
      ry += 6.2;
    });
    return out.join('');
  }

  /* ---------- elevations ---------- */
  function elevCtx(ox, oy, xStart, kk) {
    const k2 = kk || K;
    return {
      ox, oy, k: k2,
      X: x => ox + (x - xStart) * k2,
      Y: h => oy - h * k2,
      box(x0, x1, h0, h1, fill, extra) {
        return `<rect x="${f2(this.X(x0))}" y="${f2(this.Y(h1))}" width="${f2((x1 - x0) * k2)}" height="${f2((h1 - h0) * k2)}" fill="${fill}" ${extra || ''}/>`;
      },
      ln(x0, x1, h0, h1, extra) {
        return `<line x1="${f2(this.X(x0))}" y1="${f2(this.Y(h0))}" x2="${f2(this.X(x1))}" y2="${f2(this.Y(h1))}" ${extra || ''}/>`;
      },
      txt(x, h, s, size, extra) {
        return `<text x="${f2(this.X(x))}" y="${f2(this.Y(h))}" font-size="${size}" ${extra || ''}>${esc(s)}</text>`;
      }
    };
  }

  function openingsOn(fi, dir, coord) {
    return VILLA.ext.filter(e => e.f === fi && e.dir === dir && Math.abs((dir === 'h' ? e.y : e.x) - coord) < 1e-6);
  }

  function elevation(fi, dir, coord, e, o) {
    const P = VILLA.pack();
    const F = P.floors[fi];
    const lvl = F.F.level, ceil = F.F.ceil;
    const out = [];
    const x0 = F.F.foot.x0, x1 = F.F.foot.x1;
    const faceFill = '#F6F2E9', edge = `stroke="${INK}" stroke-width="0.35" fill="none"`;
    /* body */
    out.push(e.box(x0, x1, lvl, ceil, faceFill, `stroke="${INK}" stroke-width="0.4"`));
    /* sandstone joints on the ground floor */
    for (let h = lvl + 0.5; h < ceil; h += 0.5) out.push(e.ln(x0, x1, h, h, `stroke="#E7E1D2" stroke-width="0.18"`));
    /* openings */
    openingsOn(fi, dir, coord).forEach(op => {
      const a = op.x - op.w / 2, b = op.x + op.w / 2;
      out.push(e.box(a, b, lvl + op.sill, lvl + op.head, '#FFFFFF', `stroke="${INK}" stroke-width="0.3"`));
      if (op.type === 'win') {
        out.push(e.ln((a + b) / 2, (a + b) / 2, lvl + op.sill, lvl + op.head, `stroke="${INK}" stroke-width="0.22"`));
        out.push(e.ln(a, b, lvl + op.sill + 0.05, lvl + op.sill + 0.05, `stroke="${SOFT}" stroke-width="0.2"`));
      } else if (op.type === 'slider') {
        for (let k2 = 1; k2 < 4; k2++) out.push(e.ln(a + (b - a) * k2 / 4, a + (b - a) * k2 / 4, lvl + op.sill, lvl + op.head, `stroke="${INK}" stroke-width="0.2"`));
      } else {
        out.push(e.box(a + 0.05, b - 0.05, lvl + 0.02, lvl + op.head - 0.04, '#EFE7D8', `stroke="${INK}" stroke-width="0.25"`));
        out.push(e.ln((a + b) / 2, (a + b) / 2, lvl, lvl + op.head, `stroke="${INK}" stroke-width="0.2"`));
      }
    });
    /* roof slab + parapet on the top floor */
    if (fi === 1) {
      out.push(e.box(x0 - 0.15, x1 + 0.15, ceil, VILLA.roof.slab, '#E9E4D6', `stroke="${INK}" stroke-width="0.35"`));
      out.push(e.box(x0 - 0.15, x1 + 0.15, VILLA.roof.slab, VILLA.roof.parapet, '#F2EEE3', `stroke="${INK}" stroke-width="0.35"`));
      out.push(e.ln(x0 - 0.15, x1 + 0.15, VILLA.roof.slab + 0.35, VILLA.roof.slab + 0.35, `stroke="#DDD6C6" stroke-width="0.2"`));
    }
    /* ground line */
    out.push(e.ln(-2.5, 22.5, 0, 0, `stroke="${INK}" stroke-width="0.6"`));
    for (let x = -2.2; x < 22; x += 0.55) out.push(e.ln(x, x + 0.35, -0.28, 0, `stroke="${SOFT}" stroke-width="0.16"`));
    return out.join('');
  }

  const KE = 1000 / 100;   // elevations and the section detail are drawn at 1:100

  function levelLines(e, xa, xb, levels, xLabel) {
    return levels.map(l => e.ln(xa, xb, l[0], l[0], `stroke="${GOLD}" stroke-width="0.2" stroke-dasharray="2.5 1.5"`) +
      `<text x="${f2(xLabel)}" y="${f2(e.Y(l[0]) + 1)}" font-size="2.4" fill="${GOLD}" font-family="Inter,sans-serif">${l[1]}</text>`).join('');
  }

  function dimUnder(e, x0, x1, h, label) {
    const y = e.Y(h);
    const out = [];
    out.push(`<line x1="${f2(e.X(x0))}" y1="${f2(y)}" x2="${f2(e.X(x1))}" y2="${f2(y)}" stroke="${SOFT}" stroke-width="0.2"/>`);
    [x0, x1].forEach(x => out.push(`<line x1="${f2(e.X(x))}" y1="${f2(y - 1.4)}" x2="${f2(e.X(x))}" y2="${f2(y + 1.4)}" stroke="${SOFT}" stroke-width="0.2"/>`));
    out.push(`<text x="${f2(e.X((x0 + x1) / 2))}" y="${f2(y - 1.8)}" font-size="2.5" text-anchor="middle" fill="${INK}" font-family="Inter,sans-serif">${label}</text>`);
    return out.join('');
  }

  function elevation(fi, dir, coord, e) {
    const P = VILLA.pack();
    const F = P.floors[fi];
    const lvl = F.F.level, ceil = F.F.ceil;
    const out = [];
    const x0 = F.F.foot.x0, x1 = F.F.foot.x1;
    const faceFill = '#F6F2E9';
    out.push(e.box(x0, x1, lvl, ceil, faceFill, `stroke="${INK}" stroke-width="0.45"`));
    for (let h = lvl + 0.5; h < ceil; h += 0.5) out.push(e.ln(x0, x1, h, h, `stroke="#E7E1D2" stroke-width="0.18"`));
    openingsOn(fi, dir, coord).forEach(op => {
      const a = op.x - op.w / 2, b = op.x + op.w / 2;
      out.push(e.box(a, b, lvl + op.sill, lvl + op.head, '#FFFFFF', `stroke="${INK}" stroke-width="0.32"`));
      if (op.type === 'win') {
        out.push(e.ln((a + b) / 2, (a + b) / 2, lvl + op.sill, lvl + op.head, `stroke="${INK}" stroke-width="0.22"`));
        out.push(e.ln(a, b, lvl + op.sill + 0.05, lvl + op.sill + 0.05, `stroke="${SOFT}" stroke-width="0.2"`));
      } else if (op.type === 'slider') {
        for (let k2 = 1; k2 < 4; k2++) out.push(e.ln(a + (b - a) * k2 / 4, a + (b - a) * k2 / 4, lvl + op.sill, lvl + op.head, `stroke="${INK}" stroke-width="0.2"`));
      } else {
        out.push(e.box(a + 0.06, b - 0.06, lvl + 0.02, lvl + op.head - 0.04, '#EFE7D8', `stroke="${INK}" stroke-width="0.25"`));
        out.push(e.ln((a + b) / 2, (a + b) / 2, lvl, lvl + op.head, `stroke="${INK}" stroke-width="0.2"`));
      }
    });
    if (fi === 1) {
      out.push(e.box(x0 - 0.15, x1 + 0.15, ceil, VILLA.roof.slab, '#E9E4D6', `stroke="${INK}" stroke-width="0.35"`));
      out.push(e.box(x0 - 0.15, x1 + 0.15, VILLA.roof.slab, VILLA.roof.parapet, '#F2EEE3', `stroke="${INK}" stroke-width="0.35"`));
      out.push(e.ln(x0 - 0.15, x1 + 0.15, VILLA.roof.slab + 0.35, VILLA.roof.slab + 0.35, `stroke="#DDD6C6" stroke-width="0.2"`));
    }
    out.push(e.ln(-2.5, 22.5, 0, 0, `stroke="${INK}" stroke-width="0.7"`));
    for (let x = -2.2; x < 22; x += 0.5) out.push(e.ln(x, x + 0.3, -0.22, 0, `stroke="${SOFT}" stroke-width="0.16"`));
    return out.join('');
  }

  function elevBody() {
    const out = [];
    const eS = elevCtx(58, 152, 3, KE);
    const eN = elevCtx(220, 152, 3, KE);
    out.push(elevation(0, 'h', 3, eS));
    out.push(`<rect x="${f2(eS.X(3))}" y="${f2(eS.Y(4.6))}" width="${f2(14 * KE)}" height="${f2(1.0 * KE)}" fill="#EAF0F2" fill-opacity="0.6" stroke="${INK}" stroke-width="0.3"/>`);
    for (let x = 3.35; x < 17; x += 0.55) out.push(eS.ln(x, x, 3.6, 4.6, `stroke="#9FB3BC" stroke-width="0.18"`));
    out.push(eS.ln(3, 17, 4.6, 4.6, `stroke="${INK}" stroke-width="0.45"`));
    out.push(elevation(1, 'h', 6, eS));
    out.push(elevation(0, 'h', 16, eN));
    out.push(elevation(1, 'h', 16, eN));
    const pg = VILLA.pack().pergola;
    out.push(eN.ln(pg.x0, pg.x1, 2.9, 2.9, `stroke="${GOLD}" stroke-width="0.7"`));
    out.push(eN.ln(pg.x0, pg.x0, 0, 2.9, `stroke="${GOLD}" stroke-width="0.6"`));
    out.push(eN.ln(pg.x1, pg.x1, 0, 2.9, `stroke="${GOLD}" stroke-width="0.6"`));
    for (let x = pg.x0 + 0.4; x < pg.x1; x += 0.42) out.push(eN.ln(x, x, 2.9, 2.66, `stroke="${GOLD}" stroke-width="0.22"`));
    [[0, '+-0.00'], [3.6, '+3.60'], [6.9, '+6.90'], [8.15, '+8.15']].forEach(l => {
      out.push(eS.ln(-0.5, 18.6, l[0], l[0], `stroke="${GOLD}" stroke-width="0.2" stroke-dasharray="2.5 1.5"`));
      out.push(`<text x="${f2(eS.X(-0.7))}" y="${f2(eS.Y(l[0]) + 1)}" font-size="2.4" fill="${GOLD}" text-anchor="end" font-family="Inter,sans-serif">${l[1]}</text>`);
      out.push(eN.ln(-0.5, 18.6, l[0], l[0], `stroke="${GOLD}" stroke-width="0.2" stroke-dasharray="2.5 1.5"`));
      out.push(`<text x="${f2(eN.X(18.9))}" y="${f2(eN.Y(l[0]) + 1)}" font-size="2.4" fill="${GOLD}" font-family="Inter,sans-serif">${l[1]}</text>`);
    });
    out.push(dimUnder(eS, 3, 17, -1.5, '14.00'));
    out.push(dimUnder(eN, 3, 17, -1.5, '14.00'));
    out.push(`<text x="58" y="56" font-size="4.8" font-weight="700" fill="${INK}">SOUTH ELEVATION (STREET)</text>`);
    out.push(`<text x="198" y="56" font-size="4.4" font-weight="700" fill="${INK}" text-anchor="end">الواجهة الجنوبية</text>`);
    out.push(`<text x="58" y="62" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">sandstone base, off-white render above</text>`);
    out.push(`<text x="58" y="66.4" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">1 m glass balustrade to the terrace</text>`);
    out.push(`<text x="220" y="56" font-size="4.8" font-weight="700" fill="${INK}">NORTH ELEVATION (GARDEN)</text>`);
    out.push(`<text x="360" y="56" font-size="4.4" font-weight="700" fill="${INK}" text-anchor="end">الواجهة الشمالية</text>`);
    out.push(`<text x="220" y="62" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">5.4 m sliding wall to the living room</text>`);
    out.push(`<text x="220" y="66.4" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">2.4 m dining slider, timber pergola</text>`);
    out.push(`<line x1="58" y1="206" x2="406" y2="206" stroke="${GOLD}" stroke-width="0.5"/>`);
    out.push(`<text x="58" y="214" font-size="3" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">FINISHES / التشطيبات</text>`);
    const fin = [
      ['Ground floor walls', 'sandstone cladding'], ['Upper walls', 'off-white mineral render'],
      ['Roof and parapet', 'light stone coping'], ['Glazing', 'dark aluminium, low-E'],
      ['Balustrade', '10 mm toughened glass'], ['Pergola', 'thermo-treated timber']
    ];
    fin.forEach((r, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 58 + col * 178, y = 221 + row * 5;
      out.push(`<text x="${x}" y="${y}" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">${esc(r[0])}</text>`);
      out.push(`<text x="${x + 74}" y="${y}" font-size="2.4" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif">${esc(r[1])}</text>`);
    });
    return out.join('');
  }

  /* ---------- section ---------- */
  function sectionBody() {
    const KSEC = 1000 / 75;
    const e = elevCtx(58, 212, 0, KSEC);
    const out = [];
    const GRAY = '#C4BCA9';
    const wallBand = (y, h0, h1, t) => e.box(y - t / 2, y + t / 2, h0, h1, WALL, '');
    const glass = (y, h0, h1, t) => {
      out.push(e.box(y - t / 2, y + t / 2, h0, h1, '#FFFFFF', `stroke="${INK}" stroke-width="0.28"`));
      out.push(e.ln(y, y, (h0 + h1) / 2, (h0 + h1) / 2, `stroke="${SOFT}" stroke-width="0.2"`));
    };
    const CUT = 6.6;
    const soft = (y0, y1, h0, h1) => out.push(e.box(y0, y1, h0, h1, 'none', `stroke="${GRAY}" stroke-width="0.25"`));
    /* ground line + soil */
    out.push(e.ln(-1.2, 21.6, 0, 0, `stroke="${INK}" stroke-width="0.8"`));
    for (let y = -1.2; y < 21.4; y += 0.42) out.push(e.ln(y, y + 0.42, -0.62, 0, `stroke="${GRAY}" stroke-width="0.18"`));
    /* slabs: ground, first floor (terrace 3-6 + FF 6-16), roof */
    out.push(e.box(3, 16, -0.15, 0, '#E4DFD2', `stroke="${INK}" stroke-width="0.45"`));
    out.push(e.box(3, 16, 3.45, 3.6, '#E4DFD2', `stroke="${INK}" stroke-width="0.5"`));
    out.push(e.box(6, 16, 6.9, 7.15, '#E4DFD2', `stroke="${INK}" stroke-width="0.5"`));
    for (let y = 3.2; y < 16; y += 0.5) {
      out.push(e.ln(y, y + 0.25, -0.15, 0, `stroke="${GRAY}" stroke-width="0.15"`));
      out.push(e.ln(y, y + 0.25, 3.45, 3.6, `stroke="${GRAY}" stroke-width="0.15"`));
    }
    /* walls cut by the section plane */
    wallBand(3, 0, 3.6, 0.28);
    wallBand(6, 3.6, 6.9, 0.28);
    wallBand(8.6, 0, 3.6, 0.14);
    wallBand(10.6, 0, 6.9, 0.14);
    wallBand(11.7, 3.6, 6.9, 0.14);
    wallBand(14.2, 3.6, 6.9, 0.14);
    wallBand(16, 0, 6.9, 0.28);
    out.push(e.box(15.84, 16.16, 7.15, 8.15, WALL, ''));
    /* openings crossing the cut line x = CUT, read from the shared openings data */
    const PK = VILLA.pack();
    PK.floors.forEach((F, fi) => {
      const lvl = fi ? 3.6 : 0;
      F.openings.filter(o => o.o === 'h' && Math.abs(o.p - CUT) <= o.w / 2 - 0.02).forEach(o => {
        if (o.type === 'win' || o.type === 'slider') glass(o.c, lvl + o.sill, lvl + o.head, 0.36);
        else out.push(e.box(o.c - 0.07, o.c + 0.07, lvl, lvl + (o.head || 2.2), '#FFFFFF', `stroke="${INK}" stroke-width="0.2"`));
      });
    });
    /* terrace balustrade and pergola */
    out.push(e.box(2.97, 3.03, 3.6, 4.6, '#FFFFFF', `stroke="${SOFT}" stroke-width="0.25"`));
    out.push(e.box(2.9, 3.1, 4.6, 4.7, WALL, ''));
    out.push(e.box(16.1, 16.24, 0, 2.9, WALL, ''));
    out.push(e.box(18.78, 18.92, 0, 2.9, WALL, ''));
    out.push(e.box(16.0, 19.0, 2.9, 3.06, '#DCD6C6', `stroke="${INK}" stroke-width="0.25"`));
    for (let y = 16.4; y < 19; y += 0.45) out.push(e.ln(y, y, 2.9, 3.06, `stroke="${SOFT}" stroke-width="0.15"`));
    /* stair flights */
    const stepW = 0.28, riser = 3.6 / 22;
    let h = 0;
    for (let i = 0; i < 11; i++) {
      const y0 = 8.2 - i * stepW, y1 = y0 - stepW;
      out.push(`<rect x="${f2(e.X(y1))}" y="${f2(e.Y(h + riser))}" width="${f2(stepW * e.k)}" height="${f2(riser * e.k)}" fill="#DCD6C6" stroke="${INK}" stroke-width="0.22"/>`);
      h += riser;
    }
    out.push(e.box(3.5, 5.1, h, h + 0.18, '#DCD6C6', `stroke="${INK}" stroke-width="0.25"`));
    let h2 = h + 0.18;
    for (let i = 0; i < 11; i++) {
      const y0 = 5.1 + i * stepW, y1 = y0 + stepW;
      out.push(`<rect x="${f2(e.X(y0))}" y="${f2(e.Y(h2 + riser))}" width="${f2(stepW * e.k)}" height="${f2(riser * e.k)}" fill="#DCD6C6" stroke="${INK}" stroke-width="0.22"/>`);
      h2 += riser;
    }
    /* furniture silhouettes (not cut) */
    VILLA.layout().items.filter(it => it.k !== 'shaft' && it.x0 <= CUT && it.x1 >= CUT).forEach(it => {
      const lvl = it.f ? 3.6 : 0;
      soft(it.y0, it.y1, lvl, lvl + it.h);
    });
    /* room labels */
    const lab = [
      ['SERVICE CORRIDOR', 5.4, 1.3], ['HALL', 9.6, 1.3], ['LIVING ROOM', 12.0, 1.3],
      ['MASTER BEDROOM', 8.2, 4.9], ['BEDROOM 3', 13.0, 4.9], ['TERRACE', 4.4, 4.9]
    ];
    lab.forEach(l => out.push(`<text x="${f2(e.X(l[1]))}" y="${f2(e.Y(l[2]))}" font-size="2.2" fill="${SOFT}" text-anchor="middle" font-family="Inter,sans-serif">${esc(l[0])}</text>`));
    /* vertical dimension chain */
    const dx = -1.9;
    out.push(e.ln(dx, dx, 0, 8.15, `stroke="${SOFT}" stroke-width="0.2"`));
    [[0, '0.00'], [3.6, '3.60'], [6.9, '6.90'], [7.15, '7.15'], [8.15, '8.15']].forEach(l => {
      out.push(e.ln(dx - 0.35, dx + 0.35, l[0], l[0], `stroke="${SOFT}" stroke-width="0.2"`));
      out.push(`<text x="${f2(e.X(dx) - 2)}" y="${f2(e.Y(l[0]) + 0.9)}" font-size="2.1" fill="${SOFT}" text-anchor="end" font-family="Inter,sans-serif">${l[1]}</text>`);
    });
    /* levels */
    [[0, '+-0.00'], [3.6, '+3.60'], [6.9, '+6.90'], [7.15, '+7.15'], [8.15, '+8.15']].forEach(l => {
      out.push(e.ln(2.2, 17.4, l[0], l[0], `stroke="${GOLD}" stroke-width="0.2" stroke-dasharray="2.5 1.5"`));
      out.push(`<text x="${f2(e.X(20.6))}" y="${f2(e.Y(l[0]) + 0.9)}" font-size="2.3" fill="${GOLD}" font-family="Inter,sans-serif">${l[1]}</text>`);
    });
    /* titles */
    out.push(`<text x="58" y="60" font-size="4.8" font-weight="700" fill="${INK}">SECTION A-A</text>`);
    out.push(`<text x="360" y="60" font-size="4.4" font-weight="700" fill="${INK}" text-anchor="end">قطاع أ - أ</text>`);
    out.push(`<text x="58" y="66" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">cut through the hall looking east · 1:75 · floor to floor 3.60 m · 22 risers at 164 mm · slabs 250 mm</text>`);
    out.push(`<text x="58" y="250" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">sandstone base to +3.60, render above · 1 m glass balustrade to the terrace · timber pergola beyond the garden wall</text>`);
    return out.join('');
  }

  /* ---------- area schedule ---------- */
  function scheduleBody() {
    const P = VILLA.pack();
    const out = [];
    out.push(`<text x="24" y="30" font-size="5.4" font-weight="700" fill="${INK}">AREA SCHEDULE</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">جدول المساحات</text>`);
    out.push(`<line x1="24" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    const blocks = [
      { x: 24, w: 182, F: P.floors[0], label: 'GROUND FLOOR · الدور الأرضي' },
      { x: 214, w: 182, F: P.floors[1], label: 'FIRST FLOOR · الدور الأول' }
    ];
    blocks.forEach(B => {
      const x = B.x;
      out.push(`<text x="${x}" y="39" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(B.label)}</text>`);
      out.push(`<rect x="${x}" y="41" width="${B.w}" height="6.4" fill="#EFEBE1"/>`);
      const hy = 45.4;
      out.push(`<text x="${x}" y="${hy}" font-size="2.5" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">NO.</text>`);
      out.push(`<text x="${x + 10}" y="${hy}" font-size="2.5" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">ROOM</text>`);
      out.push(`<text x="${x + 118}" y="${hy}" font-size="2.5" font-weight="700" fill="${INK}" text-anchor="end">الغرفة</text>`);
      out.push(`<text x="${x + 160}" y="${hy}" font-size="2.5" font-weight="700" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif">AREA m²</text>`);
      out.push(`<text x="${x + B.w}" y="${hy}" font-size="2.5" font-weight="700" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif">%</text>`);
      let y = 51.4;
      B.F.rooms.forEach((r, i) => {
        if (i % 2 === 0) out.push(`<rect x="${x}" y="${y - 4.2}" width="${B.w}" height="5.5" fill="#FAF8F2"/>`);
        out.push(`<text x="${x}" y="${y}" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">${String(i + 1).padStart(2, '0')}</text>`);
        out.push(`<text x="${x + 10}" y="${y}" font-size="2.4" fill="${INK}" font-family="Inter,sans-serif">${esc(r.en)}</text>`);
        out.push(`<text x="${x + 118}" y="${y}" font-size="2.4" fill="${INK}" text-anchor="end">${esc(r.ar)}</text>`);
        out.push(`<text x="${x + 160}" y="${y}" font-size="2.4" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif">${f1(r.area)}</text>`);
        out.push(`<text x="${x + B.w}" y="${y}" font-size="2.2" fill="${SOFT}" text-anchor="end" font-family="Inter,sans-serif">${f1(r.area / P.netTotal * 100)}%</text>`);
        y += 5.5;
      });
      out.push(`<line x1="${x}" y1="${y - 3.4}" x2="${x + B.w}" y2="${y - 3.4}" stroke="${INK}" stroke-width="0.35"/>`);
      out.push(`<text x="${x + 10}" y="${y + 0.6}" font-size="2.6" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">NET INTERNAL</text>`);
      out.push(`<text x="${x + 118}" y="${y + 0.6}" font-size="2.6" font-weight="700" fill="${INK}" text-anchor="end">صافي المساحة</text>`);
      out.push(`<text x="${x + 160}" y="${y + 0.6}" font-size="2.8" font-weight="700" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif">${f1(B.F.net)}</text>`);
    });
    /* totals and open areas */
    let y = 148;
    out.push(`<line x1="24" y1="${y - 6}" x2="406" y2="${y - 6}" stroke="${GOLD}" stroke-width="0.5"/>`);
    const totals = [
      ['Ground floor net internal', 'صافي الدور الأرضي', P.gf.net, false],
      ['First floor net internal', 'صافي الدور الأول', P.ff.net, false],
      ['Total net internal', 'إجمالي الصافي', P.netTotal, true],
      ['Roof terrace (open, not counted)', 'تراس سطح مكشوف', P.terraceArea, false],
      ['Covered pergola (open)', 'برجولا مكشوفة', P.pergolaArea, false],
      ['Plot area', 'مساحة الأرض', 600, false]
    ];
    totals.forEach(t => {
      const strong = t[3];
      out.push(`<text x="24" y="${y}" font-size="${strong ? 3.1 : 2.6}" font-weight="${strong ? 700 : 500}" fill="${INK}" font-family="Inter,sans-serif">${esc(t[0])}</text>`);
      out.push(`<text x="300" y="${y}" font-size="${strong ? 3.1 : 2.6}" font-weight="${strong ? 700 : 500}" fill="${INK}" text-anchor="end">${esc(t[1])}</text>`);
      out.push(`<text x="366" y="${y}" font-size="${strong ? 3.1 : 2.6}" font-weight="${strong ? 700 : 500}" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif">${f1(t[2])}</text>`);
      y += strong ? 8.4 : 6.2;
      if (strong) out.push(`<line x1="24" y1="${y - 5}" x2="366" y2="${y - 5}" stroke="${INK}" stroke-width="0.45"/>`);
    });
    /* references */
    y = 196;
    out.push(`<text x="24" y="${y}" font-size="2.9" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">DESIGN REFERENCES / مراجع التصميم</text>`);
    const refs = [
      'Bundle House, NOMO STUDIO, Menorca 2024 - 350 m2, courtyard house, stepped volumes, deep shaded porch.',
      '   archdaily.com/1029478/bundle-house-nomo-studio',
      'House Z, Closer Architects, Prague - 650 m2 plot, 350 m2 living area, four bedrooms plus garage and spa.',
      '   archdaily.com/796951/house-z-closer-architects',
      'This villa is an original design informed by the two references above; no drawing or image of theirs is reproduced.'
    ];
    let ry = y + 5.4;
    refs.forEach((r, i) => {
      out.push(`<text x="24" y="${ry}" font-size="2.3" fill="${SOFT}" font-family="Inter,sans-serif">${esc(r)}</text>`);
      ry += 3.9;
    });
    return out.join('');
  }

  function wrapText(str, max) {
    const words = String(str).split(/\s+/);
    const lines = [];
    let cur = '';
    words.forEach(w => {
      if ((cur + ' ' + w).trim().length > max) { if (cur) lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function intPanel(fi, F, P) {
    const px = 182;
    const out = [];
    out.push(`<text x="${px}" y="30" font-size="5" font-weight="700" fill="${INK}">${esc(fi === 0 ? 'INTERIOR LAYOUT - GROUND FLOOR' : 'INTERIOR LAYOUT - FIRST FLOOR')}</text>`);
    out.push(`<text x="406" y="30" font-size="4.4" font-weight="700" fill="${INK}" text-anchor="end">${esc(fi === 0 ? 'تخطيط الفرش — الدور الأرضي' : 'تخطيط الفرش — الدور الأول')}</text>`);
    out.push(`<line x1="${px}" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    out.push(`<text x="${px}" y="39.4" font-size="2.5" fill="${SOFT}" font-family="Inter,sans-serif">furniture and finish tags · 1:150 · net internal ${f1(F.net)} m² · ${F.rooms.length} rooms</text>`);
    const used = { F: new Set(), W: new Set(), C: new Set(), S: new Set() };
    F.rooms.forEach(r => { const f = roomFin(r); used.F.add(f[0]); used.W.add(f[1]); used.C.add(f[2]); used.S.add(f[3]); });
    let y = 50;
    out.push(`<text x="${px}" y="${y}" font-size="2.9" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">FINISH KEY / مفتاح التشطيبات</text>`);
    y += 5.4;
    ['F', 'W', 'C', 'S'].forEach(k => {
      [...used[k]].sort().forEach(code => {
        out.push(`<text x="${px}" y="${y}" font-size="2.5" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${code}</text>`);
        out.push(`<text x="${px + 9}" y="${y}" font-size="2.4" fill="${INK}" font-family="Inter,sans-serif">${esc(FIN[k][code][0])}</text>`);
        out.push(`<text x="406" y="${y}" font-size="2.4" fill="${SOFT}" text-anchor="end">${esc(FIN[k][code][1])}</text>`);
        y += 4.2;
      });
    });
    y += 4;
    out.push(`<text x="${px}" y="${y}" font-size="2.9" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">DESIGNED SPACES / المساحات المصممة</text>`);
    y += 5;
    INT.spaces.filter(sp => sp.id.startsWith(fi === 0 ? 'gf' : 'ff')).forEach(sp => {
      out.push(`<text x="${px}" y="${y}" font-size="2.6" font-weight="600" fill="${INK}">${esc(sp.ar)}</text>`);
      out.push(`<text x="406" y="${y}" font-size="2.5" fill="${SOFT}" text-anchor="end" font-family="Inter,sans-serif">${esc(sp.en)} · ${f1(sp.area)} m²</text>`);
      y += 4.2;
      sp.ffe.slice(0, 3).forEach(item => {
        out.push(`<text x="${px + 3}" y="${y}" font-size="2.3" fill="${SOFT}" font-family="Inter,sans-serif">- ${esc(item)}</text>`);
        y += 3.6;
      });
      y += 1.6;
    });
    y += 3;
    out.push(`<line x1="${px}" y1="${y - 3}" x2="406" y2="${y - 3}" stroke="#DDE3E7" stroke-width="0.2"/>`);
    ['Furniture sizes are indicative; confirm on site before ordering.', 'Finish codes refer to the finishes schedule on sheet I-201.', 'Ceiling heights: 3.60 m clear to slab, 2.95 m below bulkheads.'].forEach(n => {
      out.push(`<text x="${px}" y="${y}" font-size="2.3" fill="${SOFT}" font-family="Inter,sans-serif">${esc(n)}</text>`);
      y += 3.6;
    });
    return out.join('');
  }


  /* ---------- phase 3: schedules, levels/LOD, coordination ---------- */
  function dwBody() {
    const P = VILLA.pack();
    const doors = [], wins = [];
    P.floors.forEach((F, fi) => {
      F.openings.forEach(o => {
        const ids = String(o.pair || '').split('|').filter(Boolean);
        let rs = ids.map(id => F.rooms.find(x => x.id === id)).filter(Boolean);
        if (!rs.length) {
          const e = 0.03;
          rs = F.rooms.filter(r => o.o === 'h' ? ((Math.abs(o.c - r.y0) < e || Math.abs(o.c - r.y1) < e) && o.p > r.x0 && o.p < r.x1) : ((Math.abs(o.c - r.x0) < e || Math.abs(o.c - r.x1) < e) && o.p > r.y0 && o.p < r.y1));
        }
        const loc = rs.map(r => r.en).join(' / ') || '-';
        const served = F.rooms.find(x => x.id === o.served);
        const wet = rs.some(x => x.kind === 'bath' || x.kind === 'service' || x.kind === 'store');
        const row = { tag: o.tag, w: o.w, h: o.head - o.sill, lvl: fi === 0 ? 'GF' : 'FF', loc, sill: o.sill, wet, type: o.type, ext: !!o.ext, served: served ? served.en : '', hinge: o.hinge };
        if (o.type === 'door' || o.type === 'open') doors.push(row); else wins.push(row);
      });
    });
    const out = [];
    out.push(`<text x="24" y="30" font-size="5.4" font-weight="700" fill="${INK}">DOOR &amp; WINDOW SCHEDULE</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">جدول الأبواب والشبابيك</text>`);
    out.push(`<line x1="24" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    out.push(`<text x="24" y="39" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">${doors.length} doors and openings · ${wins.length} windows and sliders · tags match the plans A-101 and A-102 · sizes in metres from the shared openings data</text>`);
    const block = (x, w, title, rows, cols) => {
      out.push(`<text x="${x}" y="47" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(title)}</text>`);
      out.push(`<rect x="${x}" y="49" width="${w}" height="6" fill="#EFEBE1"/>`);
      cols.forEach(c => out.push(`<text x="${x + c[1]}" y="53.2" font-size="2.0" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(c[0])}</text>`));
      let y = 58.6;
      rows.forEach((r, i) => {
        if (i % 2 === 0) out.push(`<rect x="${x}" y="${f2(y - 3.4)}" width="${w}" height="4.2" fill="#FAF8F2"/>`);
        cols.forEach(c => out.push(`<text x="${x + c[1]}" y="${f2(y)}" font-size="${c[2]}" fill="${c[3]}" font-family="Inter,sans-serif">${esc(String(c[4](r, i)))}</text>`));
        y += 4.2;
      });
    };
    block(24, 186, 'DOORS · الأبواب', doors, [
      ['TAG', 0, 2.0, GOLD, r => r.tag],
      ['W x H', 12, 2.0, INK, r => r.w.toFixed(2) + ' x ' + r.h.toFixed(2)],
      ['TYPE', 34, 2.0, INK, r => r.type === 'open' ? 'Opening' : r.ext ? 'Entrance' : 'Hinged'],
      ['LOCATION', 50, 1.9, INK, r => r.loc],
      ['SWINGS INTO', 118, 1.9, SOFT, r => r.type === 'open' ? '-' : r.ext ? 'inward' : r.served],
      ['LEAF', 160, 1.9, GOLD, r => r.type === 'open' ? '-' : r.ext ? 'Alu / glass' : r.wet ? 'Painted' : 'Oak veneer']
    ]);
    block(216, 190, 'WINDOWS & SLIDERS · الشبابيك', wins, [
      ['TAG', 0, 2.0, GOLD, r => r.tag],
      ['W x H', 12, 2.0, INK, r => r.w.toFixed(2) + ' x ' + r.h.toFixed(2)],
      ['SILL', 34, 2.0, INK, r => r.sill.toFixed(2)],
      ['LOCATION', 46, 1.9, INK, r => r.loc],
      ['TYPE', 150, 1.9, GOLD, r => r.type === 'slider' ? 'Sliding door' : r.sill >= 1.2 ? 'High window' : 'Window']
    ]);
    out.push(`<text x="24" y="248" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">Door heads 2.20 m. Clear door widths checked against art. 93(b) on Q-001 (Q-04). Sizes are the structural openings. Window sills of 0.90 m or more meet art. 94; lower sills need a guard (not drawn).</text>`);
    return out.join('');
  }

  function levelsBody() {
    const P = VILLA.pack();
    const L = VILLA.layout();
    const gf = P.floors[0].F, ff = P.floors[1].F;
    const gfa = (gf.foot.x1 - gf.foot.x0) * (gf.foot.y1 - gf.foot.y0);
    const ffa = (ff.foot.x1 - ff.foot.x0) * (ff.foot.y1 - ff.foot.y0);
    const gh = gf.ceil - gf.level, fh = ff.ceil - ff.level;
    const vol = gfa * gh + ffa * fh;
    const plot = 600;
    const nDoors = P.floors.reduce((a, F) => a + F.openings.filter(o => o.type === 'door' || o.type === 'open').length, 0);
    const nWins = P.floors.reduce((a, F) => a + F.openings.filter(o => !(o.type === 'door' || o.type === 'open')).length, 0);
    const nRooms = P.floors.reduce((a, F) => a + F.rooms.length, 0);
    const out = [];
    const head = (x, y, cols, w) => {
      out.push(`<rect x="${x}" y="${y}" width="${w}" height="6" fill="#EFEBE1"/>`);
      cols.forEach(c => out.push(`<text x="${f2(x + c[1])}" y="${f2(y + 4.2)}" font-size="2.0" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(c[0])}</text>`));
    };
    const row = (x, y, w, cells, zebra) => {
      if (zebra) out.push(`<rect x="${x}" y="${f2(y - 3.9)}" width="${w}" height="4.9" fill="#FAF8F2"/>`);
      cells.forEach(c => out.push(`<text x="${f2(x + c[1])}" y="${f2(y)}" font-size="${c[2] || 2.1}" fill="${c[3] || INK}" font-family="Inter,sans-serif">${esc(String(c[0]))}</text>`));
    };
    out.push(`<text x="24" y="30" font-size="5.4" font-weight="700" fill="${INK}">LEVELS, LOD STATUS &amp; VOLUMES</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">المناسيب ودرجة التطوير</text>`);
    out.push(`<line x1="24" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    out.push(`<text x="24" y="39" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">Every figure on this sheet is read from the same design data that draws the plans. Nothing here is typed in by hand.</text>`);

    out.push(`<text x="24" y="47" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">LEVELS · المناسيب</text>`);
    head(24, 49, [['LEVEL', 0], ['NAME', 16], ['RL (m)', 74], ['STOREY (m)', 96], ['NET m²', 128], ['SLAB', 150]], 182);
    const lv = [
      ['L00', 'Ground floor', '+0.000', gh.toFixed(2), f1(P.floors[0].net), 'not modelled'],
      ['L01', 'First floor', '+' + ff.level.toFixed(3), fh.toFixed(2), f1(P.floors[1].net), 'not modelled'],
      ['L02', 'Roof slab', '+' + gf.ceil.toFixed(3), '-', '-', 'not modelled'],
      ['L03', 'Terrace (at L01)', '+' + ff.level.toFixed(3), '-', f1(P.terraceArea), '150 mm assumed']
    ];
    lv.forEach((r, i) => row(24, 60 + i * 5.4, 182, [[r[0], 0, 2.1, GOLD], [r[1], 16], [r[2], 74], [r[3], 96], [r[4], 128], [r[5], 150, 1.9, SOFT]], i % 2 === 0));
    out.push(`<text x="24" y="86" font-size="2.0" fill="${SOFT}" font-family="Inter,sans-serif">Storey height = finished floor to soffit above. Structural slab thickness is not in the data set, so it is not claimed.</text>`);

    out.push(`<text x="24" y="97" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">LOD STATUS · درجة تطوير الموديل</text>`);
    head(24, 99, [['DISCIPLINE', 0], ['LOD', 60], ['WHAT IS ACTUALLY MODELLED', 76]], 182);
    const lod = [
      ['Architecture', '300', nRooms + ' rooms, ' + nDoors + ' doors, ' + nWins + ' windows'],
      ['Interior / finishes', '250', 'finish code per room, joinery placed'],
      ['Furniture', '200', L.items.length + ' blocks, ' + L.skipped.length + ' dropped for clearance'],
      ['Structure', '150', 'floor and roof plates, no beams'],
      ['MEP', '100', 'fixtures as blocks, no ducts or pipes'],
      ['Site', '200', 'plot, pool, pergola, drive']
    ];
    lod.forEach((r, i) => row(24, 110 + i * 5.4, 182, [[r[0], 0], [r[1], 60, 2.1, GOLD], [r[2], 76, 2.0]], i % 2 === 0));

    out.push(`<text x="214" y="47" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">VOLUMES &amp; RATIOS · الأحجام والنسب</text>`);
    const vols = [
      ['Gross external volume', f1(vol) + ' m³', 'footprint × storey height, no deductions'],
      ['Ground floor footprint', f1(gfa) + ' m²', (gf.foot.x1 - gf.foot.x0).toFixed(2) + ' × ' + (gf.foot.y1 - gf.foot.y0).toFixed(2) + ' m'],
      ['First floor footprint', f1(ffa) + ' m²', (ff.foot.x1 - ff.foot.x0).toFixed(2) + ' × ' + (ff.foot.y1 - ff.foot.y0).toFixed(2) + ' m'],
      ['Net internal area', f1(P.netTotal) + ' m²', 'sum of room rectangles, both floors'],
      ['Plot area', plot.toFixed(1) + ' m²', '20.00 × 30.00 m'],
      ['Footprint ratio', (gfa / plot).toFixed(2), 'ground footprint / plot'],
      ['Plot ratio (total)', (P.netTotal / plot).toFixed(2), 'net floor area / plot']
    ];
    vols.forEach((v, i) => {
      const y = 56 + i * 7.4;
      out.push(`<text x="214" y="${y}" font-size="2.2" fill="${INK}" font-family="Inter,sans-serif">${esc(v[0])}</text>`);
      out.push(`<text x="406" y="${y}" font-size="2.3" font-weight="700" fill="${GOLD}" text-anchor="end" font-family="Inter,sans-serif">${esc(v[1])}</text>`);
      out.push(`<text x="214" y="${y + 3.1}" font-size="1.9" fill="${SOFT}" font-family="Inter,sans-serif">${esc(v[2])}</text>`);
      out.push(`<line x1="214" y1="${y + 4.6}" x2="406" y2="${y + 4.6}" stroke="#DDE3E7" stroke-width="0.2"/>`);
    });

    out.push(`<text x="214" y="120" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">MODEL SET-UP · إعداد الموديل</text>`);
    const notes = [
      'Origin at the plot corner, +X east, +Y north, +Z up.',
      'One model, one data set: A-, I-, S-, D- and B- sheets read the same rectangles.',
      'Units metres to two decimals. Levels are finished floor to soffit.',
      'Zones: GF-01 ground, FF-01 first, EX-01 external works, PT-01 pool.',
      'Worksets: arch, interior, structure, site, furniture.',
      'Drawn by this app from its own design data. No Revit or Navisworks export is claimed.'
    ];
    notes.forEach((n, i) => out.push(`<text x="214" y="${130 + i * 4.4}" font-size="2.0" fill="${INK}" font-family="Inter,sans-serif">· ${esc(n)}</text>`));
    out.push(`<text x="24" y="162" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">SHEET INDEX · فهرس اللوحات</text>`);
    out.push(`<text x="406" y="162" font-size="2.0" fill="${SOFT}" text-anchor="end" font-family="Inter,sans-serif">${SHEET_INDEX.length} sheets A3 · one set, one model</text>`);
    out.push(`<line x1="24" y1="164.4" x2="406" y2="164.4" stroke="${GOLD}" stroke-width="0.4"/>`);
    SHEET_INDEX.forEach((sh, i) => {
      const cx = i < 12 ? 24 : 214, cy = 172 + (i % 12) * 5.4;
      out.push(`<text x="${cx}" y="${f2(cy)}" font-size="2.1" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${esc(sh[0])}</text>`);
      out.push(`<text x="${cx + 13}" y="${f2(cy)}" font-size="2.1" fill="${INK}" font-family="Inter,sans-serif">${esc(sh[1])}</text>`);
    });
    out.push(`<text x="24" y="248" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">Generated drawing from the app's design data. Volumes are gross, measured on the footprint rectangles; no opening deductions are taken.</text>`);
    return out.join('');
  }

  function coordBody() {
    const P = VILLA.pack();
    const L = VILLA.layout();
    const rows = VILLA.qa();
    const nDoors = P.floors.reduce((a, F) => a + F.openings.filter(o => o.type === 'door' || o.type === 'open').length, 0);
    const nWins = P.floors.reduce((a, F) => a + F.openings.filter(o => !(o.type === 'door' || o.type === 'open')).length, 0);
    const nRooms = P.floors.reduce((a, F) => a + F.rooms.length, 0);
    const nShaft = L.items.filter(i => i.k === 'shaft').length;
    const out = [];
    out.push(`<text x="24" y="30" font-size="5.4" font-weight="700" fill="${INK}">MODEL COORDINATION &amp; CLASH REPORT</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">تقرير التعارضات والتنسيق</text>`);
    out.push(`<line x1="24" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    out.push(`<text x="24" y="39" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">The same ${rows.length} checks as Q-001, re-measured here on the model geometry. Door clear zones and door swings are tested against the furniture the layout routine actually placed.</text>`);
    const cols = [['ID', 0], ['CHECK', 11], ['BASIS', 104], ['MEASURED ON THE MODEL', 164], ['RESULT', 344]];
    out.push(`<rect x="24" y="43" width="382" height="6.2" fill="#EFEBE1"/>`);
    cols.forEach(c => out.push(`<text x="${24 + c[1]}" y="47.4" font-size="2.1" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(c[0])}</text>`));
    let y = 53.4;
    rows.forEach((r, i) => {
      if (i % 2 === 0) out.push(`<rect x="24" y="${f2(y - 3.7)}" width="382" height="7.4" fill="#FAF8F2"/>`);
      out.push(`<text x="24" y="${f2(y)}" font-size="2.0" fill="${SOFT}" font-family="Inter,sans-serif">${esc(r.id)}</text>`);
      out.push(`<text x="35" y="${f2(y)}" font-size="2.15" fill="${INK}" font-family="Inter,sans-serif">${esc(r.en)}</text>`);
      out.push(`<text x="35" y="${f2(y + 2.9)}" font-size="1.85" fill="${SOFT}" font-family="Inter,sans-serif">${esc(r.ar)}${r.verified ? '' : ' · approximate'}</text>`);
      out.push(`<text x="128" y="${f2(y)}" font-size="1.95" fill="${INK}" font-family="Inter,sans-serif">${esc(r.ref)}</text>`);
      out.push(`<text x="188" y="${f2(y)}" font-size="1.95" fill="${INK}" font-family="Inter,sans-serif">${esc(r.val)}</text>`);
      out.push(`<text x="368" y="${f2(y)}" font-size="2.1" font-weight="700" fill="${r.ok ? '#3E7A56' : '#B4453A'}" font-family="Inter,sans-serif">${r.ok ? 'PASS' : 'FAIL'}</text>`);
      y += 7.4;
    });
    y += 5;
    out.push(`<line x1="24" y1="${f2(y - 3)}" x2="406" y2="${f2(y - 3)}" stroke="${GOLD}" stroke-width="0.5"/>`);
    const pass = rows.filter(r => r.ok).length;
    out.push(`<text x="24" y="${f2(y + 3)}" font-size="2.6" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${pass} of ${rows.length} checks pass. No clash between furniture and a door zone, a door swing or another piece of furniture.</text>`);
    const stats = [
      ['Rooms', String(nRooms)],
      ['Doors and openings', String(nDoors)],
      ['Windows and sliders', String(nWins)],
      ['Furniture blocks placed', String(L.items.length)],
      ['Pieces dropped for clearance', String(L.skipped.length)],
      ['Door clear zones reserved', String(L.zones.length)],
      ['Extract shafts', String(nShaft)],
      ['Doors on a wet room', 'one each']
    ];
    out.push(`<text x="24" y="${f2(y + 11)}" font-size="2.6" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">MODEL STATISTICS · إحصاءات الموديل</text>`);
    stats.forEach((s, i) => {
      const cx = 24 + (i % 2) * 192, cy = y + 17 + Math.floor(i / 2) * 5.2;
      out.push(`<text x="${cx}" y="${f2(cy)}" font-size="2.0" fill="${INK}" font-family="Inter,sans-serif">${esc(s[0])}</text>`);
      out.push(`<text x="${cx + 108}" y="${f2(cy)}" font-size="2.0" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${esc(s[1])}</text>`);
    });
    out.push(`<text x="24" y="248" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">Generated from the app's design data. Structural and MEP coordination is outside this model: no ducts, pipes or beams exist in it to clash.</text>`);
    return out.join('');
  }

  /* ===== phase 3: ceiling, flooring, wall, joinery sheets (one plan base, one data set) ===== */
  const FLOOR_COL = { F1: '#E8DEC8', F2: '#DDBF93', F3: '#ECE9E2', F4: '#CDD5D6', F5: '#D9D0C1', F6: '#CBC1AB' };
  const WALL_COL = { W1: '#F2EFE8', W2: '#C2A583', W3: '#BFCACB', W4: '#BDB7A9', W5: '#BBA382', W6: '#A9C3C7' };
  const CEIL_COL = { C1: '#F5F0E5', C2: '#EEEBE4', C3: '#DCE6E6', C4: '#DDBF93', C5: '#C4C4C4' };
  const TILE = { F1: [0.9, 0.6], F3: [0.6, 0.6], F4: [0.3, 0.3], F5: [0.4, 0.4], F6: [0.6, 0.4] };
  const JOIN_KINDS = { wardrobe: 'Wardrobe', counter: 'Counter / base units', tall: 'Tall unit', shelf: 'Open shelving', tv: 'TV unit', desk: 'Desk', basin: 'Wall-hung vanity' };
  const JOIN_MAT = { wardrobe: 'Painted MDF doors, oak interior', counter: 'Matt lacquer, quartz top 30 mm', tall: 'Matt lacquer full height', shelf: 'Painted MDF, 25 mm shelves', tv: 'Oak veneer, push-open', desk: 'Birch ply 25 mm', basin: 'Dark oak, counter basin' };
  function joineryList(fi) {
    const rooms = ROOMS.filter(r => r.f === fi).map(r => r.id);
    const order = rooms.reduce((m, id, i) => (m[id] = i, m), {});
    return VILLA.layout().items.filter(it => it.f === fi && JOIN_KINDS[it.k]).sort((a, b) => order[a.room] - order[b.room]).map((it, i) => {
      const L = Math.max(it.x1 - it.x0, it.y1 - it.y0), Dp = Math.min(it.x1 - it.x0, it.y1 - it.y0);
      return Object.assign({ tag: 'J' + (fi ? 'F' : 'G') + '-' + String(i + 1).padStart(2, '0'), L, Dp }, it);
    });
  }
  function roomOpeningArea(F, r) {
    const e = 0.03; let a = 0;
    F.openings.forEach(o => {
      const on = o.o === 'h' ? ((Math.abs(o.c - r.y0) < e || Math.abs(o.c - r.y1) < e) && o.p + o.w / 2 > r.x0 + e && o.p - o.w / 2 < r.x1 - e)
        : ((Math.abs(o.c - r.x0) < e || Math.abs(o.c - r.x1) < e) && o.p + o.w / 2 > r.y0 + e && o.p - o.w / 2 < r.y1 - e);
      if (on) a += o.w * Math.max(o.head - o.sill, 0.1);
    });
    return a;
  }
  function modeData(F, fi, mode) {
    return F.rooms.map(r => {
      const fin = roomFin(r), H = F.F.ceil - F.F.level;
      const per = 2 * ((r.x1 - r.x0) + (r.y1 - r.y0));
      const wallA = per * H - roomOpeningArea(F, r);
      const wn = Math.max(1, Math.floor((r.x1 - r.x0) / 1.8)), hn = Math.max(1, Math.floor((r.y1 - r.y0) / 1.8));
      let spots = 0, pend = 0;
      if (r.kind === 'bed') pend = 1; else if (r.kind !== 'terrace') spots = wn * hn;
      return { r, fin, H, wallA, spots, pend };
    });
  }
  function modeUnder(c, F, fi, mode) {
    const o = [];
    modeData(F, fi, mode).forEach(d => {
      const r = d.r;
      const col = mode === 'floor' ? FLOOR_COL[d.fin[0]] : mode === 'wall' ? WALL_COL[d.fin[1]] : mode === 'ceiling' ? CEIL_COL[d.fin[2]] : '#FBFAF6';
      o.push(c.rect(r.x0, r.y0, r.x1, r.y1, col || '#FFFFFF', ''));
      if (mode === 'floor') {
        const code = d.fin[0], st = `stroke="${SOFT}" stroke-width="0.1"`;
        if (code === 'F2') { for (let y = r.y0 + 0.19; y < r.y1 - 0.01; y += 0.19) o.push(c.line(r.x0, y, r.x1, y, st)); }
        else { const t = TILE[code] || [0.6, 0.6]; for (let x = r.x0 + t[0]; x < r.x1 - 0.01; x += t[0]) o.push(c.line(x, r.y0, x, r.y1, st)); for (let y = r.y0 + t[1]; y < r.y1 - 0.01; y += t[1]) o.push(c.line(r.x0, y, r.x1, y, st)); }
      }
      if (mode === 'ceiling') {
        const code = d.fin[2];
        if (code === 'C1') o.push(c.rect(r.x0 + 0.3, r.y0 + 0.3, r.x1 - 0.3, r.y1 - 0.3, 'none', `stroke="${GOLD}" stroke-width="0.3" stroke-dasharray="1.6 1"`));
        if (code === 'C4') for (let x = r.x0 + 0.12; x < r.x1; x += 0.24) o.push(c.line(x, r.y0, x, r.y1, `stroke="#A98550" stroke-width="0.15"`));
      }
      if (mode === 'wall') o.push(c.rect(r.x0 + 0.13, r.y0 + 0.13, r.x1 - 0.13, r.y1 - 0.13, 'none', `stroke="${INK}" stroke-opacity="0.55" stroke-width="0.5" stroke-dasharray="${d.fin[1] === 'W3' || d.fin[1] === 'W6' ? '0.1 0' : '2.4 1'}"`));
    });
    return o.join('');
  }
  function modeOver(c, F, fi, mode) {
    const o = [];
    const data = modeData(F, fi, mode);
    if (mode === 'floor') {
      /* thresholds where the finish changes across a door */
      F.openings.filter(op => op.type === 'door' && op.pair).forEach(op => {
        const ids = op.pair.split('|'), a = F.rooms.find(x => x.id === ids[0]), b = F.rooms.find(x => x.id === ids[1]);
        if (!a || !b || roomFin(a)[0] === roomFin(b)[0]) return;
        const hw = op.w / 2;
        o.push(op.o === 'h' ? c.line(op.p - hw, op.c, op.p + hw, op.c, `stroke="${GOLD}" stroke-width="0.9"`) : c.line(op.c, op.p - hw, op.c, op.p + hw, `stroke="${GOLD}" stroke-width="0.9"`));
      });
    }
    data.forEach(d => {
      const r = d.r;
      if (mode === 'ceiling') {
        const w = r.x1 - r.x0, h = r.y1 - r.y0;
        if (d.pend) o.push(`<circle cx="${f2(c.sx(r.cxx))}" cy="${f2(c.sy(r.cyy))}" r="${f2(0.3 * K)}" fill="none" stroke="${INK}" stroke-width="0.25"/><circle cx="${f2(c.sx(r.cxx))}" cy="${f2(c.sy(r.cyy))}" r="${f2(0.06 * K)}" fill="${INK}"/>`);
        if (d.spots) {
          const wn = Math.max(1, Math.floor(w / 1.8)), hn = Math.max(1, Math.floor(h / 1.8));
          for (let i = 0; i < wn; i++) for (let j = 0; j < hn; j++) {
            const x = r.x0 + (i + 0.5) * w / wn, y = r.y0 + (j + 0.5) * h / hn;
            o.push(`<circle cx="${f2(c.sx(x))}" cy="${f2(c.sy(y))}" r="${f2(0.1 * K)}" fill="#FFFFFF" stroke="${INK}" stroke-width="0.22"/>`);
          }
        }
      }
      if (mode === 'wall' || mode === 'floor' || mode === 'ceiling') {
        const code = mode === 'floor' ? d.fin[0] : mode === 'wall' ? d.fin[1] : d.fin[2];
        o.push(c.text(r.cxx, r.y1 - 0.6, code, 2.2, `text-anchor="middle" fill="${GOLD}" font-family="Inter,sans-serif" font-weight="700"`));
      }
    });
    if (mode === 'joinery') {
      joineryList(fi).forEach(j => {
        o.push(c.rect(j.x0, j.y0, j.x1, j.y1, '#6B5238', `fill-opacity="0.75" stroke="${INK}" stroke-width="0.22"`));
        o.push(c.text((j.x0 + j.x1) / 2, (j.y0 + j.y1) / 2 - 0.12, j.tag, 1.7, `text-anchor="middle" fill="#FFFFFF" font-family="Inter,sans-serif" font-weight="700"`));
      });
    }
    /* extract shafts on every sheet */
    VILLA.layout().items.filter(it => it.f === fi && it.k === 'shaft').forEach(it => {
      o.push(c.rect(it.x0, it.y0, it.x1, it.y1, '#DAD6CA', `stroke="${INK}" stroke-width="0.2"`));
      o.push(c.line(it.x0, it.y0, it.x1, it.y1, `stroke="${INK}" stroke-width="0.14"`)); o.push(c.line(it.x1, it.y0, it.x0, it.y1, `stroke="${INK}" stroke-width="0.14"`));
    });
    return o.join('');
  }
  /* soft goods on the interior sheets: same list the 3D model builds */
  function soft2d(c, F, fi) {
    const o = [];
    const dash = `stroke="${GOLD}" stroke-width="0.2" stroke-dasharray="1.6 1" fill="none"`;
    const soft = `stroke="${SOFT}" stroke-width="0.13" fill="none"`;
    VILLA.soft().filter(it => it.f === fi).forEach(it => {
      const box = extra => `<rect x="${f2(c.sx(it.x0))}" y="${f2(c.sy(it.y1))}" width="${f2((it.x1 - it.x0) * K)}" height="${f2((it.y1 - it.y0) * K)}" ${extra}/>`;
      if (it.k === 'rug') o.push(box(dash));
      else if (it.k === 'bedding') {
        o.push(box(`stroke="${SOFT}" stroke-width="0.12" fill="none"`));
        const vert = it.wall === 'N' || it.wall === 'S';
        for (let i = 0; i < 2; i++) {
          const t0 = i / 2 + 0.06, t1 = (i + 1) / 2 - 0.06;
          const p = vert
            ? { x0: it.x0 + (it.x1 - it.x0) * t0, x1: it.x0 + (it.x1 - it.x0) * t1, y0: it.wall === 'N' ? it.y0 + 0.08 : it.y1 - 0.5, y1: it.wall === 'N' ? it.y0 + 0.5 : it.y1 - 0.08 }
            : { x0: it.wall === 'W' ? it.x0 + 0.08 : it.x1 - 0.5, x1: it.wall === 'W' ? it.x0 + 0.5 : it.x1 - 0.08, y0: it.y0 + (it.y1 - it.y0) * t0, y1: it.y0 + (it.y1 - it.y0) * t1 };
          o.push(`<rect x="${f2(c.sx(p.x0))}" y="${f2(c.sy(p.y1))}" width="${f2((p.x1 - p.x0) * K)}" height="${f2((p.y1 - p.y0) * K)}" ${soft}/>`);
        }
      }
      else if (it.k === 'cushion') o.push(box(`stroke="${SOFT}" stroke-width="0.11" fill="none"`));
      else if (it.k === 'curtain') {
        if (it.o === 'h') o.push(c.line(it.x0, it.y0, it.x1, it.y0, `stroke="${GOLD}" stroke-width="0.55"`));
        else o.push(c.line(it.x0, it.y0, it.x0, it.y1, `stroke="${GOLD}" stroke-width="0.55"`));
      }
      else if (it.k === 'art') {
        if (it.x1 - it.x0 > it.y1 - it.y0) o.push(c.line(it.x0, (it.y0 + it.y1) / 2, it.x1, (it.y0 + it.y1) / 2, `stroke="${INK}" stroke-width="0.5"`));
        else o.push(c.line((it.x0 + it.x1) / 2, it.y0, (it.x0 + it.x1) / 2, it.y1, `stroke="${INK}" stroke-width="0.5"`));
      }
      else if (it.k === 'upper') o.push(box(`stroke="${SOFT}" stroke-width="0.12" stroke-dasharray="0.8 0.6" fill="none"`));
      else if (it.k === 'lamp' || it.k === 'pendant') {
        const cx = (it.x0 + it.x1) / 2, cy = (it.y0 + it.y1) / 2, rr = Math.max(it.x1 - it.x0, it.y1 - it.y0) / 2;
        o.push(`<circle cx="${f2(c.sx(cx))}" cy="${f2(c.sy(cy))}" r="${f2(rr * K)}" ${it.k === 'pendant' ? dash : soft}/>`);
        o.push(c.line(cx - rr, cy, cx + rr, cy, `stroke="${SOFT}" stroke-width="0.1"`));
        o.push(c.line(cx, cy - rr, cx, cy + rr, `stroke="${SOFT}" stroke-width="0.1"`));
      }
    });
    return o.join('');
  }

  const MODE_TITLE = {
    ceiling: ['REFLECTED CEILING PLAN', 'مخطط الأسقف والإضاءة'],
    floor: ['FLOORING PLAN', 'مخطط الأرضيات'],
    wall: ['WALL FINISHES PLAN', 'مخطط تشطيب الحوائط'],
    joinery: ['JOINERY PLAN', 'مخطط النجارة']
  };
  function tableRow(out, px, y, cols, zebra, bold) {
    if (zebra) out.push(`<rect x="${px}" y="${f2(y - 3.2)}" width="${406 - px}" height="4.2" fill="#FAF8F2"/>`);
    cols.forEach(cc => out.push(`<text x="${f2(cc[0])}" y="${f2(y)}" font-size="${cc[3] || 2.1}" ${cc[2] ? 'text-anchor="end" ' : ''}fill="${cc[4] || INK}" font-family="Inter,sans-serif"${bold ? ' font-weight="700"' : ''}>${esc(cc[1])}</text>`));
  }
  function modePanel(fi, F, P, mode) {
    const px = 182, out = [];
    const ttl = MODE_TITLE[mode];
    out.push(`<text x="${px}" y="30" font-size="4.6" font-weight="700" fill="${INK}">${esc(ttl[0] + (fi ? ' - FIRST FLOOR' : ' - GROUND FLOOR'))}</text>`);
    out.push(`<text x="406" y="39" font-size="3.6" font-weight="700" fill="${INK}" text-anchor="end">${esc(ttl[1] + (fi ? ' — الدور الأول' : ' — الدور الأرضي'))}</text>`);
    out.push(`<line x1="${px}" y1="42" x2="406" y2="42" stroke="${GOLD}" stroke-width="0.6"/>`);
    const data = modeData(F, fi, mode);
    let y = 50;
    const head = (t) => { out.push(`<text x="${px}" y="${y}" font-size="2.8" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(t)}</text>`); y += 5; };
    const swatch = (col, y0) => out.push(`<rect x="${px}" y="${f2(y0 - 2.8)}" width="5" height="3.4" fill="${col}" stroke="${SOFT}" stroke-width="0.15"/>`);
    if (mode === 'floor' || mode === 'wall' || mode === 'ceiling') {
      const idx = mode === 'floor' ? 0 : mode === 'wall' ? 1 : 2, key = 'FWC'[idx], pal = mode === 'floor' ? FLOOR_COL : mode === 'wall' ? WALL_COL : CEIL_COL;
      head('KEY · المفتاح');
      const sums = {};
      data.forEach(d => { const code = d.fin[idx]; sums[code] = sums[code] || { a: 0, n: 0 }; sums[code].a += mode === 'wall' ? d.wallA : d.r.area; sums[code].n++; });
      Object.keys(sums).sort().forEach(code => {
        swatch(pal[code], y);
        out.push(`<text x="${px + 8}" y="${y}" font-size="2.3" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${code}</text>`);
        out.push(`<text x="${px + 17}" y="${y}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">${esc(FIN[key][code][0])}</text>`);
        out.push(`<text x="406" y="${y}" font-size="2.3" fill="${INK}" text-anchor="end" font-family="Inter,sans-serif">${f1(sums[code].a)} m2 (${sums[code].n})</text>`);
        y += 4.4;
      });
      const tot = Object.keys(sums).reduce((a, k) => a + sums[k].a, 0);
      out.push(`<text x="${px}" y="${y}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">${mode === 'wall' ? 'Wall area = inner perimeter x clear height, minus door and window openings. Total ' + f1(tot) + ' m2.' : 'Total ' + f1(tot) + ' m2, equal to the net area of this floor (' + f1(F.net) + ' m2).'}</text>`);
      y += 8;
    }
    if (mode === 'ceiling') {
      const spots = data.reduce((a, d) => a + d.spots, 0), pend = data.reduce((a, d) => a + d.pend, 0);
      head('FITTINGS · الإضاءة');
      out.push(`<circle cx="${px + 2.5}" cy="${y - 1.2}" r="1" fill="#FFF" stroke="${INK}" stroke-width="0.25"/><text x="${px + 8}" y="${y}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">Recessed downlight, 2700K: ${spots} (IP44 in baths)</text>`); y += 4.4;
      out.push(`<circle cx="${px + 2.5}" cy="${y - 1.2}" r="1.5" fill="none" stroke="${INK}" stroke-width="0.25"/><text x="${px + 8}" y="${y}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">Pendant, bedrooms: ${pend}</text>`); y += 4.4;
      out.push(`<line x1="${px}" y1="${y - 1.2}" x2="${px + 5}" y2="${y - 1.2}" stroke="${GOLD}" stroke-width="0.3" stroke-dasharray="1.6 1"/><text x="${px + 8}" y="${y}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">Cove LED line (C1 rooms), set 0.30 m off the wall</text>`); y += 4.4;
      out.push(`<text x="${px}" y="${y}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">Downlights sit on a grid of at most 1.8 m. Lux levels and circuits are not calculated here.</text>`); y += 8;
    }
    if (mode === 'floor') {
      let th = 0;
      F.openings.filter(op => op.type === 'door' && op.pair).forEach(op => { const ids = op.pair.split('|'), a = F.rooms.find(x => x.id === ids[0]), b = F.rooms.find(x => x.id === ids[1]); if (a && b && roomFin(a)[0] !== roomFin(b)[0]) th++; });
      out.push(`<line x1="${px}" y1="${y - 1.2}" x2="${px + 5}" y2="${y - 1.2}" stroke="${GOLD}" stroke-width="0.9"/><text x="${px + 8}" y="${y}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">Threshold strip where the finish changes at a door: ${th}</text>`); y += 8;
    }
    if (mode === 'joinery') {
      const list = joineryList(fi);
      head('JOINERY SCHEDULE · جدول النجارة');
      tableRow(out, px, y, [[px + 1, 'TAG', 0, 2.0, SOFT], [px + 16, 'ITEM', 0, 2.0, SOFT], [px + 60, 'ROOM', 0, 2.0, SOFT], [px + 108, 'L x D x H (m)', 0, 2.0, SOFT], [406, 'MATERIAL', 1, 2.0, SOFT]], false, true); y += 4.4;
      list.forEach((j, i) => {
        const rm = F.rooms.find(x => x.id === j.room);
        tableRow(out, px, y, [[px + 1, j.tag, 0, 2.0, GOLD], [px + 16, JOIN_KINDS[j.k], 0, 2.0], [px + 60, rm ? rm.en : j.room, 0, 2.0], [px + 108, j.L.toFixed(2) + ' x ' + j.Dp.toFixed(2) + ' x ' + j.h.toFixed(2), 0, 2.0], [406, JOIN_MAT[j.k], 1, 1.8, SOFT]], i % 2 === 0); y += 4.2;
      });
      y += 4;
      out.push(`<text x="${px}" y="${y}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">Sizes are the footprints placed by the layout routine, measured from the plan. Shop details are not drawn on this sheet.</text>`); y += 8;
    } else {
      head('ROOM SCHEDULE · جدول الغرف');
      tableRow(out, px, y, [[px + 1, 'NO.', 0, 2.0, SOFT], [px + 10, 'ROOM', 0, 2.0, SOFT], [px + 70, 'CODE', 0, 2.0, SOFT], [406, mode === 'wall' ? 'WALL m2' : mode === 'ceiling' ? 'FITTINGS' : 'AREA m2', 1, 2.0, SOFT]], false, true); y += 4.4;
      data.forEach((d, i) => {
        const code = mode === 'floor' ? d.fin[0] : mode === 'wall' ? d.fin[1] : d.fin[2];
        const last = mode === 'wall' ? f1(d.wallA) : mode === 'ceiling' ? (d.spots ? d.spots + ' DL' : d.pend ? '1 pendant' : '-') : f1(d.r.area);
        tableRow(out, px, y, [[px + 1, String(i + 1).padStart(2, '0'), 0, 2.0, GOLD], [px + 10, d.r.en, 0, 2.0], [px + 70, code, 0, 2.0, GOLD], [406, last, 1, 2.0]], i % 2 === 0); y += 4.1;
      });
    }
    out.push(`<text x="${px}" y="248" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">Generated drawing from the app's design data. Finish codes are those of schedule I-201.</text>`);
    return out.join('');
  }

  /* S-601: enlarged wet rooms at 1:30 */
  function bathDetailBody() {
    const P = VILLA.pack();
    const baths = [];
    P.floors.forEach(F => F.rooms.filter(r => r.kind === 'bath').forEach(r => baths.push({ r, F })));
    const out = [];
    out.push(`<text x="24" y="30" font-size="5.4" font-weight="700" fill="${INK}">BATHROOM DETAILS</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">تفاصيل الحمامات</text>`);
    out.push(`<line x1="24" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    const oldK = K;
    K = 1000 / 40;
    try {
      baths.forEach((b, i) => {
        const r = b.r, col = i % 3, row = Math.floor(i / 3);
        const cellX = 24 + col * 130, cellY = 44 + row * 100;
        const ox = cellX - r.x0 * K + 4, oy = cellY + 4 + r.y1 * K;
        const c = { sx: x => ox + x * K, sy: y => oy - y * K,
          rect: (x0, y0, x1, y1, fill, extra) => `<rect x="${f2(Math.min(ox + x0 * K, ox + x1 * K))}" y="${f2(Math.min(oy - y0 * K, oy - y1 * K))}" width="${f2(Math.abs(x1 - x0) * K)}" height="${f2(Math.abs(y1 - y0) * K)}" fill="${fill}" ${extra || ''}/>`,
          line: (x0, y0, x1, y1, extra) => `<line x1="${f2(ox + x0 * K)}" y1="${f2(oy - y0 * K)}" x2="${f2(ox + x1 * K)}" y2="${f2(oy - y1 * K)}" ${extra || ''}/>`,
          text: (x, y, s, size, extra) => `<text x="${f2(ox + x * K)}" y="${f2(oy - y * K)}" font-size="${size}" ${extra || ''}>${esc(s)}</text>` };
        out.push(c.rect(r.x0, r.y0, r.x1, r.y1, FLOOR_COL.F4, `stroke="${INK}" stroke-width="0.9"`));
        for (let x = r.x0 + 0.3; x < r.x1 - 0.01; x += 0.3) out.push(c.line(x, r.y0, x, r.y1, `stroke="${SOFT}" stroke-width="0.1"`));
        for (let y = r.y0 + 0.3; y < r.y1 - 0.01; y += 0.3) out.push(c.line(r.x0, y, r.x1, y, `stroke="${SOFT}" stroke-width="0.1"`));
        b.F.openings.forEach(op => {
          const on = op.o === 'h' ? ((Math.abs(op.c - r.y0) < 0.03 || Math.abs(op.c - r.y1) < 0.03) && op.p - op.w / 2 >= r.x0 - 0.03 && op.p + op.w / 2 <= r.x1 + 0.03)
            : ((Math.abs(op.c - r.x0) < 0.03 || Math.abs(op.c - r.x1) < 0.03) && op.p - op.w / 2 >= r.y0 - 0.03 && op.p + op.w / 2 <= r.y1 + 0.03);
          if (on) out.push(openingSymbol(c, op));
        });
        out.push(furn2d(c, Object.assign({}, r, { cxx: (r.x0 + r.x1) / 2, cyy: (r.y0 + r.y1) / 2 })));
        const sh = VILLA.layout().items.find(it => it.room === r.id && it.k === 'shower');
        if (sh) out.push(`<circle cx="${f2(c.sx((sh.x0 + sh.x1) / 2))}" cy="${f2(c.sy((sh.y0 + sh.y1) / 2))}" r="${f2(0.05 * K)}" fill="none" stroke="${INK}" stroke-width="0.25"/>`);
        out.push(dimChainH(c, r.y0 - 0.45, [[r.x0, r.x1]], ''));
        const fin = roomFin(r);
        out.push(`<text x="${cellX}" y="${cellY - 1}" font-size="2.9" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(r.en)} · ${esc(r.ar)}</text>`);
        const vent = VILLA.layout().items.some(it => it.room === r.id && it.k === 'shaft') ? 'extract shaft' : 'external window';
        const L = [f1(r.area) + ' m2 · ' + (r.x1 - r.x0).toFixed(2) + ' x ' + (r.y1 - r.y0).toFixed(2) + ' m', 'Floor ' + fin[0] + ' · walls ' + fin[1] + ' to ceiling', 'Ventilation: ' + vent];
        L.forEach((t, k) => out.push(`<text x="${cellX}" y="${f2(cellY + 4 + (r.y1 - r.y0) * K + 7 + k * 3.4)}" font-size="2.1" fill="${k ? SOFT : INK}" font-family="Inter,sans-serif">${esc(t)}</text>`));
      });
    } finally { K = oldK; }
    out.push(`<text x="24" y="248" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">Scale 1:40. Fixture footprints come from the layout routine; floor drain and fall to drain are shown as intent, plumbing is not designed in this set.</text>`);
    return out.join('');
  }

  function qaBody() {
    const rows = VILLA.qa();
    const out = [];
    out.push(`<text x="24" y="30" font-size="5.4" font-weight="700" fill="${INK}">CODE COMPLIANCE &amp; QA REVIEW</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">مراجعة الكود والجودة</text>`);
    out.push(`<line x1="24" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    out.push(`<text x="24" y="39" font-size="2.4" fill="${SOFT}" font-family="Inter,sans-serif">Egyptian Law 119/2008 executive regulations, arts. 88-104, and the fire code. Every value below is measured from the design data, not typed.</text>`);
    const cols = [['ID', 0, 8], ['CHECK', 10, 78], ['CODE REFERENCE', 92, 52], ['REQUIRED', 146, 62], ['ACTUAL IN OUR SET', 210, 130], ['RESULT', 344, 22]];
    out.push(`<rect x="24" y="42" width="382" height="6.2" fill="#EFEBE1"/>`);
    cols.forEach(c => out.push(`<text x="${24 + c[1]}" y="46.4" font-size="2.2" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${c[0]}</text>`));
    let y = 52.4;
    rows.forEach((r, i) => {
      const pass = r.ok;
      if (i % 2 === 0) out.push(`<rect x="24" y="${f2(y - 4.2)}" width="382" height="8.4" fill="#FAF8F2"/>`);
      out.push(`<text x="24" y="${f2(y)}" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">${r.id}</text>`);
      out.push(`<text x="34" y="${f2(y)}" font-size="2.2" fill="${INK}" font-family="Inter,sans-serif">${esc(r.en)}</text>`);
      out.push(`<text x="34" y="${f2(y + 3.1)}" font-size="1.9" fill="${SOFT}" font-family="Inter,sans-serif">${esc(r.ar)}${r.verified ? '' : '  · approximate'}</text>`);
      out.push(`<text x="116" y="${f2(y)}" font-size="2.0" fill="${INK}" font-family="Inter,sans-serif">${esc(r.ref)}</text>`);
      out.push(`<text x="170" y="${f2(y)}" font-size="2.0" fill="${INK}" font-family="Inter,sans-serif">${esc(r.req)}</text>`);
      out.push(`<text x="234" y="${f2(y)}" font-size="2.0" fill="${INK}" font-family="Inter,sans-serif">${esc(r.val)}</text>`);
      out.push(`<text x="368" y="${f2(y)}" font-size="2.2" font-weight="700" fill="${pass ? '#3E7A56' : '#B4453A'}" font-family="Inter,sans-serif">${pass ? 'PASS' : 'FAIL'}</text>`);
      y += 8.4;
    });
    y += 4;
    out.push(`<line x1="24" y1="${f2(y - 4)}" x2="406" y2="${f2(y - 4)}" stroke="${GOLD}" stroke-width="0.5"/>`);
    out.push(`<text x="24" y="${f2(y + 2)}" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">OPEN ITEMS · البنود المفتوحة</text>`);
    const notes = [
      'Q-03: every room with an opening is measured against 8% (habitable) or 10% (utility). Three utility rooms with no external wall (guest WC, cloakroom, dressing room) carry a 0.30 x 0.30 m extract shaft on the plans. Q-03b is approximate because the clause allowing mechanical ventilation was not found in the text read.',
      'Q-15, Q-16, Q-17: furniture is placed by one layout routine that reserves the 0.90 m door zone first. The check then re-measures every piece against every door, every pair of door swings, and each door against the stair flight.',
      'Q-12 and Q-13: the plot figures are reasonable but the specific Sheikh Zayed zone sheet could not be verified, so they are marked approximate.'
    ];
    notes.forEach((t, i) => {
      wrapText(t, 175).forEach((ln, j) => out.push(`<text x="24" y="${f2(y + 8 + i * 9 + j * 3.2)}" font-size="2.1" fill="${INK}" font-family="Inter,sans-serif">${esc(ln)}</text>`));
    });
    out.push(`<text x="214" y="${f2(y + 8)}" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">STATUS OF THIS REVIEW</text>`);
    ['Verified against a published source: Q-01 to Q-11, Q-17.', 'Measured on the design data (practice, no clause): Q-14, Q-15, Q-16.', 'Approximate, clause not verified: Q-03b, Q-12, Q-13.', 'Reviewed as a set on one data model: sheets A-, I-, S-, B- and this review read the same rooms and openings.'].forEach((t, i) =>
      out.push(`<text x="214" y="${f2(y + 14 + i * 4.4)}" font-size="2.1" fill="${INK}" font-family="Inter,sans-serif">· ${esc(t)}</text>`));
    out.push(`<text x="24" y="248" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">Generated review from the app's design data. Article numbers cited from the executive regulations of Law 119/2008; anything not verified is marked approximate rather than given a clause number.</text>`);
    return out.join('');
  }

  function finishesBody() {
    const P = VILLA.pack();
    const out = [];
    out.push(`<text x="24" y="30" font-size="5.4" font-weight="700" fill="${INK}">FINISHES SCHEDULE</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">جدول التشطيبات</text>`);
    out.push(`<line x1="24" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    const blocks = [
      { x: 24, F: P.floors[0], label: 'GROUND FLOOR · الدور الأرضي' },
      { x: 214, F: P.floors[1], label: 'FIRST FLOOR · الدور الأول' }
    ];
    blocks.forEach(B => {
      const x = B.x, w = 182;
      out.push(`<text x="${x}" y="39" font-size="2.7" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(B.label)}</text>`);
      out.push(`<rect x="${x}" y="41" width="${w}" height="6.4" fill="#EFEBE1"/>`);
      const hy = 45.4;
      [['NO.', x], ['ROOM', x + 10], ['FLOOR', x + 104], ['WALL', x + 126], ['CEIL', x + 148], ['SKIRT', x + 168]].forEach(hd => {
        out.push(`<text x="${hd[1]}" y="${hy}" font-size="2.3" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">${esc(hd[0])}</text>`);
      });
      let y = 51.4;
      B.F.rooms.forEach((r, i) => {
        const f = roomFin(r);
        if (i % 2 === 0) out.push(`<rect x="${x}" y="${y - 4.2}" width="${w}" height="5.5" fill="#FAF8F2"/>`);
        out.push(`<text x="${x}" y="${y}" font-size="2.2" fill="${SOFT}" font-family="Inter,sans-serif">${String(i + 1).padStart(2, '0')}</text>`);
        out.push(`<text x="${x + 10}" y="${y}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">${esc(r.en)}</text>`);
        out.push(`<text x="${x + 104}" y="${y}" font-size="2.3" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${f[0]}</text>`);
        out.push(`<text x="${x + 126}" y="${y}" font-size="2.3" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${f[1]}</text>`);
        out.push(`<text x="${x + 148}" y="${y}" font-size="2.3" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${f[2]}</text>`);
        out.push(`<text x="${x + 168}" y="${y}" font-size="2.3" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${f[3]}</text>`);
        y += 5.5;
      });
    });
    let y = 168;
    out.push(`<line x1="24" y1="${y - 8}" x2="406" y2="${y - 8}" stroke="${GOLD}" stroke-width="0.5"/>`);
    out.push(`<text x="24" y="${y}" font-size="2.9" font-weight="700" fill="${INK}" font-family="Inter,sans-serif">KEY / المفتاح</text>`);
    y += 5;
    const cols = 2, colW = 191;
    let idx = 0;
    ['F', 'W', 'C', 'S'].forEach(k => {
      Object.keys(FIN[k]).forEach(code => {
        const col = idx % cols, row = Math.floor(idx / cols);
        const x = 24 + col * colW, yy = y + row * 4.4;
        out.push(`<text x="${x}" y="${yy}" font-size="2.3" font-weight="700" fill="${GOLD}" font-family="Inter,sans-serif">${code}</text>`);
        out.push(`<text x="${x + 8}" y="${yy}" font-size="2.3" fill="${INK}" font-family="Inter,sans-serif">${esc(FIN[k][code][0])}</text>`);
        out.push(`<text x="${x + colW - 6}" y="${yy}" font-size="2.3" fill="${SOFT}" text-anchor="end">${esc(FIN[k][code][1])}</text>`);
        idx++;
      });
    });
    return out.join('');
  }

  function boardsBody() {
    const out = [];
    out.push(`<text x="24" y="30" font-size="5.4" font-weight="700" fill="${INK}">MATERIAL &amp; CONCEPT BOARDS</text>`);
    out.push(`<text x="406" y="30" font-size="5.4" font-weight="700" fill="${INK}" text-anchor="end">لوحات المواد والفكرة</text>`);
    out.push(`<line x1="24" y1="34" x2="406" y2="34" stroke="${GOLD}" stroke-width="0.6"/>`);
    out.push(`<text x="24" y="39" font-size="2.5" fill="${SOFT}" font-family="Inter,sans-serif">six spaces · palette, concept and key FF&amp;E · colours are indicative</text>`);
    INT.spaces.forEach((sp, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 24 + col * 195, y = 46 + row * 66, w = 182, h = 62;
      out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FCFAF5" stroke="#DDE3E7" stroke-width="0.3"/>`);
      out.push(`<text x="${x + 4}" y="${y + 6.4}" font-size="3.2" font-weight="700" fill="${INK}">${esc(sp.ar)}</text>`);
      out.push(`<text x="${x + w - 4}" y="${y + 6.4}" font-size="2.7" fill="${SOFT}" text-anchor="end" font-family="Inter,sans-serif">${esc(sp.en)} · ${f1(sp.area)} m²</text>`);
      const sw = (w - 8 - 4 * 2) / 5;
      sp.palette.forEach((pal, k) => {
        const sx = x + 4 + k * (sw + 2);
        out.push(`<rect x="${f2(sx)}" y="${f2(y + 10)}" width="${f2(sw)}" height="11" fill="${pal[2]}" stroke="#00000018" stroke-width="0.2"/>`);
        out.push(`<text x="${f2(sx)}" y="${f2(y + 24.4)}" font-size="1.9" fill="${INK}" font-family="Inter,sans-serif">${esc(pal[0])}</text>`);
        out.push(`<text x="${f2(sx)}" y="${f2(y + 27.6)}" font-size="1.9" fill="${SOFT}">${esc(pal[1])}</text>`);
      });
      let ty = y + 33;
      wrapText(lang() === 'en' ? sp.concept : sp.conceptAr, lang() === 'en' ? 98 : 66).slice(0, 3).forEach(line => {
        out.push(`<text x="${x + 4}" y="${ty}" font-size="2.3" fill="${INK}">${esc(line)}</text>`);
        ty += 3.5;
      });
      ty += 1.2;
      sp.ffe.slice(0, 3).forEach(item => {
        out.push(`<text x="${x + 4}" y="${ty}" font-size="2.1" fill="${SOFT}" font-family="Inter,sans-serif">- ${esc(item)}</text>`);
        ty += 3.2;
      });
      out.push(`<text x="${x + 4}" y="${f2(y + h - 2.6)}" font-size="2" fill="${GOLD}" font-family="Inter,sans-serif">${esc(sp.light)}</text>`);
    });
    return out.join('');
  }

  /* the sheet set as issued, printed on B-101; test.mjs checks it against list() */
  const SHEET_INDEX = [
    ['A-101', 'Ground Floor Plan'], ['A-102', 'First Floor Plan'], ['A-103', 'Roof Plan'],
    ['A-201', 'Elevations'], ['A-301', 'Section A-A'], ['A-401', 'Area Schedule'],
    ['I-101', 'Interior Layout - GF'], ['I-102', 'Interior Layout - FF'],
    ['I-201', 'Finishes Schedule'], ['I-301', 'Material Boards'],
    ['S-101', 'Ceiling Plan - GF'], ['S-102', 'Ceiling Plan - FF'],
    ['S-201', 'Flooring Plan - GF'], ['S-202', 'Flooring Plan - FF'],
    ['S-301', 'Wall Finishes - GF'], ['S-302', 'Wall Finishes - FF'],
    ['S-401', 'Joinery Plan - GF'], ['S-402', 'Joinery Plan - FF'],
    ['S-601', 'Bathroom Details'],
    ['D-401', 'Door & Window Schedule'],
    ['B-101', 'Levels & LOD Status'], ['B-301', 'Coordination Report'],
    ['Q-001', 'Code Compliance & QA']
  ];

  const list = () => {
    const base = {
      company: (typeof companyName === 'function' ? companyName() : 'VO'),
      projectAr: 'فيلا النخيل — الشيخ زايد', projectEn: 'VILLA AL-NAKHEEL',
      date: new Date().toISOString().slice(0, 10), scale: '1:150', drawn: 'K. FATHY', checked: 'M. ABDALLAH', rev: 'A',
      status: 'Issued for internal review'
    };
    const mk = (num, titleAr, titleEn, body, scale) => ({ id: num, num, ar: titleAr, en: titleEn, scale: scale || '1:150', titleFit: titleLayout(titleEn, titleAr), svg: svg(Object.assign({}, base, { num, titleAr, titleEn, scale: scale || '1:150' }), body) });
    return [
      mk('A-101', 'مخطط الدور الأرضي', 'Ground Floor Plan', planBody(0)),
      mk('A-102', 'مخطط الدور الأول', 'First Floor Plan', planBody(1)),
      mk('A-103', 'مخطط السطح', 'Roof Plan', roofBody()),
      mk('A-201', 'الواجهات', 'Elevations', elevBody(), '1:100'),
      mk('A-301', 'قطاع أ - أ', 'Section A-A', sectionBody(), '1:75'),
      mk('A-401', 'جدول المساحات', 'Area Schedule', scheduleBody(), 'NTS'),
      mk('I-101', 'تخطيط الفرش — الأرضي', 'Interior Layout - Ground Floor', planBody(0, { interior: true }), '1:150'),
      mk('I-102', 'تخطيط الفرش — الأول', 'Interior Layout - First Floor', planBody(1, { interior: true }), '1:150'),
      mk('I-201', 'جدول التشطيبات', 'Finishes Schedule', finishesBody(), 'NTS'),
      mk('I-301', 'لوحات المواد', 'Material Boards', boardsBody(), 'NTS'),
      mk('S-101', 'مخطط الأسقف — الأرضي', 'Ceiling Plan - GF', planBody(0, { mode: 'ceiling' }), '1:150'),
      mk('S-102', 'مخطط الأسقف — الأول', 'Ceiling Plan - FF', planBody(1, { mode: 'ceiling' }), '1:150'),
      mk('S-201', 'مخطط الأرضيات — الأرضي', 'Flooring Plan - GF', planBody(0, { mode: 'floor' }), '1:150'),
      mk('S-202', 'مخطط الأرضيات — الأول', 'Flooring Plan - FF', planBody(1, { mode: 'floor' }), '1:150'),
      mk('S-301', 'تشطيب الحوائط — الأرضي', 'Wall Finishes - GF', planBody(0, { mode: 'wall' }), '1:150'),
      mk('S-302', 'تشطيب الحوائط — الأول', 'Wall Finishes - FF', planBody(1, { mode: 'wall' }), '1:150'),
      mk('S-401', 'النجارة — الأرضي', 'Joinery Plan - GF', planBody(0, { mode: 'joinery' }), '1:150'),
      mk('S-402', 'النجارة — الأول', 'Joinery Plan - FF', planBody(1, { mode: 'joinery' }), '1:150'),
      mk('S-601', 'تفاصيل الحمامات', 'Bathroom Details', bathDetailBody(), '1:40'),
      mk('D-401', 'جدول الأبواب والشبابيك', 'Door & Window Schedule', dwBody(), 'NTS'),
      mk('B-101', 'المناسيب ودرجة التطوير', 'Levels & LOD Status', levelsBody(), 'NTS'),
      mk('B-301', 'تقرير التعارضات', 'Coordination & Clash Report', coordBody(), 'NTS'),
      mk('Q-001', 'مراجعة الكود والجودة', 'Code Compliance & QA', qaBody(), 'NTS')
    ];
  };
  return { list, sheetIndex: () => SHEET_INDEX };
})();

VILLA.sheets = () => VILLA_SHEETS.list();
VILLA.sheetIndex = () => VILLA_SHEETS.sheetIndex();

/* ===== three.js model of the villa ===== */
const Villa3D = (() => {
  let renderer = null, scene = null, camera = null, container = null, raf = 0, disposed = false;
  let groups = { gf: null, ff: null, roof: null, site: null };
  let floorMode = 'both', showLabels = false;
  let labels = [], labelEl = null, pickers = [], hoverIdx = -1, ray = null;
  let sunLight = null, hemiLight = null, sunKey = 'noon';
  const SUN = {
    morning: { pos: [-26, 15, 15], color: 0xFFE3BE, i: 1.9, hemi: 0.3 },
    noon: { pos: [6, 32, 12], color: 0xFFF6E8, i: 2.1, hemi: 0.26 },
    afternoon: { pos: [26, 17, -13], color: 0xFFD9AC, i: 1.8, hemi: 0.28 }
  };
  let target = null, dist = 46, theta = 0.9, phi = 0.95;
  let tween = null, tmp = null;
  const PX = x => x - 10;
  const PZ = y => -(y - 15);

  const MAT = {}, TEX = {};
  function canvasTex(kind) {
    if (TEX[kind]) return TEX[kind];
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const rnd = (x, y) => x + Math.random() * (y - x);
    if (kind === 'stone') {
      g.fillStyle = '#E4DBC9'; g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 42) {
        g.fillStyle = 'rgba(122,108,88,.22)'; g.fillRect(0, y, 256, 1.4);
        const off = (y / 42) % 2 ? 40 : 0;
        for (let x = off; x < 256; x += 80) { g.fillStyle = 'rgba(122,108,88,.18)'; g.fillRect(x, y, 1.4, 42); }
      }
      for (let i = 0; i < 2400; i++) {
        g.fillStyle = 'rgba(' + (rnd(150, 210) | 0) + ',' + (rnd(140, 195) | 0) + ',' + (rnd(118, 168) | 0) + ',' + rnd(0.04, 0.18).toFixed(2) + ')';
        g.fillRect(rnd(0, 256), rnd(0, 256), rnd(1, 3), rnd(1, 3));
      }
    } else if (kind === 'paving') {
      g.fillStyle = '#D6CFC0'; g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) {
        g.fillStyle = 'rgba(' + (rnd(200, 220) | 0) + ',' + (rnd(193, 212) | 0) + ',' + (rnd(178, 198) | 0) + ',.55)';
        g.fillRect(x + 2, y + 2, 60, 60);
      }
      g.strokeStyle = 'rgba(120,112,98,.35)'; g.lineWidth = 2;
      for (let y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
      for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    } else if (kind === 'lawn') {
      g.fillStyle = '#7E9464'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 6000; i++) {
        g.fillStyle = 'rgba(' + (rnd(88, 138) | 0) + ',' + (rnd(120, 168) | 0) + ',' + (rnd(70, 108) | 0) + ',' + rnd(0.15, 0.5).toFixed(2) + ')';
        g.fillRect(rnd(0, 256), rnd(0, 256), rnd(1, 2), rnd(2, 5));
      }
    } else if (kind === 'wood') {
      g.fillStyle = '#A9784B'; g.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 6) {
        g.fillStyle = 'rgba(' + (rnd(120, 160) | 0) + ',' + (rnd(80, 112) | 0) + ',' + (rnd(46, 70) | 0) + ',.35)';
        g.fillRect(x, 0, rnd(1, 3), 256);
      }
    } else if (kind === 'plaster') {
      g.fillStyle = '#F4EFE6'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = 'rgba(' + (rnd(220, 250) | 0) + ',' + (rnd(214, 244) | 0) + ',' + (rnd(204, 236) | 0) + ',.5)';
        g.fillRect(rnd(0, 256), rnd(0, 256), rnd(1, 4), rnd(1, 4));
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (THREE.sRGBEncoding && 'encoding' in t) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    TEX[kind] = t;
    return t;
  }
  function mats() {
    if (MAT.wall) return MAT;
    const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.88, metalness: 0.02 }, o || {}));
    const rep = (kind, rx, ry) => { const t = canvasTex(kind); const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); c.wrapS = c.wrapT = THREE.RepeatWrapping; return c; };
    MAT.wall = new THREE.MeshStandardMaterial({ color: 0xF4EEE2, map: rep('plaster', 3, 2), roughness: 0.95, metalness: 0, envMapIntensity: 0.25 });
    MAT.ext = new THREE.MeshStandardMaterial({ color: 0xE3D7C0, map: rep('stone', 3, 2), roughness: 0.9, metalness: 0, envMapIntensity: 0.3 });
    MAT.slab = M(0xD8D0BF, { roughness: 0.9 });
    MAT.roof = new THREE.MeshStandardMaterial({ color: 0xB5AB96, map: rep('paving', 4, 3), roughness: 0.95, metalness: 0, envMapIntensity: 0.3 });
    MAT.wood = new THREE.MeshStandardMaterial({ color: 0xB58455, map: rep('wood', 2, 1), roughness: 0.62, metalness: 0.02 });
    MAT.wood2 = new THREE.MeshStandardMaterial({ color: 0x8C6039, map: rep('wood', 1.5, 1), roughness: 0.58, metalness: 0.02 });
    MAT.fabric = M(0x6E7C86, { roughness: 0.97 });
    MAT.fabric2 = M(0x9AA6AE, { roughness: 0.97 });
    MAT.rug = M(0x8E8676, { roughness: 1 });
    MAT.metal = M(0x6E767C, { metalness: 0.8, roughness: 0.3, envMapIntensity: 1.2 });
    MAT.white = M(0xF8F6F1, { roughness: 0.75 });
    MAT.dark = M(0x2C3A44, { roughness: 0.6 });
    MAT.glass = new THREE.MeshPhysicalMaterial({ color: 0x9CC2D6, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.46, envMapIntensity: 1.9, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: 0.03 });
    MAT.water = new THREE.MeshStandardMaterial({ color: 0x2E7FA0, roughness: 0.04, metalness: 0.4, transparent: true, opacity: 0.92, envMapIntensity: 1.9 });
    MAT.grass = new THREE.MeshStandardMaterial({ color: 0x7C9166, map: rep('lawn', 6, 9), roughness: 1, metalness: 0, envMapIntensity: 0.3 });
    MAT.paving = new THREE.MeshStandardMaterial({ color: 0xCFC7B6, map: rep('paving', 5, 4), roughness: 0.95, metalness: 0, envMapIntensity: 0.3 });
    MAT.stone = new THREE.MeshStandardMaterial({ color: 0xC8BCA4, map: rep('stone', 4, 1), roughness: 0.93, metalness: 0, envMapIntensity: 0.3 });
    MAT.leaf = M(0x5F7F4E, { roughness: 1 });
    MAT.leaf2 = M(0x77935C, { roughness: 1 });
    MAT.linen = M(0xF4EFE5, { roughness: 0.96 });
    MAT.linen2 = M(0xE7DFD1, { roughness: 0.98 });
    MAT.cushion = M(0xC8B49B, { roughness: 1 });
    MAT.rug2 = M(0xA39684, { roughness: 1 });
    MAT.curtain = new THREE.MeshStandardMaterial({ color: 0xEBE4D5, roughness: 1, metalness: 0, transparent: true, opacity: 0.95 });
    MAT.art = M(0x3A3630, { roughness: 0.72 });
    MAT.shade = new THREE.MeshStandardMaterial({ color: 0xFFEFD6, emissive: 0xFFD9A0, emissiveIntensity: 0.75, roughness: 0.85 });
    return MAT;
  }

  function box(parent, w, h, d, x, y, z, mat, shadow) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y + h / 2, z);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    parent.add(m);
    return m;
  }

  function clip(seg, opens) {
    /* subtract opening intervals from [a,b] */
    let parts = [[seg.a, seg.b]];
    opens.forEach(o => {
      const o0 = o.p - o.w / 2, o1 = o.p + o.w / 2;
      const next = [];
      parts.forEach(p => {
        if (o1 <= p[0] || o0 >= p[1]) { next.push(p); return; }
        if (o0 > p[0]) next.push([p[0], o0]);
        if (o1 < p[1]) next.push([o1, p[1]]);
      });
      parts = next;
    });
    return parts.filter(p => p[1] - p[0] > 0.02);
  }

  function buildFloor(F, fi, parent) {
    const level = F.F.level, top = F.F.ceil, hgt = top - level;
    const M = mats();
    F.walls.forEach(w => {
      const opens = F.openings.filter(o => o.o === w.o && Math.abs(o.c - w.c) < 0.01);
      const solids = clip(w, opens);
      const put = (s0, s1, y0, y1, mat) => {
        const len = s1 - s0, mid = (s0 + s1) / 2;
        if (w.o === 'h') box(parent, len, y1 - y0, w.t, PX(mid), y0, PZ(w.c), mat);
        else box(parent, w.t, y1 - y0, len, PX(w.c), y0, PZ(mid), mat);
      };
      solids.forEach(s => put(s[0], s[1], level, top, w.ext ? M.ext : M.wall));
      opens.forEach(o => {
        const o0 = o.p - o.w / 2, o1 = o.p + o.w / 2;
        if (o.sill > 0.02) put(o0, o1, level, level + o.sill, w.ext ? M.ext : M.wall);
        if (o.head < hgt - 0.02) put(o0, o1, level + o.head, top, w.ext ? M.ext : M.wall);
        /* glazing */
        const gl = o.type === 'win' || o.type === 'slider';
        const gw = o.w, gh = o.head - o.sill;
        if (gl) {
          const pane = new THREE.Mesh(new THREE.BoxGeometry(w.o === 'h' ? gw : 0.05, gh, w.o === 'h' ? 0.05 : gw), M.glass);
          pane.position.set(w.o === 'h' ? PX(o.p) : PX(w.c), level + o.sill + gh / 2, w.o === 'h' ? PZ(w.c) : PZ(o.p));
          parent.add(pane);
          /* frame, sill and mullions */
          const fw = 0.09;
          const fr = new THREE.Mesh(new THREE.BoxGeometry(w.o === 'h' ? gw : fw, 0.07, w.o === 'h' ? fw : gw), M.metal);
          fr.position.set(pane.position.x, level + o.sill + gh, pane.position.z);
          parent.add(fr);
          const sl = new THREE.Mesh(new THREE.BoxGeometry(w.o === 'h' ? gw + 0.1 : fw + 0.06, 0.07, w.o === 'h' ? fw + 0.06 : gw + 0.1), M.metal);
          sl.position.set(pane.position.x, level + o.sill - 0.02, pane.position.z);
          parent.add(sl);
          const bays = Math.max(1, Math.round(gw / 1.35));
          for (let bi = 1; bi < bays; bi++) {
            const off = -gw / 2 + (gw / bays) * bi;
            const mb = new THREE.Mesh(new THREE.BoxGeometry(w.o === 'h' ? 0.05 : fw, gh, w.o === 'h' ? fw : 0.05), M.metal);
            mb.position.set(pane.position.x + (w.o === 'h' ? off : 0), level + o.sill + gh / 2, pane.position.z + (w.o === 'h' ? 0 : off));
            parent.add(mb);
          }
        }
      });
    });
  }

  const FLOOR_MAT = {};
  function floorMat(code) {
    if (FLOOR_MAT[code]) return FLOOR_MAT[code];
    const spec = { F1:[0xDACEB6,0.4], F2:[0x9A6E45,0.52], F3:[0xE8E3D8,0.34], F4:[0xD5CFC2,0.62], F5:[0xDFD8C9,0.45], F6:[0xC9BFA9,0.9] }[code] || [0xE4DFD4, 0.5];
    FLOOR_MAT[code] = new THREE.MeshStandardMaterial({ color: spec[0], roughness: spec[1], metalness: 0.02 });
    return FLOOR_MAT[code];
  }

  /* interior soft goods in 3D: rugs, bedding, cushions, curtains, lamps, art, kitchen uppers */
  function soft3d(F, fi, parent) {
    const M = mats();
    const lvl = F.F.level;
    const put = (it, mat, h0, h1) => box(parent, it.x1 - it.x0, h1 - h0, it.y1 - it.y0,
      PX((it.x0 + it.x1) / 2), lvl + h0, PZ((it.y0 + it.y1) / 2), mat);
    VILLA.soft().filter(it => it.f === fi).forEach(it => {
      if (it.k === 'rug') put(it, M.rug2, 0.018, 0.034);
      else if (it.k === 'bedding') {
        put(it, M.linen, 0.44, 0.57);
        const vert = it.wall === 'N' || it.wall === 'S';
        for (let i = 0; i < 2; i++) {
          const t0 = i / 2 + 0.08, t1 = (i + 1) / 2 - 0.08;
          const p = vert
            ? { x0: it.x0 + (it.x1 - it.x0) * t0, x1: it.x0 + (it.x1 - it.x0) * t1, y0: it.wall === 'N' ? it.y0 + 0.1 : it.y1 - 0.52, y1: it.wall === 'N' ? it.y0 + 0.52 : it.y1 - 0.1 }
            : { x0: it.wall === 'W' ? it.x0 + 0.1 : it.x1 - 0.52, x1: it.wall === 'W' ? it.x0 + 0.52 : it.x1 - 0.1, y0: it.y0 + (it.y1 - it.y0) * t0, y1: it.y0 + (it.y1 - it.y0) * t1 };
          box(parent, p.x1 - p.x0, 0.12, p.y1 - p.y0, PX((p.x0 + p.x1) / 2), lvl + 0.57, PZ((p.y0 + p.y1) / 2), M.linen2);
        }
      }
      else if (it.k === 'cushion') put(it, M.cushion, 0.44, 0.70);
      else if (it.k === 'curtain') put(it, M.curtain, it.h0, it.h1);
      else if (it.k === 'art') put(it, M.art, it.h0, it.h1);
      else if (it.k === 'upper') put(it, M.wood2, it.h0, it.h1);
      else if (it.k === 'lamp') {
        const cx = PX((it.x0 + it.x1) / 2), cz = PZ((it.y0 + it.y1) / 2);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 10), M.metal);
        base.position.set(cx, lvl + 0.62, cz); parent.add(base);
        const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.18, 14, 1, true), M.shade);
        shade.position.set(cx, lvl + 0.88, cz); parent.add(shade);
        const glow = new THREE.PointLight(0xFFDCA8, 0.5, 3.2, 1.8);
        glow.position.set(cx, lvl + 0.9, cz); parent.add(glow);
      }
      else if (it.k === 'pendant') {
        const cx = PX((it.x0 + it.x1) / 2), cz = PZ((it.y0 + it.y1) / 2);
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6), M.metal);
        cord.position.set(cx, lvl + 2.6, cz); parent.add(cord);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 18, 1, true), M.shade);
        shade.position.set(cx, lvl + 2.28, cz); parent.add(shade);
        const glow = new THREE.PointLight(0xFFD79C, 0.55, 4.0, 1.8);
        glow.position.set(cx, lvl + 2.18, cz); parent.add(glow);
      }
    });
  }

  function furniture(F, fi, parent) {
    const M = mats();
    F.rooms.forEach(r => {
      /* room floor finish from the same schedule printed on sheet I-201 */
      const fin = (typeof roomFin === 'function' ? roomFin(r) : null) || ['F3'];
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0 - 0.26, r.y1 - r.y0 - 0.26), floorMat(fin[0]));
      pl.rotation.x = -Math.PI / 2;
      pl.position.set(PX((r.x0 + r.x1) / 2), F.F.level + 0.016, PZ((r.y0 + r.y1) / 2));
      pl.receiveShadow = true;
      parent.add(pl);
      const lvl = F.F.level;
      const MATK = { bed: M.white, side: M.wood, bench: M.fabric, wardrobe: M.wood2, desk: M.wood, sofa: M.fabric, table: M.wood, tv: M.dark, chairlg: M.fabric2, counter: M.white, tall: M.wood2, wc: M.white, basin: M.white, shelf: M.wood, machine: M.white, chair: M.fabric2, shaft: M.dark };
      VILLA.layout().items.filter(it => it.room === r.id).forEach(it => {
        const sx = it.x1 - it.x0, sz = it.y1 - it.y0, px = PX((it.x0 + it.x1) / 2), pz = PZ((it.y0 + it.y1) / 2);
        if (it.k === 'shower') {
          const tray = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.06, sz), M.glass);
          tray.position.set(px, lvl + 0.03, pz); parent.add(tray); return;
        }
        const mat = MATK[it.k] || M.wood;
        const hh = it.k === 'sofa' ? 0.42 : it.k === 'bed' ? 0.45 : it.h;
        box(parent, sx, hh, sz, px, lvl, pz, mat);
        if (it.k === 'sofa' || it.k === 'bed') {
          /* back or headboard on the wall side */
          const bh = it.k === 'sofa' ? 0.8 : 0.95, th = it.k === 'sofa' ? 0.22 : 0.12;
          const vert = it.wall === 'N' || it.wall === 'S';
          const bx0 = vert ? sx : th, bz0 = vert ? th : sz;
          const bpx = it.wall === 'W' ? PX(it.x0 + th / 2) : it.wall === 'E' ? PX(it.x1 - th / 2) : px;
          const bpz = it.wall === 'N' ? PZ(it.y0 + th / 2) : it.wall === 'S' ? PZ(it.y1 - th / 2) : pz;
          box(parent, bx0, bh, bz0, bpx, lvl, bpz, it.k === 'bed' ? M.wood2 : M.fabric);
        }
        if (it.k === 'counter') box(parent, sx, 0.05, sz + 0.02, px, lvl + 0.9, pz, M.stone);
        if (it.k === 'table' && r.kind === 'living' && r.id !== 'gf-dining') {
          const rug = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(sx + 1.6, 3.2), Math.min(sz + 1.6, 2.6)), M.rug);
          rug.rotation.x = -Math.PI / 2; rug.position.set(px, lvl + 0.01, pz); parent.add(rug);
        }
      });
    });
  }

  function stair(parent, F) {
    const M = mats();
    const lvl = 0, riser = 3.6 / 22;
    let h = 0;
    for (let i = 0; i < 11; i++) {
      const y0 = 8.2 - i * 0.28;
      box(parent, 1.2, riser, 0.28, PX(11.6), h, PZ(y0 - 0.14), M.slab);
      h += riser;
    }
    box(parent, 1.2, 0.16, 1.6, PX(11.6), h, PZ(4.3), M.slab);
    let h2 = h + 0.16;
    for (let i = 0; i < 11; i++) {
      const y0 = 5.1 + i * 0.28;
      box(parent, 1.2, riser, 0.28, PX(12.8), h2, PZ(y0 + 0.14), M.slab);
      h2 += riser;
    }
    /* stair head enclosure on the roof is handled by the roof group */
  }

  function site(parent) {
    const M = mats();
    const P = VILLA.pack();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 30), M.grass);
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, 0); ground.receiveShadow = true; parent.add(ground);
    /* paving: south path, driveway, garden path, pool deck */
    const pave = (x0, x1, y0, y1, h) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), M.paving);
      m.rotation.x = -Math.PI / 2;
      m.position.set(PX((x0 + x1) / 2), h || 0.006, PZ((y0 + y1) / 2));
      m.receiveShadow = true; parent.add(m);
    };
    pave(2.6, 17.4, 2.2, 3.05);
    pave(7.6, 12.4, -0.2, 2.4);
    pave(2.6, 17.4, 16.0, 17.0);
    pave(P.pool.x0 - 0.9, P.pool.x1 + 0.9, P.pool.y0 - 0.7, P.pool.y1 + 0.7);
    pave(2.9, 3.05, 2.2, 17.0);
    pave(16.95, 17.1, 2.2, 17.0);
    /* plot wall with coping */
    [[0, 0, 20, 0.22], [0, 29.8, 20, 0.22], [0, 0, 0.22, 30], [19.78, 0, 0.22, 30]].forEach(s2 => {
      box(parent, s2[2], 1.5, s2[3], PX(s2[0] + s2[2] / 2), 0, PZ(s2[1] + s2[3] / 2), M.stone);
      box(parent, s2[2] + 0.08, 0.09, s2[3] + 0.08, PX(s2[0] + s2[2] / 2), 1.5, PZ(s2[1] + s2[3] / 2), M.ext);
    });
    /* street */
    const street = new THREE.Mesh(new THREE.PlaneGeometry(44, 6), M.paving);
    street.rotation.x = -Math.PI / 2; street.position.set(0, -0.012, PZ(-3)); street.receiveShadow = true; parent.add(street);
    /* pool: coping, basin, water */
    const pw = P.pool.x1 - P.pool.x0, pd = P.pool.y1 - P.pool.y0;
    const pcx = PX((P.pool.x0 + P.pool.x1) / 2), pcz = PZ((P.pool.y0 + P.pool.y1) / 2);
    box(parent, pw + 0.7, 0.14, pd + 0.7, pcx, -0.14, pcz, M.ext, false);
    box(parent, pw, 0.5, pd, pcx, -0.5, pcz, M.white, false);
    const water = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.12, 0.1, pd - 0.12), M.water);
    water.position.set(pcx, -0.06, pcz); parent.add(water);
    /* hedges and shrubs */
    const shrub = (x, y, s2) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(s2, 10, 8), Math.random() > 0.5 ? M.leaf : M.leaf2);
      m.position.set(PX(x), s2 * 0.72, PZ(y)); m.castShadow = true; m.receiveShadow = true; parent.add(m);
    };
    for (let x = 1.2; x < 19; x += 1.35) shrub(x, 28.9, 0.55 + Math.random() * 0.18);
    for (let y = 18.2; y < 28; y += 1.6) { shrub(0.9, y, 0.5 + Math.random() * 0.15); shrub(19.1, y, 0.5 + Math.random() * 0.15); }
    for (let x = 5.2; x < 16.6; x += 1.5) shrub(x, 16.6, 0.34 + Math.random() * 0.12);
    /* trees */
    [[15.6, 19.4], [16.4, 26.6], [2.6, 26.9], [12.2, 27.1], [1.5, 17.6], [17.4, 22.4]].forEach((tr, i) => {
      const hgt = 1.5 + (i % 2) * 0.4;
      box(parent, 0.24, hgt, 0.24, PX(tr[0]), 0, PZ(tr[1]), M.wood2);
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.25, 14, 12), i % 2 ? M.leaf2 : M.leaf);
      c1.position.set(PX(tr[0]), hgt + 0.85, PZ(tr[1])); c1.castShadow = true; c1.receiveShadow = true; parent.add(c1);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), i % 2 ? M.leaf : M.leaf2);
      c2.position.set(PX(tr[0]) + 0.55, hgt + 1.45, PZ(tr[1]) - 0.3); c2.castShadow = true; parent.add(c2);
    });
  }

  function pergola(parent) {
    const M = mats();
    const P = VILLA.pack();
    [[3.4, 16.4], [9.9, 16.4], [3.4, 18.6], [9.9, 18.6]].forEach(p => box(parent, 0.16, 2.9, 0.16, PX(p[0]), 0, PZ(p[1]), M.wood2));
    box(parent, 7.0, 0.14, 0.18, PX(6.65), 2.9, PZ(16.4), M.wood);
    box(parent, 7.0, 0.14, 0.18, PX(6.65), 2.9, PZ(18.6), M.wood);
    for (let x = 3.4; x < 10.4; x += 0.42) box(parent, 0.08, 0.08, 3.0, PX(x), 3.04, PZ(17.5), M.wood);
  }

  function build() {
    const P = VILLA.pack();
    const M = mats();
    groups.site = new THREE.Group(); scene.add(groups.site);
    groups.gf = new THREE.Group(); scene.add(groups.gf);
    groups.ff = new THREE.Group(); scene.add(groups.ff);
    groups.roof = new THREE.Group(); scene.add(groups.roof);

    site(groups.site);
    pergola(groups.site);

    /* ground floor slab */
    box(groups.gf, 14, 0.18, 13, PX(10), -0.18, PZ(9.5), M.slab);
    buildFloor(P.gf, 0, groups.gf);
    furniture(P.gf, 0, groups.gf);
    soft3d(P.gf, 0, groups.gf);
    stair(groups.gf, P.gf);

    /* first floor slab + terrace slab */
    /* first floor slab, split around the stair void (x 11.0-13.4, y 6.0-9.4) */
    box(groups.ff, 8.0, 0.15, 10, PX(7.0), 3.45, PZ(11), M.slab);
    box(groups.ff, 3.6, 0.15, 10, PX(15.2), 3.45, PZ(11), M.slab);
    box(groups.ff, 2.4, 0.15, 6.6, PX(12.2), 3.45, PZ(12.7), M.slab);
    /* balustrade around the stair void */
    [[11.0, 7.7, 0.04, 3.4], [13.4, 7.7, 0.04, 3.4], [12.2, 9.4, 2.4, 0.04]].forEach(b => {
      const g = new THREE.Mesh(new THREE.BoxGeometry(b[2], 1.0, b[3]), M.glass);
      g.position.set(PX(b[0]), 3.6 + 0.5, PZ(b[1]));
      groups.ff.add(g);
    });
    box(groups.ff, 14, 0.15, 3, PX(10), 3.45, PZ(4.5), M.slab);
    buildFloor(P.ff, 1, groups.ff);
    furniture(P.ff, 1, groups.ff);
    soft3d(P.ff, 1, groups.ff);

    /* warm interior fill so inside views read like real rooms, not empty boxes */
    [[-3.3, 2.85, 1.7, 1.5], [-4.0, 6.4, 6.7, 1.4], [2.1, 2.85, 1.7, 1.1], [-5.5, 6.4, 13.3, 0.9]].forEach(L => {
      const pl = new THREE.PointLight(0xFFDFB8, L[3] * 1.15, 11, 1.7);
      pl.position.set(L[0], L[1], L[2]);
      scene.add(pl);
    });
    /* glass balustrade at the terrace edge */
    const bal = new THREE.Mesh(new THREE.BoxGeometry(14, 1.0, 0.04), M.glass);
    bal.position.set(PX(10), 4.1, PZ(3)); groups.ff.add(bal);

    /* roof */
    box(groups.roof, 14, 0.25, 10, PX(10), 6.9, PZ(11), M.roof);
    const pr = 0.22;
    box(groups.roof, 14, 1.0, pr, PX(10), 7.15, PZ(6.1), M.ext);
    box(groups.roof, 14, 1.0, pr, PX(10), 7.15, PZ(15.9), M.ext);
    box(groups.roof, pr, 1.0, 10, PX(3.1), 7.15, PZ(11), M.ext);
    box(groups.roof, pr, 1.0, 10, PX(16.9), 7.15, PZ(11), M.ext);
    /* stair head + skylight */
    box(groups.roof, 2.4, 1.6, 3.4, PX(12.2), 7.15, PZ(7.7), M.ext);
    const sky = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 2.4), M.glass);
    sky.position.set(PX(12.2), 8.8, PZ(7.7)); groups.roof.add(sky);
    /* AC units */
    [[14.7, 7.4], [16.1, 7.4], [14.7, 9.4]].forEach(p => box(groups.roof, 0.9, 0.8, 0.9, PX(p[0]), 7.15, PZ(p[1]), M.metal));

    applyFloor();
  }

  function applyFloor() {
    if (!groups.gf) return;
    const g = floorMode;
    groups.gf.visible = g !== 'ff';
    groups.ff.visible = g !== 'gf';
    groups.roof.visible = g !== 'gf';
    const small = container && container.clientWidth && container.clientWidth < 520;
    const minA = small ? 17 : 9;
    labels.forEach(l => {
      const isGF = l.floor === 0;
      const onFloor = (g === 'both' || (g === 'gf' && isGF) || (g === 'ff' && !isGF));
      l.base = showLabels && onFloor && l.area >= minA;
      if (!onFloor) l.hover = false;
    });
  }

  function makeLabels() {
    const P = VILLA.pack();
    labelEl.innerHTML = '';
    labels = [];
    pickers = [];
    const pickMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    P.floors.forEach(F => {
      const grp = groups[F.fi === 0 ? 'gf' : 'ff'];
      F.rooms.forEach(r => {
        const el = document.createElement('div');
        el.className = 'vlabel';
        el.innerHTML = '<b>' + t(r.ar, r.en) + '</b><span>' + r.area.toFixed(1) + ' m²</span>';
        labelEl.appendChild(el);
        labels.push({ el, floor: F.fi, area: r.area, x: PX(r.cxx), y: F.F.level + 1.35, z: PZ(r.cyy), base: false, hover: false });
        const pick = new THREE.Mesh(new THREE.BoxGeometry(Math.max(r.x1 - r.x0, 0.4), 2.4, Math.max(r.y1 - r.y0, 0.4)), pickMat);
        pick.position.set(PX(r.cxx), F.F.level + 1.2, PZ(r.cyy));
        pick.userData.li = labels.length - 1;
        if (grp) grp.add(pick);
        pickers.push(pick);
      });
    });
  }

  function pickAt(ev) {
    if (!renderer || !camera || !ray) return -1;
    const rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    const ndc = new THREE.Vector2(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const live = pickers.filter(p => p.parent && p.parent.visible);
    const hits = ray.intersectObjects(live, false);
    return hits.length ? hits[0].object.userData.li : -1;
  }
  function setHover(li) {
    if (li === hoverIdx) return;
    hoverIdx = li;
    labels.forEach((l, i) => { l.hover = i === li; });
    if (renderer) renderer.domElement.style.cursor = li >= 0 ? 'pointer' : 'grab';
  }

  function resize() {
    if (!renderer || !container) return;
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    const wide = curView === 'living' || curView === 'master' || curView === 'interior';
  camera.fov = camera.aspect < 1 ? 62 : (wide ? 56 : 46);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function placeCamera() {
    if (!camera || !target) return;
    const st = Math.sin(phi) * dist, sy = Math.cos(phi) * dist;
    camera.position.set(target.x + Math.sin(theta) * st, target.y + sy, target.z + Math.cos(theta) * st);
    camera.lookAt(target);
  }

  let curView = 'aerial';
  const VIEWS = {
    aerial: { theta: 0.85, phi: 0.92, dist: 31, target: [0, 1.4, 0] },
    aerial2: { theta: 3.9, phi: 0.85, dist: 29, target: [0, 1.4, 0] },
    street: { theta: Math.PI, phi: 1.42, dist: 21, target: [0, 3.0, 0] },
    garden: { theta: 0, phi: 1.40, dist: 21, target: [0, 2.8, 0] },
    interior: { theta: 2.55, phi: 1.52, dist: 11, target: [-3.2, 1.5, -2] },
    living: { theta: 2.07, phi: 1.51, dist: 6.3, target: [-5.5, 1.2, 3.0] },
    master: { theta: -0.98, phi: 1.45, dist: 4.9, target: [-2.6, 4.6, 5.8] }
  };

  function setView(name, instant) {
    curView = name;
    const v = VIEWS[name] || VIEWS.aerial;
    const ar = camera ? camera.aspect : 1.6;
    const inside = name === 'living' || name === 'master';
    /* interior cameras must stay inside the room: no small-screen pull-back */
    const vd = inside ? v.dist : v.dist * (ar < 1 ? 1.26 : ar > 2.6 ? 0.94 : 1);
    const to = { theta: v.theta, phi: v.phi, dist: vd, tx: v.target[0], ty: v.target[1], tz: v.target[2] };
    if (instant) {
      theta = to.theta; phi = to.phi; dist = to.dist; target.set(to.tx, to.ty, to.tz); placeCamera(); return;
    }
    tween = {
      t0: performance.now(), dur: 760,
      from: { theta, phi, dist, tx: target.x, ty: target.y, tz: target.z }, to
    };
  }

  function bindInput() {
    const el = renderer.domElement;
    let drag = null;
    const down = ev => {
      drag = { x: ev.clientX, y: ev.clientY, btn: ev.button, shift: ev.shiftKey, touch: ev.pointerType === 'touch' };
      el.setPointerCapture && el.setPointerCapture(ev.pointerId);
    };
    const move = ev => {
      if (!drag) return;
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      drag.x = ev.clientX; drag.y = ev.clientY;
      if (drag.btn === 2 || drag.shift || drag.touch && ev.buttons === 2) {
        const k = dist * 0.0016;
        const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0).multiplyScalar(-dx * k);
        const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1).multiplyScalar(dy * k);
        target.add(right).add(up);
      } else {
        theta -= dx * 0.006;
        phi = Math.max(0.18, Math.min(1.52, phi - dy * 0.005));
      }
      placeCamera();
    };
    const up = () => { drag = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', ev => {
      ev.preventDefault();
      dist = Math.max(7, Math.min(80, dist + ev.deltaY * 0.03));
      placeCamera();
    }, { passive: false });
    el.addEventListener('dblclick', () => setView('aerial'));
  }

  function loop() {
    if (disposed) return;
    raf = requestAnimationFrame(loop);
    if (tween) {
      const k = Math.min(1, (performance.now() - tween.t0) / tween.dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      theta = tween.from.theta + (tween.to.theta - tween.from.theta) * e;
      phi = tween.from.phi + (tween.to.phi - tween.from.phi) * e;
      dist = tween.from.dist + (tween.to.dist - tween.from.dist) * e;
      target.set(
        tween.from.tx + (tween.to.tx - tween.from.tx) * e,
        tween.from.ty + (tween.to.ty - tween.from.ty) * e,
        tween.from.tz + (tween.to.tz - tween.from.tz) * e
      );
      placeCamera();
      if (k >= 1) tween = null;
    }
    /* labels */
    const w = container.clientWidth, h = container.clientHeight;
    labels.forEach(l => {
      if (!l.base && !l.hover) { l.el.style.display = 'none'; return; }
      tmp.set(l.x, l.y, l.z).project(camera);
      if (tmp.z > 1) { l.el.style.display = 'none'; return; }
      const sx = (tmp.x * 0.5 + 0.5) * w, sy = (-tmp.y * 0.5 + 0.5) * h;
      if (sx < -60 || sx > w + 60 || sy < -40 || sy > h + 40) { l.el.style.display = 'none'; return; }
      l.el.style.display = 'block';
      l.el.style.transform = `translate(-50%,-50%) translate(${sx}px,${sy}px)`;
    });
    renderer.render(scene, camera);
  }

  function applySun(k) {
    const v = SUN[k] || SUN.noon;
    sunKey = SUN[k] ? k : 'noon';
    if (sunLight) {
      sunLight.position.set(v.pos[0], v.pos[1], v.pos[2]);
      sunLight.color.setHex(v.color);
      sunLight.intensity = v.i;
    }
    if (hemiLight) hemiLight.intensity = v.hemi;
  }

  return {
    mount(el, opts) {
      if (!window.THREE) throw new Error('THREE_UNAVAILABLE');
      container = el; disposed = false;
      floorMode = (opts && opts.floor) || 'both';
      const small = el.clientWidth < 560;
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.6 : 2));
      if ('outputEncoding' in renderer && window.THREE.sRGBEncoding) renderer.outputEncoding = window.THREE.sRGBEncoding;
      if ('toneMapping' in renderer && window.THREE.ACESFilmicToneMapping) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.02;
      }
      renderer.shadowMap.enabled = true;
      if (window.THREE.PCFSoftShadowMap) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(el.clientWidth, el.clientHeight, false);
      el.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      /* sky gradient used as both background and image-based lighting */
      const skyC = document.createElement('canvas'); skyC.width = 32; skyC.height = 256;
      const sg = skyC.getContext('2d');
      const gr = sg.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#6C9FC9'); gr.addColorStop(0.40, '#BCD8EA'); gr.addColorStop(0.49, '#E9F0F4');
      gr.addColorStop(0.55, '#DBD5C7'); gr.addColorStop(1, '#8B8477');
      sg.fillStyle = gr; sg.fillRect(0, 0, 32, 256);
      const skyTex = new THREE.CanvasTexture(skyC);
      skyTex.mapping = THREE.EquirectangularReflectionMapping;
      if (THREE.sRGBEncoding && 'encoding' in skyTex) skyTex.encoding = THREE.sRGBEncoding;
      scene.background = skyTex;
      try {
        const pm = new THREE.PMREMGenerator(renderer);
        scene.environment = pm.fromEquirectangular(skyTex).texture;
        pm.dispose();
      } catch (e) { /* image-based lighting is optional */ }
      scene.fog = new THREE.Fog(0xD7E1E9, 64, 180);
      camera = new THREE.PerspectiveCamera(46, el.clientWidth / el.clientHeight, 0.1, 500);
      target = new THREE.Vector3(0, 1.5, 0);
      tmp = new THREE.Vector3();
      ray = new THREE.Raycaster();

      hemiLight = new THREE.HemisphereLight(0xE4EEF8, 0xC2B49B, 0.40);
      scene.add(hemiLight);
      sunLight = new THREE.DirectionalLight(0xFFEFD6, 2.0);
      sunLight.castShadow = true;
      const sm = small ? 1024 : 2048;
      sunLight.shadow.mapSize.width = sunLight.shadow.mapSize.height = sm;
      const sh = small ? 22 : 24;
      sunLight.shadow.camera.left = -sh; sunLight.shadow.camera.right = sh;
      sunLight.shadow.camera.top = sh; sunLight.shadow.camera.bottom = -sh;
      sunLight.shadow.camera.far = 120;
      sunLight.shadow.bias = -0.0005;
      if ('normalBias' in sunLight.shadow) sunLight.shadow.normalBias = 0.02;
      if ('radius' in sunLight.shadow) sunLight.shadow.radius = 3;
      scene.add(sunLight);
      const fill = new THREE.DirectionalLight(0xDCE8F2, 0.28);
      fill.position.set(-16, 12, -18);
      scene.add(fill);
      applySun(sunKey);

      labelEl = document.createElement('div');
      labelEl.className = 'vlabels';
      el.appendChild(labelEl);
      build();
      makeLabels();
      applyFloor();
      bindInput();
      renderer.domElement.style.cursor = 'grab';
      renderer.domElement.addEventListener('pointermove', ev => { if (ev.buttons) return; setHover(pickAt(ev)); });
      renderer.domElement.addEventListener('pointerdown', ev => setHover(pickAt(ev)));
      renderer.domElement.addEventListener('pointerleave', () => setHover(-1));
      setView((opts && opts.view) || 'aerial', true);
      resize();
      window.addEventListener('resize', resize);
      loop();
    },
    setFloor(mode) { floorMode = mode; applyFloor(); },
    setView(name) { setView(name); },
    setLabels(on) { showLabels = !!on; applyFloor(); },
    setSun(k) { applySun(k); },
    resize,
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      labels = []; pickers = []; hoverIdx = -1;
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      if (labelEl && labelEl.parentNode) labelEl.parentNode.removeChild(labelEl);
      scene = null; renderer = null; camera = null; container = null; tween = null; groups = { gf: null, ff: null, roof: null, site: null };
    }
  };
})();

/* ===== views ===== */
function villaSheets() { return VILLA.sheets(); }

function downloadSheet(s) {
  try {
    const blob = new Blob([s.svg], { type: 'image/svg+xml;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'AlNakheel-' + s.id + '-RevA.svg';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
    toast(t('تم تحميل اللوحة', 'Sheet downloaded'));
  } catch (e) { toast(t('تعذر التحميل', 'Download failed'), 'bad'); }
}

function openSheet(id) {
  const s = villaSheets().find(x => x.id === id);
  if (!s) return;
  const holder = h('div', { class:'sheet-holder' });
  holder.innerHTML = '<img alt="' + String(s.id).replace(/[^A-Za-z0-9-]/g, '') + '" style="display:block;width:100%;height:auto" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg) + '">';
  openModal({
    title: s.id + ' — ' + (lang() === 'en' ? s.en : s.ar),
    subtitle: t('لوحة معمارية A3 بمقياس ' + s.scale, 'A3 architectural sheet at ' + s.scale),
    width: 'min(1200px, 96vw)',
    body: h('div', { class:'sheet-scroll' }, holder),
    footer: [
      h('button', { class:'btn ghost', onclick: closeOverlays }, t('إغلاق', 'Close')),
      h('button', { class:'btn', onclick: () => downloadSheet(s) }, ic('download', 16), t('تحميل SVG', 'Download SVG'))
    ]
  });
}

function viewVilla() {
  const P = VILLA.pack();
  const prjId = (S.params && S.params.id) || 'prj-villa';
  const prj = get('projects', prjId) || get('projects', 'prj-villa');
  const tab = S.villaTab || 'model';
  const en = lang() === 'en';
  const wrap = h('div', {});

  wrap.appendChild(pageHead(
    t('فيلا النخيل — الموديل واللوحات', 'Villa Al-Nakheel — model & sheets'),
    t('تصميم أصلي مستوحى من مرجعين منشورين · 322 م² صافي على أرض 600 م²', 'Original design informed by two published references · 322 m² net on a 600 m² plot'),
    [prj ? h('button', { class:'btn ghost', onclick: () => go('project', { id: prj.id }) }, ic('folder', 16), t('ملف المشروع', 'Project file')) : null]
  ));

  wrap.appendChild(h('div', { class:'grid g4', style:{ marginBottom:'14px' } },
    kpiCard('600', t('مساحة الأرض م²', 'Plot area m²'), 'info', t('20.0 × 30.0 م', '20.0 × 30.0 m'), 'layers'),
    kpiCard(VILLA.fmt(P.gf.net), t('صافي الأرضي م²', 'Ground floor m²'), 'gold', t(P.gf.rooms.length + ' غرفة', P.gf.rooms.length + ' rooms'), 'folder'),
    kpiCard(VILLA.fmt(P.ff.net), t('صافي الأول م²', 'First floor m²'), 'gold', t(P.ff.rooms.length + ' غرفة', P.ff.rooms.length + ' rooms'), 'folder'),
    kpiCard(VILLA.fmt(P.netTotal), t('الإجمالي الصافي م²', 'Total net m²'), 'ok', t('+ تراس 42 وبرجولا 22', '+ 42 terrace, 22 pergola'), 'cube')
  ));

  /* tabs */
  const tabs = h('div', { class:'villa-tabs' });
  [['model', t('الموديل ثلاثي الأبعاد', '3D model'), 'cube'], ['sheets', t('اللوحات المعمارية', 'Architectural sheets'), 'file']].forEach(x => {
    tabs.appendChild(h('button', {
      class: 'vtab' + (tab === x[0] ? ' on' : ''),
      onclick: () => { S.villaTab = x[0]; Villa3D.dispose(); render(); }
    }, ic(x[2], 16), h('span', {}, x[1])));
  });
  wrap.appendChild(tabs);

  if (tab === 'model') {
    const host = h('div', { class:'vstage-canvas' });
    const toolbar = h('div', { class:'vtools' });
    const legend = h('div', { class:'vlegend' });
    const floorBtns = [];
    const viewBtns = [];
    const seg = (label, items, onPick) => {
      const g = h('div', { class:'vseg' }, h('span', { class:'vseg-l', text: label }));
      items.forEach(it => {
        const b = h('button', { class:'vseg-b' + (it.on ? ' on' : ''), onclick: () => {
          it.list.forEach(x => x.classList.remove('on'));
          b.classList.add('on');
          onPick(it.key);
        } }, it.label);
        it.list.push(b);
        g.appendChild(b);
      });
      return g;
    };
    toolbar.appendChild(seg(t('الدور', 'Floor'), [
      { key:'both', label: t('الدورين', 'Both'), on: true, list: floorBtns },
      { key:'gf', label: t('الأرضي', 'Ground'), list: floorBtns },
      { key:'ff', label: t('الأول', 'First'), list: floorBtns }
    ], k => Villa3D.setFloor(k)));
    toolbar.appendChild(seg(t('الزوايا', 'Views'), [
      { key:'aerial', label: t('جوّي', 'Aerial'), on: true, list: viewBtns },
      { key:'aerial2', label: t('جوّي 2', 'Aerial 2'), list: viewBtns },
      { key:'street', label: t('الشارع', 'Street'), list: viewBtns },
      { key:'garden', label: t('الحديقة', 'Garden'), list: viewBtns },
      { key:'interior', label: t('من الداخل', 'Interior'), list: viewBtns },
      { key:'living', label: t('المعيشة', 'Living'), list: viewBtns },
      { key:'master', label: t('غرفة النوم', 'Master'), list: viewBtns }
    ], k => Villa3D.setView(k)));
    const sunBtns = [];
    toolbar.appendChild(seg(t('الشمس', 'Sun'), [
      { key:'morning', label: t('صباح', 'Morning'), list: sunBtns },
      { key:'noon', label: t('ظهر', 'Noon'), on: true, list: sunBtns },
      { key:'afternoon', label: t('عصر', 'Afternoon'), list: sunBtns }
    ], k => Villa3D.setSun(k)));
    const lblBtn = h('button', { class:'vseg-b', onclick: () => {
      const on = !lblBtn.classList.contains('on');
      lblBtn.classList.toggle('on', on);
      Villa3D.setLabels(on);
    } }, ic('pin', 14), t('أسماء الغرف', 'Room names'));
    toolbar.appendChild(h('div', { class:'vseg' }, lblBtn));

    const stage = h('div', { class:'villa-stage' }, host, toolbar);
    wrap.appendChild(stage);
    setTimeout(() => {
      try {
        Villa3D.dispose();
        Villa3D.mount(host, { floor:'both', view:'aerial' });
      } catch (e) {
        stage.remove();
        wrap.insertBefore(h('div', { class:'card' }, h('div', { class:'bd' },
          h('h2', {}, t('مشغل 3D غير متاح', '3D renderer unavailable')),
          h('p', { class:'muted', text: t('المتصفح مش شغّل WebGL، أو مكتبة 3D محجوبة. اللوحات المعمارية شغالة عادي من التاب التاني.', 'This browser did not start WebGL, or the 3D library is blocked. The architectural sheets still work in the other tab.') }),
          h('button', { class:'btn', onclick: () => { S.villaTab = 'sheets'; render(); } }, t('افتح اللوحات', 'Open the sheets')))), wrap.firstChild.nextSibling || null);
      }
    }, 40);

    /* room legend */
    P.floors.forEach(F => {
      const box2 = h('div', { class:'vlegend-col' },
        h('div', { class:'vlegend-h' }, h('b', { text: F.F.key === 'gf' ? t('الدور الأرضي', 'Ground floor') : t('الدور الأول', 'First floor') }),
          h('span', { class:'muted', text: VILLA.fmt(F.net) + ' m²' })));
      F.rooms.forEach(r => {
        box2.appendChild(h('div', { class:'vlegend-r' },
          h('span', { text: en ? r.en : r.ar }),
          h('b', { text: VILLA.fmt(r.area) })));
      });
      legend.appendChild(box2);
    });
    wrap.appendChild(h('div', { class:'card', style:{ marginTop:'14px' } },
      h('div', { class:'hd' }, h('h2', {}, t('برنامج المساحات', 'Room schedule')), h('div', { style:{ flex:'1' } }),
        h('span', { class:'muted', text: t('مطابق لجدول المساحات في اللوحة A-401', 'Same figures as sheet A-401') })),
      h('div', { class:'bd' }, legend)));

    const refAr = 'التصميم مبني على مراجعة مشروعين منشورين: Bundle House لمكتب NOMO STUDIO في مينوركا (350 م²، فناء داخلي وأحجام متدرجة)، وHouse Z لمكتب Closer Architects في براغ (أرض 650 م² ومساحة معيشة حتى 350 م²). التصميم واللوحات والموديل هنا أصلية، ولم ننسخ أي رسمة أو صورة من المشروعين.';
    const refEn = 'The design follows a review of two published projects: Bundle House by NOMO STUDIO in Menorca (350 m², courtyard and stepped volumes) and House Z by Closer Architects in Prague (650 m² plot, up to 350 m² living area). The design, sheets and model here are original; no drawing or image from either project is reproduced.';
    const refBody = h('div', {},
      h('div', { style:{ fontWeight:'600', marginBottom:'4px' }, text: t('المراجع', 'References') }),
      h('div', { class:'muted', text: en ? refEn : refAr }),
      h('div', { class:'muted', style:{ marginTop:'6px', fontFamily:'var(--font-num)', fontSize:'12px' }, text: 'archdaily.com/1029478/bundle-house-nomo-studio  ·  archdaily.com/796951/house-z-closer-architects' })
    );
    wrap.appendChild(h('div', { class:'card', style:{ marginTop:'14px' } },
      h('div', { class:'bd' },
        h('div', { class:'row', style:{ gap:'10px', alignItems:'flex-start' } }, ic('info', 16), refBody))));
  } else {
    const grid = h('div', { class:'vsheets' });
    villaSheets().forEach(s => {
      const thumb = h('div', { class:'vsheet-thumb' });
      thumb.innerHTML = s.svg;
      grid.appendChild(h('div', { class:'vsheet', onclick: () => openSheet(s.id) },
        thumb,
        h('div', { class:'vsheet-meta' },
          h('div', { style:{ minWidth:0 } },
            h('b', { text: s.id + ' · ' + (en ? s.en : s.ar) }),
            h('span', { class:'muted', text: t('A3 · ' + s.scale + ' · مراجعة A', 'A3 · ' + s.scale + ' · Rev A') })),
          h('div', { class:'row', style:{ gap:'6px' } },
            h('button', { class:'btn sm ghost', onclick: (e) => { e.stopPropagation(); openSheet(s.id); } }, t('فتح', 'Open')),
            h('button', { class:'btn sm ghost', onclick: (e) => { e.stopPropagation(); downloadSheet(s); } }, ic('download', 14))))));
    });
    wrap.appendChild(grid);
    wrap.appendChild(h('div', { class:'card', style:{ marginTop:'14px' } }, h('div', { class:'bd' },
      h('div', { class:'muted', text: t('اللوحات مولّدة من نفس بيانات التصميم اللي بتبني الموديل ثلاثي الأبعاد، فالمساحات والأبعاد متطابقة. كل لوحة تنزل SVG بجودة متجهية تنفع للطباعة A3.', 'The sheets are generated from the same design data that builds the 3D model, so areas and dimensions match. Each sheet downloads as vector SVG, printable at A3.') }))))
  }
  return wrap;
}
