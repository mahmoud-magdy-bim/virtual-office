import fs from 'node:fs';
import vm from 'node:vm';
const code = ['data.js', 'core.js', 'villa.js'].map(f => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')).join('\n');
const ctx = { console, window: {}, document: { createElement: () => ({ style: {}, appendChild() {}, setAttribute() {} }) }, localStorage: { getItem: () => null, setItem() {} }, performance: { now: () => Date.now() }, requestAnimationFrame: () => 0, cancelAnimationFrame() {} };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(code + '\nS.db = seedDB(); this.P = VILLA.pack();', ctx);
const P = ctx.P;
const need = k => (k === 'bed' || k === 'bath' || k === 'service' || k === 'store') ? 0.80 : (k === 'living' || k === 'kitchen' || k === 'circ') ? 0.90 : 1.00;
const bad = [];
let nDoor = 0, nWin = 0;
P.floors.forEach((F, fi) => {
  const lvl = fi ? 'FF' : 'GF';
  F.openings.forEach((o, i) => {
    const ids = String(o.pair || '').split('|').filter(Boolean);
    const rs = ids.map(id => F.rooms.find(x => x.id === id)).filter(Boolean);
    const h = +(o.head - o.sill).toFixed(2);
    if (o.type === 'door') {
      nDoor++;
      const req = rs.length ? Math.min.apply(null, rs.map(r => need(r.kind))) : 1.00;
      if (o.w < req - 0.001) bad.push(lvl + ' door ' + i + ': ' + o.w.toFixed(2) + ' m clear, needs ' + req.toFixed(2) + ' (' + (rs.map(r => r.en).join(' / ') || 'exterior') + ')');
      if (!rs.length && !o.ext) bad.push(lvl + ' door ' + i + ': no room link, cannot check swing or clearance');
      if (h < 2.10) bad.push(lvl + ' door ' + i + ': head ' + h.toFixed(2) + ' m below 2.10');
    } else {
      nWin++;
      if (o.head > (F.F.ceil - F.F.level) - 0.05) bad.push(lvl + ' window ' + i + ': head above ceiling void');
    }
  });
  F.rooms.forEach(r => {
    const edges = [['h', r.y0, r.x0, r.x1], ['h', r.y1, r.x0, r.x1], ['v', r.x0, r.y0, r.y1], ['v', r.x1, r.y0, r.y1]];
    edges.forEach(e => {
      const o = e[0], c = e[1], a = e[2], b = e[3];
      const segs = F.walls.filter(w => w.o === o && Math.abs(w.c - c) < 0.02).map(w => [w.a, w.b]).sort((p, q) => p[0] - q[0]);
      let reach = a, gap = null;
      segs.forEach(sg => {
        if (gap) return;
        if (sg[0] <= reach + 0.02) reach = Math.max(reach, sg[1]);
        else if (sg[0] > reach + 0.02) { gap = [reach, sg[0]]; }
      });
      if (reach < b - 0.02 && !gap) gap = [reach, b];
      if (gap) bad.push(lvl + ' room ' + r.en + ': wall gap ' + gap[0].toFixed(2) + '-' + gap[1].toFixed(2) + ' m on the ' + (o === 'h' ? 'y=' : 'x=') + c + ' edge');
    });
  });
});
const riser = 3.6 / 22, tread = 0.28;
if (riser > 0.18) bad.push('stair: riser ' + (riser * 1000).toFixed(0) + ' mm over 180 mm');
console.log('doors ' + nDoor + ', windows ' + nWin + ', findings ' + bad.length);
bad.forEach(b => console.log('  ! ' + b));
