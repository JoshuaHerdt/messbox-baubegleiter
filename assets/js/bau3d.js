/* 3D-Bauanleitung. Maßeinheit mm. Modell: x, y (vorne +), z (oben). three.js: X = x, Y = z, Z = −y (reine Drehung, nichts gespiegelt).
   Jedes flache Stück ist EIN Körper mit eigenen Achsen a (rechts), b (oben), c (Rückseite/Kartonseite). Tisch und Box zeigen denselben Körper,
   nur gedreht. So kann keine Zeichnung seitenverkehrt werden. */
(() => {
  'use strict';
  if (window.THREE && THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;      // vor der ersten Farbe, sonst ist die erste Szene ausgeblichen
  const D = window.BAU3D, $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const RUHE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = { karton: 0xe07b1f, weich: 0x2f6fc4, alu: 0xc6ccd4, pf: 0xd9dee4, rot: 0xe5383b, gruen: 0x3a9a5c, gold: 0xf2b705, schwarz: 0x202226, messing: 0xb08a2e };
  let renderer, kamera, orbit, buehne, uhr = 0, letzte = 0, halt = false, szene = null, karte = null, nr = 0, flug = null, laeuft = false, lauf = 0;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), M = (x, y, z) => new THREE.Vector3(x, z, -y);
  const weich = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, r = (t, a, b) => weich((t - a) / (b - a)), lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

  // ---------------------------------------------------------------- Grundbausteine
  const stoff = (f, o = {}) => new THREE.MeshStandardMaterial({ color: f, roughness: .72, metalness: 0, ...o });
  const kreis = (x, y, d, n = 48) => Array.from({ length: n }, (_, i) => [x + d / 2 * Math.cos(i / n * 2 * Math.PI), y + d / 2 * Math.sin(i / n * 2 * Math.PI)]);
  const eck = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  /** flaches Stück: Umriss + Löcher in (a, b), Schichten von c = 0 (Seite zur Boxmitte) nach oben (Seite zum Alu) */
  function platte(um, loch, schichten) {
    const g = new THREE.Group(); let c = 0;
    const weg = P => { const p = new THREE.Path(); P.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; };
    const s = new THREE.Shape(); um.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); loch.forEach(l => s.holes.push(weg(l)));
    for (const [d, f, o] of schichten) {
      const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 }), m = new THREE.Mesh(geo, stoff(f, o)); m.position.z = c; m.castShadow = m.receiveShadow = true;
      const k = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: f === F.schwarz ? 0x666b75 : 0x1c2430, transparent: true, opacity: .55 })); k.position.z = c; g.add(m, k); c += d;
    }
    g.userData.dicke = c; return g;
  }
  function lage(o, A, B, C, O) { o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(A, B, C)); o.position.copy(O); return o; }
  const tisch = (o, tiefe, x = 0, z = 0) => lage(o, V(1, 0, 0), V(0, 0, -1), V(0, 1, 0), V(x, 0, tiefe / 2 + z));      // Rückseite nach oben, untere Kante zu dir
  function klar(o, w) { o.visible = w > .01; o.traverse(m => { if (!m.material) return; const q = m.isLine ? .55 * w : w * (m.userData.o ?? 1); m.material.transparent = q < .995 || m.isLine; m.material.opacity = q; m.material.depthWrite = q > .6; }); }
  const quader = (b, h, t, f, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), stoff(f, o)); m.castShadow = m.receiveShadow = true; return m; };
  function stab(p, q, d, f) { const m = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, 1, 12), stoff(f)); m.userData.pq = [p, q]; strecke(m, 1); return m; }
  function strecke(m, w) { const [p, q] = m.userData.pq, l = p.distanceTo(q) * w; m.visible = l > .05; if (!m.visible) return; m.scale.y = l; m.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); m.position.copy(p).add(q.clone().sub(p).multiplyScalar(w / 2)); }

  /** Werkzeug, Spitze im Ursprung */
  function werkzeug(art, richtung = V(.45, 1, .55)) {
    const g = new THREE.Group(), i = new THREE.Group(), st = art === 'stift';
    const sp = new THREE.Mesh(new THREE.ConeGeometry(st ? 3 : 3.4, st ? 10 : 16, st ? 12 : 4), stoff(st ? 0xf3e3c3 : 0xdfe4ea, st ? {} : { metalness: .6, roughness: .3 })); sp.rotation.x = Math.PI; sp.position.y = st ? 5 : 8;
    const k = st ? new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 62, 6), stoff(F.gruen)) : quader(9, 66, 6, F.gold); k.position.y = st ? 41 : 48; i.add(sp, k); i.quaternion.setFromUnitVectors(V(0, 1, 0), richtung.clone().normalize());
    i.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.add(i); return g;
  }
  /** Linie, die ein Werkzeug von a bis b (Sekunden) entlangfährt */
  function schnitt(g, P, zu, a, b, art = 'messer', f = F.rot, dick = 1.3) {
    const Q = zu ? [...P, P[0]] : P, L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Q[i].distanceTo(Q[i - 1]));
    const ges = L[L.length - 1], S = Q.slice(1).map((q, i) => { const m = stab(Q[i], q, dick, f); m.castShadow = false; g.add(m); return m; }), w = werkzeug(art, art === 'stift' && Math.abs(P[0].y - P[1].y) + Math.abs(P[1].y - P[2].y) > 1 ? V(.35, .3, 1) : undefined); g.add(w);
    return t => { const s = lin(t, a, b) * ges; S.forEach((m, i) => strecke(m, Math.min(1, Math.max(0, (s - L[i]) / (L[i + 1] - L[i]))))); w.visible = t >= a && t < b + .15;
      let i = 1; while (i < Q.length - 1 && L[i] < s) i++; w.position.copy(Q[i - 1]).lerp(Q[i], Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1]))); };
  }
  /** Ausschnitt hebt sich nach dem Schnitt heraus */
  const raus = (o, ab, dx = 0, dz = 0, hoch = 45) => { const p = o.position.clone(); return t => { const w = r(t, ab, ab + 1); o.position.set(p.x + dx * w, p.y + hoch * w, p.z + dz * w); klar(o, 1 - r(t, ab + .7, ab + 1.4)); }; };

  function neu(T, sicht) { return { g: new THREE.Group(), T, sicht, L: [], u: [], waende: [], upd(t) { this.u.forEach(f => f(t)); } }; }
  const marke = (s, p, text, art = '', von = 0, bis = 1e9) => s.L.push({ p, text, art, von, bis });
  function mass(s, p, q, text, dreh) { const e = dreh || (Math.abs(p.x - q.x) > Math.abs(p.z - q.z) ? V(0, 0, 4) : V(4, 0, 0)); s.g.add(stab(p, q, .9, 0x22262d)); for (const x of [p, q]) s.g.add(stab(x.clone().sub(e), x.clone().add(e), .9, 0x22262d)); marke(s, p.clone().add(q).multiplyScalar(.5), text); }
  function matte(s, b = 400, t = 300) { const m = quader(b, 3, t, 0x3d6e62, { roughness: .95 }); m.position.y = -1.7; m.castShadow = false; s.g.add(m); const p = []; for (let x = -b / 2 + 10; x < b / 2; x += 10) p.push(x, 0, -t / 2, x, 0, t / 2); for (let z = -t / 2 + 10; z < t / 2; z += 10) p.push(-b / 2, 0, z, b / 2, 0, z);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .12 })); l.position.y = -.12; s.g.add(l); }

  // ---------------------------------------------------------------- Auskleiden (Karte k3): Stücke und Box
  const K3 = () => D.karten.find(k => k.id === 'k3').m;
  const farben = sw => sw ? { k: F.schwarz, w: F.schwarz } : { k: F.karton, w: F.weich };      // k Fotokarton, w Tonkarton (ohne Velour seit 25.12.2026)
  const foto = f => [[.8, f.k]], ton = f => [[.8, f.w]];                         // je eine Schicht, dicker gezeichnet als in echt (0,4 mm)
  /** Wandstück, a von der Mitte, b von der Unterkante; loch: ob Fenster schon offen */
  function wandUmriss(w) { const k = K3(), b = (w === 'vorne' || w === 'hinten') ? k.W[0] : k.W[1]; return eck(-b / 2, 0, b / 2, k.W[2]); }
  function wandLoch(w) { const k = K3(); if (w === 'vorne') { const [f, u, b, h] = k.FE, a = f - k.W[0] / 2; return [eck(a, u, a + b, u + h)]; } return w === 'hinten' ? k.LOCH.map(([x, z, , g]) => kreis(x, z - .5, g)) : []; }
  const wand = (w, sw, zu) => platte(wandUmriss(w), zu ? [] : wandLoch(w), foto(farben(sw)));
  const bp = P => P.map(([u, v]) => [u - K3().BO[0] / 2, K3().BO[1] / 2 - v]);  // Bodenzeichnung (Rückseite, vorne unten) → a, b um die Mitte
  const boden = (um, L, sw) => platte(bp(um), L.map(bp), ton(farben(sw)));
  const T = .8, NORM = { hinten: [0, -1, 0], vorne: [0, 1, 0], links: [1, 0, 0], rechts: [-1, 0, 0] };   // von vorne gesehen liegt x+ links
  function inBox(o, w) {
    const z = .9;
    if (w === 'boden') return lage(o, M(1, 0, 0), M(0, -1, 0), M(0, 0, -1), M(0, 0, .85));
    if (w === 'hinten') return lage(o, M(1, 0, 0), M(0, 0, 1), M(0, -1, 0), M(0, -82.45 + T, z));
    if (w === 'vorne') return lage(o, M(-1, 0, 0), M(0, 0, 1), M(0, 1, 0), M(0, 82.45 - T, z));
    if (w === 'links') return lage(o, M(0, 1, 0), M(0, 0, 1), M(1, 0, 0), M(109.95 - T, 0, z));
    return lage(o, M(0, -1, 0), M(0, 0, 1), M(-1, 0, 0), M(-109.95 + T, 0, z));
  }
  function streifenEck(sx, sy, sw) {
    const k = K3(), g = new THREE.Group(), f = sw ? F.schwarz : F.weich, h = k.STREIF[1], b = k.STREIF[0] / 2;
    const p = quader(.6, h, b, f), q = quader(b, h, .6, f); p.position.copy(M(sx * 99.7, sy * (72.2 + b / 2), h / 2 + .9)); q.position.copy(M(sx * (99.4 + b / 2), sy * 72.2, h / 2 + .9)); g.add(p, q); return g;
  }
  /** Alu-Box; Wände auf der Kamera-Seite werden durchsichtig */
  function kiste(s, nie = []) {
    const k = K3(), al = (um, l) => platte(um, l, [[3, F.alu, { metalness: .35, roughness: .5 }]]);
    const b = quader(226, 3, 171, F.alu, { metalness: .35, roughness: .5 }); b.position.y = -1.5; s.g.add(b);
    const W = { hinten: lage(al(eck(-113, 0, 113, 139), [...k.LOCH.map(([x, z, d]) => kreis(x, z, d)), ...k.KLEIN.map(([x, z]) => kreis(x, z, 3.2, 16))]), M(1, 0, 0), M(0, 0, 1), M(0, -1, 0), M(0, -82.5, 0)),
      vorne: lage(al(eck(-113, 0, 113, 139), []), M(-1, 0, 0), M(0, 0, 1), M(0, 1, 0), M(0, 82.5, 0)), links: lage(al(eck(-82.5, 0, 82.5, 139), []), M(0, 1, 0), M(0, 0, 1), M(1, 0, 0), M(110, 0, 0)), rechts: lage(al(eck(-82.5, 0, 82.5, 139), []), M(0, -1, 0), M(0, 0, 1), M(-1, 0, 0), M(-110, 0, 0)) };
    for (const [n, o] of Object.entries(W)) { s.g.add(o); if (!nie.includes(n)) s.waende.push({ o, n, min: .13 }); }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const p = quader(10, 140, 10, F.pf, { metalness: .3, roughness: .5 }); p.position.copy(M(sx * 105, sy * 77.5, 70)); s.g.add(p); const l = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .4, 16), stoff(0x33373d)); l.position.copy(M(sx * 105, sy * 77.5, 140.1)); s.g.add(l); }
    for (const [x, y] of [[-50, -49], [50, -49], [-77.1, 0], [77.1, 0], [-60, 49], [60, 49]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 5, 6), stoff(F.messing, { metalness: .6, roughness: .35 })); m.position.copy(M(x, y, 2.5)); m.castShadow = true; s.g.add(m); }
  }
  const BOXSICHT = { az: 66, el: 40, c: M(0, 0, 62), r: 172 }, HINTEN = { az: -72, el: 16, c: M(8, -60, 68), r: 140 }, TISCH = (r = 165, el = 60, c = V(0, 0, 0)) => ({ az: -90, el, c, r });
  /** Box mit fertigen Teilen und Teilen, die nacheinander hineinkommen */
  function einbau(T_, fest, neue, o = {}) {
    const s = neu(T_, o.sicht || BOXSICHT), k = K3(); kiste(s, o.nie);
    const mach = n => n === 'boden' ? inBox(boden(k.AUSSEN, [k.INNEN, ...k.FELD.map(f => eck(...f))], o.sw), n) : n[0] === 'p' ? streifenEck(+n.slice(1).split(',')[0], +n.split(',')[1], o.sw) : inBox(wand(n, o.sw, n === 'hinten' && o.zu), n);
    for (const n of fest) { const x = mach(n); s.g.add(x); if (NORM[n] && !(o.nie || []).includes(n)) s.waende.push({ o: x, n, min: .16 }); }
    for (const [n, a] of neue) herein(s, mach(n), n, a);
    return s;
  }
  /** Stück kommt von oben in die Box und wird angedrückt */
  function herein(s, x, n, a, min = .45) {
      const p = x.position.clone(), no = NORM[n], i = no ? M(...no).multiplyScalar(-26) : n[0] === 'p' ? M(-Math.sign(+n.slice(1).split(',')[0]) * 22, -Math.sign(+n.split(',')[1]) * 22, 0) : V(0, 0, 0); s.g.add(x);
      let da = 0; s.u.push(t => { const ab = 1 - r(t, a + .3, a + 2.1), an = 1 - r(t, a + 2.2, a + 2.9); x.position.set(p.x + i.x * an, p.y + 165 * ab, p.z + i.z * an); da = r(t, a, a + .3); klar(x, da); });
      if (no) s.waende.push({ o: x, n, min, da: () => da });
  }
  const alle = ['boden', 'hinten', 'vorne', 'links', 'rechts'], PF = ['p-1,-1', 'p1,-1', 'p-1,1', 'p1,1'];

  const AUS = [
    () => { const s = einbau(11.5, [], [['boden', .3], ...PF.map((p, i) => [p, 6.4 + .4 * i])], { sicht: { ...BOXSICHT, el: 50 } });      // Welches Papier wohin: Fotokarton orange, Tonkarton blau
      alle.slice(1).forEach((w, i) => herein(s, inBox(wand(w), w), w, 2.9 + .3 * i, .07));
      marke(s, M(0, 0, 3), 'Boden: Tonkarton', 'name', 2.6); marke(s, M(0, -80, 122), 'Wände: Fotokarton', 'name', 5.6); marke(s, M(-100, -73, 100), 'Pfosten: Tonkarton', 'name', 9.2); return s; },
    () => { const s = neu(7, { ...BOXSICHT, el: 46 }); kiste(s); [[M(-100, -77, 142), M(100, -77, 142), '200 mm'], [M(-105, 72.5, 142), M(-105, -72.5, 142), '145 mm'], [M(-20, -80.5, 0), M(-20, -80.5, 139), '139 mm']].forEach(([p, q, t], i) => { const m = stab(p, q, 2.4, F.rot); s.g.add(m); s.u.push(x => strecke(m, r(x, .4 + 1.6 * i, 1.7 + 1.6 * i))); marke(s, p.clone().add(q).multiplyScalar(.5), t, '', 1.2 + 1.6 * i); }); return s; },
    () => { const s = neu(12, TISCH(285, 62, V(5, 0, 0))), k = K3(), [L, S, H] = k.W; matte(s, 500, 340); let n = 0;
      [[-120, L, ['vorne', 'hinten']], [120, S, ['links', 'rechts']]].forEach(([x, b, N]) => { const re = platte([[-105, 0], [105, 0], [105, 297], [-105, 297]], [eck(-105 + .01, 297 - 2 * H, -105 + b, 297 - .01)], [[.8, F.karton]]); tisch(re, 297, x); s.g.add(re); const re0 = n;
        N.forEach((t, i) => { const z = 297 - (i + 1) * H, p = tisch(platte(eck(-b / 2, 0, b / 2, H), [], [[.8, F.karton]]), 297, x - 105 + b / 2, -z); s.g.add(p); const y0 = p.position.clone(), a = .5 + 2.2 * n, P = eck(-105, z, -105 + b, z + H).map(([u, v]) => V(x + u, 1.3, 148.5 - v)); s.u.push(schnitt(s.g, P, true, a, a + 2)); const m = n;
          s.u.push(q => { const w = r(q, 9.4, 10.4); p.position.set(y0.x + (x < 0 ? -9 : 9) * w, y0.y + 14 * w, y0.z + (i ? 8 : -8) * w); }); marke(s, V(x - 105 + b / 2, 4, 148.5 - z - H / 2), t, 'name'); n++; });
        s.u.push(q => klar(re, 1 - .75 * r(q, 9.4, 10.4))); mass(s, V(x - 105, 3, -160), V(x - 105 + b, 3, -160), b + ' mm'); });
      mass(s, V(-236, 3, -148.5), V(-236, 3, -148.5 + H), H + ' mm'); mass(s, V(-236, 3, -148.5 + H), V(-236, 3, -148.5 + 2 * H), H + ' mm'); return s; },
    () => { const s = neu(8, TISCH(135)), k = K3(), [L, , H] = k.W, [f, u, b, h] = k.FE, W = wandLoch('vorne')[0]; matte(s); s.g.add(tisch(wand('vorne'), H)); const x = tisch(platte(W, [], foto(farben())), H); s.g.add(x);
      s.u.push(schnitt(s.g, W.map(([a, c]) => V(a, 1.3, H / 2 - c)), true, .8, 4.2)); s.u.push(raus(x, 4.4)); const z = H / 2 - u, y = 3.2, q = z + 33; mass(s, V(-L / 2, y, q), V(-L / 2 + f, y, q), f + ' mm'); mass(s, V(-L / 2 + f, y, q), V(-L / 2 + f + b, y, q), b + ' mm'); mass(s, V(-L / 2 + f + b, y, q), V(L / 2, y, q), f + ' mm');
      mass(s, V(86, y, H / 2), V(86, y, z), u + ' mm'); mass(s, V(86, y, z), V(86, y, z - h), h + ' mm'); marke(s, V(0, 3, -H / 2 + 8), 'oben', 'name'); return s; },
    () => { const s = einbau(8, [], [], { sicht: HINTEN, nie: ['hinten'] }), k = K3(); const w = inBox(wand('hinten', false, true), 'hinten'); w.position.y += .1; s.g.add(w); const u = quader(199, .8, 8, F.weich); u.position.copy(M(0, -78, .4)); s.g.add(u);
      k.LOCH.forEach(([x, z, d], i) => s.u.push(schnitt(s.g, kreis(x, z, d - 1.6).map(([a, b]) => M(a, -83.4, b)), true, .8 + 3 * i, 3.4 + 3 * i, 'stift', 0xffffff, .9))); marke(s, M(60, -86, 98), 'großes Loch', 'name'); marke(s, M(50, -86, 14), 'kleineres Loch', 'name'); marke(s, M(-60, -86, 40), 'Rückwand von hinten außen', 'name'); return s; },
    () => { const s = neu(9, TISCH(158, 60, V(14, 0, 0))), k = K3(), [L, , H] = k.W; matte(s); s.g.add(tisch(wand('hinten'), H)); const y = 3.2;
      k.LOCH.forEach(([x, z, d, g], i) => { const C = kreis(x, z - .5, g), a = .6 + 3.8 * i, o = tisch(platte(C, [], foto(farben())), H); s.g.add(o); s.u.push(schnitt(s.g, C.map(([p, q]) => V(p, 1.3, H / 2 - q)), true, a, a + 2.8)); s.u.push(raus(o, a + 3)); kreis(x, z - .5, d, 36).forEach((p, j, A) => { if (j % 2) return; const q = A[(j + 1) % 36], m = stab(V(p[0], 1.2, H / 2 - p[1]), V(q[0], 1.2, H / 2 - q[1]), .7, 0xffffff); s.g.add(m); s.u.push(t => { m.visible = t < a + 3; }); });
        marke(s, V(x - g / 2 - 26, 3, H / 2 - z), 'Ø ' + g + ' mm', 'name'); mass(s, V(L / 2 + 10 + 24 * i, y, H / 2), V(L / 2 + 10 + 24 * i, y, H / 2 - z + .5), '≈ ' + Math.round(z) + ' mm'); });
      mass(s, V(60, y, -H / 2 - 10), V(L / 2, y, -H / 2 - 10), '≈ 40 mm'); mass(s, V(50, y, H / 2 + 10), V(L / 2, y, H / 2 + 10), '≈ 50 mm'); marke(s, V(-60, 3, 0), 'beschriftete Seite oben', 'name'); return s; },
    () => bodenSchritt(1), () => bodenSchritt(2), () => bodenSchritt(3),
    () => { const s = neu(11, TISCH(158, 48, V(5, 0, 0))), [b, h] = K3().STREIF; matte(s, 380, 240);
      for (let i = 0; i < 4; i++) { const x = -90 + i * 30, a = .4 + 1.3 * i, g = new THREE.Group(), l = new THREE.Group(), q = new THREE.Group(); const T2 = platte(eck(-b / 2, 0, 0, h), [], ton(farben())), T3 = platte(eck(0, 0, b / 2, h), [], ton(farben())); tisch(T2, h); tisch(T3, h); l.add(T2); q.add(T3); g.add(l, q); const ri = stab(V(0, 1.1, -h / 2), V(0, 1.1, h / 2), .7, 0xffffff); g.add(ri); s.u.push(t => strecke(ri, r(t, a + 1, a + 1.7))); g.position.x = x; s.g.add(g);
        s.u.push(schnitt(s.g, eck(x - b / 2, 0, x + b / 2, h).map(([p, v]) => V(p, 1.4, h / 2 - v)), true, a, a + 1.2)); if (i === 3) { s.u.push(t => { const w = r(t, 6, 7.2), z = r(t, 7.4, 9.2); g.position.set(x + 85 * w, 22 * w, 0); q.rotation.z = -Math.PI / 2 * z; }); } }
      mass(s, V(-99, 3, -h / 2 - 9), V(-81, 3, -h / 2 - 9), b + ' mm'); mass(s, V(-110, 3, -h / 2), V(-110, 3, h / 2), h + ' mm'); marke(s, V(85, 48, 0), 'in der Mitte falten', 'name', 7.3); marke(s, V(85, 10, 40), 'von der Rille weg falten', 'name', 9.2); return s; },
    () => { const s = neu(8, TISCH(185, 34, V(0, 55, 0))), H = K3().W[2]; const z = quader(330, 1, 240, 0xe9e6dc, { roughness: 1 }); z.position.y = -.8; s.g.add(z); for (let i = 0; i < 9; i++) { const l = quader(60, .2, 2, 0xb9b5a8); l.position.set(-130 + (i % 2) * 260 * .98, 0, -105 + i * 26); s.g.add(l); } s.g.add(tisch(wand('vorne'), H));
      const d = new THREE.Group(), k = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 80, 28), stoff(F.gold, { metalness: .3, roughness: .4 })), h = new THREE.Mesh(new THREE.CylinderGeometry(9, 12, 14, 20), stoff(F.rot)), n = new THREE.Mesh(new THREE.ConeGeometry(30, 118, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0x9fb6cf, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false })); k.position.y = 40; h.position.y = 87; const kn = new THREE.Group(); kn.add(k, h); kn.rotation.x = -.5; kn.position.set(0, 80, 60); n.position.set(0, 60, 0); d.add(kn, n); s.g.add(d);
      const pkt = []; for (let i = 0; i < 90; i++) { const x = -96 + (i * 37 % 193), zz = -64 + (i * 53 % 129), b = zz < -20 ? 0 : zz < 22 ? 1 : 2; if (Math.abs(x) < 16 && zz > -10 && zz < 26) continue; const m = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, .3, 8), stoff(0xffffff)); m.position.set(x, 1, zz); s.g.add(m); pkt.push([m, .5 + b * 2 + ((b % 2 ? 96 - x : x + 96) / 192) * 1.9]); }
      s.u.push(t => { pkt.forEach(([m, a]) => { m.visible = t > a; }); const b = Math.min(2, Math.floor((t - .5) / 2)), w = lin(t, .5 + Math.max(0, b) * 2, 2.4 + Math.max(0, b) * 2), x = b % 2 ? 96 - 192 * w : -96 + 192 * w; d.position.set(x, 0, [-42, 0, 42][Math.max(0, b)]); n.visible = t > .4 && t < 6.5; }); marke(s, V(-60, 4, 88), 'beschriftete Seite nach oben', 'name'); mass(s, V(150, 2, 0), V(150, 118, 0), 'etwa 20 cm', V(5, 0, 0)); return s; },
    () => einbau(6, [], [['boden', .3]]),
    () => einbau(6, ['boden'], [['hinten', .3]]),
    () => einbau(6, ['boden', 'hinten'], [['vorne', .3]], { sicht: { ...BOXSICHT, az: -58, el: 42 } }),
    () => einbau(9.5, ['boden', 'hinten', 'vorne'], [['links', .3], ['rechts', 3.6]], { sicht: { ...BOXSICHT, az: 78, el: 50 } }),
    () => einbau(11, alle, PF.map((p, i) => [p, .3 + 1.8 * i]), { sicht: { ...BOXSICHT, el: 52 } }),
    () => { const s = einbau(10, [...alle, ...PF], [], { sicht: HINTEN, nie: ['hinten'] }), w = werkzeug('stift', M(.35, -1, .35)); s.g.add(w); const R = K3().KLEIN.map(([x, z], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(4.2, .8, 10, 32), stoff(F.rot)); m.position.copy(M(x, -85.8, z)); s.g.add(m); s.u.push(t => { m.visible = t > 1 + 1.15 * i; }); return M(x, -85.5, z); });
      s.u.push(t => { const i = Math.min(6, Math.max(0, Math.floor((t - .5) / 1.15))), q = t - .5 - 1.15 * i; w.visible = t > .4 && t < 8.7; const e = Math.max(-1, 1 - 3.2 * weich(q / .5)) * (q < .65 ? 1 : 1) + r(q, .65, 1.05) * 2; w.position.copy(R[i]).add(M(0, -14 * Math.max(-.35, e), 0)); }); marke(s, M(40, -86, 118), '7 kleine Löcher von außen', 'name'); return s; },
    () => { const s = einbau(11, [...alle, ...PF], [], { sw: true, sicht: { ...BOXSICHT, el: 48 } }), v = new THREE.Group(), k = quader(146.9, 40, 90.7, 0xe6e6e1); k.position.y = 20; v.add(k); s.g.add(v); s.u.push(t => { v.position.y = .3 + 190 * (1 - r(t, 5, 7.6)); klar(v, r(t, 4.6, 5)); });
      marke(s, M(0, 0, 3), 'Feld fürs SpectroVis: blank', 'name', .3, 4.6); marke(s, M(92, 20, 3), '3 Felder blank', 'name', .3, 4.6); marke(s, M(60, -80, 96), '2 Löcher frei', 'name', .3, 4.6); marke(s, M(0, 0, 44), 'SpectroVis passt ohne Kraft', 'name', 7.7); return s; },
  ];
  let zusatz; const SZENEN = id => id === 'k3' ? AUS : (zusatz = zusatz || window.B3SZENEN({ V, r, lin, klar, stoff, quader, neu, matte, marke, mass, TISCH, schnitt, werkzeug, kreis, platte, lage, stab, strecke, modell, F }))[id];
  let eigen; const NEU = () => eigen = eigen || mitHelena(window.B3NEU({ V, r, lin, klar, stoff, quader, neu, matte, marke, mass, TISCH, schnitt, werkzeug, kreis, platte, lage, stab, strecke, modell, F }, SZENEN('hilfen')));
  const mitHelena = n => Object.assign(n, window.B3HELENA({ V, r, stoff, neu, matte, klar, platte, lage, quader, modell }, SZENEN('hilfen'), n.hilf)), NUR = new URLSearchParams(location.search).has('nur');      // Seite „Für Helena“ zeigt nur die Bühne
  if (NUR) document.body.classList.add('b3-nur');
  function bodenSchritt(n) {
    const k = K3(), [B, H] = k.BO, s = neu([9, 13, 8][n - 1], n === 3 ? TISCH(172, 60, V(20, 0, 0)) : TISCH(160)), f = farben(), y = 2.6, X = (u, v, h = 1.2) => V(u - B / 2, h, v - H / 2), kante = P => P.map(([u, v]) => X(u, v)), aus = P => { const o = platte(bp(P), [], ton(f)); tisch(o, 0); s.g.add(o); return o; }, leg = (P, L) => { const o = boden(P, L); tisch(o, 0); s.g.add(o); return o; };
    matte(s); marke(s, V(0, 3, -H / 2 - 16), 'hinten', 'name'); marke(s, V(0, 3, H / 2 + (n === 1 ? 34 : 16)), 'vorne', 'name');
    const m = (u1, v1, u2, v2, t) => mass(s, X(u1, v1, y), X(u2, v2, y), t + ' mm');
    if (n === 1) {
      leg(k.AUSSEN, []); const R = eck(0, 0, B, H), ra = leg([[-20, -16], [B + 20, -16], [B + 20, H + 16], [-20, H + 16]], [R]), e = k.ECK; s.u.push(schnitt(s.g, kante(R), true, .4, 4)); s.u.push(raus(ra, 4.1, 0, 0, 28));
      [[0, 0], [B - e, 0], [B - e, H - e], [0, H - e]].forEach(([u, v], i) => { const o = aus(eck(u, v, u + e, v + e)), a = 4.6 + .9 * i, iu = u ? u : e, iv = v ? v : e; s.u.push(schnitt(s.g, kante([[iu, v ? H : 0], [iu, iv], [u ? B : 0, iv]]), false, a, a + .7)); s.u.push(raus(o, a + .75, (u ? 1 : -1) * 14, (v ? 1 : -1) * 14, 24)); });
      m(0, H + 26, B, H + 26, B); m(-28, 0, -28, H, H); marke(s, X(30, 22, 3), 'Ecken 10 × 10 mm', 'name', 4.6); marke(s, X(B / 2, H / 2, 3), 'Tonkarton, Unterseite oben', 'name');
    } else if (n === 2) {
      const [a, b, c, d] = k.SV, R = eck(a, b, c, d), INNEN = k.INNEN; leg(k.AUSSEN, [INNEN]); const mi = aus(R); s.u.push(schnitt(s.g, kante(R), true, .5, 4)); s.u.push(raus(mi, 4.2, 0, 0, 60));
      k.KERB.forEach(([u1, v1, u2, v2], i) => { const o = aus(eck(u1, v1, u2, v2)), t = 5.4 + 1.05 * i, P = v2 <= b ? [[u1, v2], [u1, v1], [u2, v1], [u2, v2]] : v1 >= d ? [[u1, v1], [u1, v2], [u2, v2], [u2, v1]] : u2 <= a ? [[u2, v1], [u1, v1], [u1, v2], [u2, v2]] : [[u1, v1], [u2, v1], [u2, v2], [u1, v2]]; s.u.push(schnitt(s.g, kante(P), false, t, t + .8)); s.u.push(raus(o, t + .85, 0, 0, 26)); });
      const vorher = s.L.length; m(a, 66, c, 66, c - a); m(125, b, 125, d, d - b); m(0, 66, a, 66, a); m(c, 66, B, 66, B - c); m(84, 0, 84, b, b); m(84, d, 84, H, H - d); s.L.slice(vorher).forEach(l => { l.klein = 5.3; }); m(0, 14, k.KERB[0][0], 14, k.KERB[0][0]); m(0, H - 14, k.KERB[2][0], H - 14, k.KERB[2][0]); m(k.KERB[1][2], 14, B, 14, B - k.KERB[1][2]); m(k.KERB[3][2], H - 14, B, H - 14, B - k.KERB[3][2]); marke(s, X(80, 100, 3), 'Kerben: 8 breit, 7 tief', 'name', 5.4);
    } else {
      leg(k.AUSSEN, [k.INNEN, ...k.FELD.map(q => eck(...q))]);
      k.FELD.forEach((q, i) => { const e = aus(eck(...q)), t = .6 + 1.9 * i; s.u.push(schnitt(s.g, kante(eck(...q)), true, t, t + 1.6)); s.u.push(raus(e, t + 1.65)); }); let v = 0; const x = B + 26, W = [0, ...k.FELD.flatMap(q => [q[1], q[3]]), H]; for (let i = 1; i < W.length; i += 2) m(x + (i % 2 ? 0 : 0), W[i - 1], x, W[i], W[i] - W[i - 1]);
      m(k.FELD[0][2], -8, B, -8, B - k.FELD[0][2]); m(k.FELD[0][0], -8, k.FELD[0][2], -8, 22); marke(s, X(B / 2, H / 2, 3), 'Feld fürs SpectroVis', 'name');
    }
    return s;
  }

  // ---------------------------------------------------------------- Karten mit fertigem 3D-Modell
  const lager = {}; let lader;
  function modell(url) {
    if (!lader) { const d = new THREE.DRACOLoader(); d.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/libs/draco/gltf/'); lader = new THREE.GLTFLoader(); lader.setDRACOLoader(d); }
    return lager[url] = lager[url] || new Promise((ja, nein) => lader.load(url + '?v=' + D.v, g => ja(g.scene), undefined, nein)).catch(e => { delete lager[url]; throw e; });
  }
  /** getrennte Stücke eines Teils (Abstand > 4 mm im Grundriss oder in der Höhe) als Kästen */
  function haufen(o) {
    o.updateMatrixWorld(true); const Z = new Map(), g = 4, v = V(0, 0, 0);
    o.traverse(m => { if (!m.isMesh) return; const p = m.geometry.attributes.position, ix = m.geometry.index, P = [0, 1, 2].map(() => V(0, 0, 0)), n = ix ? ix.count : p.count;
      const rein = q => { const k = [q.x, q.y, q.z].map(x => Math.floor(x / g)).join(); let z = Z.get(k); if (!z) Z.set(k, z = new THREE.Box3()); z.expandByPoint(q); };
      for (let i = 0; i < n; i += 3) { P.forEach((q, j) => q.fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(m.matrixWorld)); for (let e = 0; e < 3; e++) { const A = P[e], B = P[(e + 1) % 3], k = Math.max(1, Math.ceil(A.distanceTo(B) / g)); for (let j = 0; j <= k; j++) rein(v.copy(A).lerp(B, j / k)); } } });
    const aus = [], offen = new Set(Z.keys());
    for (const k of Z.keys()) { if (!offen.delete(k)) continue; const b = new THREE.Box3(), S = [k]; while (S.length) { const q = S.pop(), [x, y, z] = q.split(',').map(Number); b.union(Z.get(q)); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const w = [x + i, y + j, z + l].join(); if (offen.delete(w)) S.push(w); } } aus.push(b); }
    return aus;
  }
  const nam = x => D.namen[x] || x;
  /** 25.12.2026: Das Modell passt nicht zur offenen Seite, eins von beiden ist älter. Einmal neu laden, sonst schweben fremde Messspitzen im Bild */
  function passt(k, o) {
    const da = o.children.map(c => c.userData.name || c.name).sort(), soll = k.kn && [...k.kn].sort(); if (!soll || da.join('|') === soll.join('|')) return true;
    let schon = ''; try { schon = sessionStorage.getItem('mb-b3-neu'); if (schon !== k.id + D.v) sessionStorage.setItem('mb-b3-neu', k.id + D.v); } catch (e) { schon = k.id + D.v; }
    if (schon !== k.id + D.v) { location.reload(); return false; }
    for (const c of o.children) if (!soll.includes(c.userData.name || c.name)) c.visible = false; return true;
  }
  async function ausModell(k, n) {
    if (k.s[n].mg) return messgeraet(k.s[n]);
    if (k.s[n].sz !== undefined) return SZENEN('w1b')[k.s[n].sz]();
    if (k.s[n].e) return NEU()[k.s[n].e]();                                  // eigene Szene aus bau3d_neu.js
    const q = await modell(k.glb), s = neu(5, null), o = q.clone(true), st = k.s[n], G = {}; o.scale.setScalar(1000); s.g.add(o); if (!passt(k, o)) return new Promise(() => { });
    o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.castShadow = m.receiveShadow = true; m.userData.f = m.material.color.clone(); m.userData.o = m.material.opacity; } });
    for (const c of [...o.children]) { const na = c.userData.name || c.name; if (k.fb && na in k.fb) G[na] = { c, v: c.position.clone() }; }
    if (k.fb) for (const na of Object.keys(k.fb)) if (!G[na]) throw Error('Teil fehlt: ' + na);
    const kasten = new THREE.Box3(), grau = new THREE.Color(0xaab0b8), dran = [];
    for (const [na, { c, v }] of Object.entries(G)) {
      const erst = k.s.findIndex(x => x.g.includes(na)), jetzt = st.g.includes(na), schwebt = st.g.includes('~' + na); c.position.set(0, 0, 0);
      if (!jetzt && !schwebt && (/Spitze an|^Ersatz /.test(na) || !k.immer && (erst > n || erst < 0))) { c.visible = false; continue; }
      if (!jetzt && !schwebt) c.traverse(m => { if (m.isMesh) m.material.color.lerp(grau, .72); });
      if (schwebt) c.position.copy(v); if (jetzt) dran.push({ c, v, weg: v.length() > 1e-6 });
    }
    if (st.nah) for (const c of o.children) if (!Object.values(G).some(x => x.c === c)) c.visible = false;               // nah: nur die genannten Teile, groß
    const blass = k.te ? Object.entries(G).filter(([na]) => !st.g.includes(na) && !st.g.includes('~' + na)).map(([, x]) => x.c) : [];      // Tests: nur Platine und das, worum es geht, bestimmen den Ausschnitt
    s.g.updateMatrixWorld(true); o.traverse(m => { let p = m, da = true; while (p) { da = da && p.visible && !blass.includes(p); p = p.parent; } if (m.isMesh && da) kasten.expandByObject(m); });
    for (const d of dran) if (d.weg && !(k.te && st.zus)) { const b = new THREE.Box3().setFromObject(d.c); b.translate(d.v.clone().multiplyScalar(650)); kasten.union(b); }
    const unten = k.te && st.mm && (st.b || k.b)[1] < 0;
    if (unten) { kasten.makeEmpty(); dran.forEach(d => kasten.expandByObject(d.c)); const m = kasten.getCenter(V(0, 0, 0)); m.y = kasten.max.y; kasten.setFromCenterAndSize(m, V(40, 6, 30)); }      // Messen auf der Unterseite: nah an die Lötstellen
    else if (k.te && st.zus) kasten.max.y -= Math.max(0, kasten.max.y - kasten.min.y - 48);      // Messspitzen dürfen oben hinausragen, die Platine bleibt groß
    if (st.alt && dran.length) { kasten.setFromObject(dran[0].c); kasten.expandByScalar(9); }      // Alternativ-Schritt: nah heran
    if (st.gross && dran.length) { kasten.makeEmpty(); dran.forEach(d => kasten.expandByObject(d.c)); kasten.expandByScalar(7); }      // gross: nah an das neue Teil, der Rest der Platine bleibt als Umgebung
    const c = kasten.getCenter(V(0, 0, 0)), [az, el] = st.b || k.b; const gr = kasten.getSize(V(0, 0, 0)); s.sicht = { az, el, c, r: gr.length() / 2 * (gr.y > 1.4 * Math.max(gr.x, gr.z) ? 1.16 : 1.05) };   // hohe Teile: etwas weiter weg, sonst fehlt oben ein Stück
    dran.forEach((d, i) => { const a = .4 + (st.zus ? 0 : i * .3); s.u.push(t => { if (d.weg) { const w = 1 - r(t, a + .3, a + 2.2); d.c.position.copy(d.v).multiplyScalar(w); klar(d.c, r(t, a - .2, a + .2)); } const p = d.weg ? r(t, a + 2.1, a + 2.4) * (1 - r(t, a + 2.6, a + 3.1)) : .5 - .5 * Math.cos(t * Math.PI * 2 / 1.6); d.c.traverse(m => { if (m.isMesh && m.material.emissive) { m.material.emissive.copy(m.userData.f); m.material.emissiveIntensity = p * (d.weg ? .5 : .75); } }); }); });
    dran.forEach(d => {
      const na = Object.keys(G).find(x => G[x].c === d.c), an = d.weg ? 2.7 : .2, H = haufen(d.c), b = new THREE.Box3(); H.forEach(h => b.union(h)); const p = b.getCenter(V(0, 0, 0));
      if (unten) { const z = V(0, -1e9, 0), v = V(0, 0, 0); d.c.traverse(m => { if (m.isMesh) { const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) if (v.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld).y > z.y) z.copy(v); } });      // Ring um die Lötstelle, Name erst am Griff
        const ri = new THREE.Mesh(new THREE.TorusGeometry(1.45, .22, 10, 40), new THREE.MeshBasicMaterial({ color: 0xffd400 })); ri.rotation.x = Math.PI / 2; ri.position.copy(z); s.g.add(ri); marke(s, z.clone().lerp(p, .62), nam(na).replace(/^(\S+) Spitze an /, '$1: ').replace(/ \(.*/, ''), 'name', .2); return; }
      if (k.te && !/Spitze an/.test(na)) { const z = p.clone(); z.y = b.max.y; p.y = b.max.y + s.sicht.r * .3; marke(s, p, nam(na), 'name', an); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, z]), new THREE.LineBasicMaterial({ color: 0x22262d })); s.g.add(l); s.u.push(t => { l.visible = t >= an; }); return; }     // Name mit Strich darüber, damit der kleine Stecker frei bleibt
      if (H.length < 2 && !st.gross || /^(Schläuche|Kabel)/.test(na)) { p.y = b.max.y + 3; marke(s, p, nam(na), 'name', an); return; }
      p.y = b.max.y + s.sicht.r * (st.gross ? .62 : .22); marke(s, p, nam(na), 'name', an);                                                  // mehrere Stücke: Linien vom Namen zu jedem Stück
      const L = H.map(h => { const z = h.getCenter(V(0, 0, 0)); z.y = h.max.y; const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, z]), new THREE.LineBasicMaterial({ color: 0x22262d })); s.g.add(l); return l; }); s.u.push(t => L.forEach(l => { l.visible = t >= an; }));
    });
    if (st.nah) for (const [na, { c }] of Object.entries(G)) if (st.g.includes('~' + na) && k.s.findIndex(x => x.g.includes('~' + na)) === n) { const b = new THREE.Box3().setFromObject(c), p = b.getCenter(V(0, 0, 0)); p.y = b.max.y + 2; marke(s, p, nam(na), 'name', .2); }
    if (!dran.length) s.T = 60; if (st.plus) await NEU()[st.plus](s, G, o); return s;                                  // plus: Modell mit eigenen Zusätzen
  }

  // ---------------------------------------------------------------- Multimeter VC-23 (25.12.2026, nach Joshis Foto gezeichnet; Anzeige sinngemäß)
  const DREH = { aus: 152, volt: 123, piep: 95, diode: 95, ohm: 95 }, MB = 62, MH = 130, KN = [31, 71], BU = [[18, 116], [44, 116]], ROTM = 0xd61f26, MM = {
    piep: { s: 'Schalter auf Ω', m: 'MODE drücken, bis •))) im Display steht', a: 'OL', z: ['piep'] }, volt: { s: 'Schalter auf V', m: 'MODE drücken, bis DC im Display steht', a: '0.00', z: ['DC', 'V'] },
    diode: { s: 'Schalter auf Ω', m: 'MODE drücken, bis das Dioden-Zeichen ▶| im Display steht', a: 'OL', z: ['diode'] }, ohm: { s: 'Schalter auf Ω', m: 'MODE drücken, bis nur Ω im Display steht', a: 'OL', z: ['Ω'] } };
  /** Vorderseite zeichnen, 10 Punkte je mm; o: Schalterstellung (null = ohne Knopf), Anzeige, Zeichen, Feld hervorheben, Kabel */
  function mmFront({ st = null, a = '', z = [], hell = '', kabel = false }) {
    const c = document.createElement('canvas'); c.width = MB * 10; c.height = MH * 10; const g = c.getContext('2d'), txt = (s, x, y, h, f = '#f2f3f5', al = 'center', w = 700) => { g.fillStyle = f; g.font = `${w} ${h}px "IBM Plex Sans",Arial,sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    const rund = (x, y, b, h, q, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + b, y, x + b, y + h, q); g.arcTo(x + b, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + b, y, q); g.fill(); };
    const wellen = (x, y, q, f) => { g.fillStyle = g.strokeStyle = f; g.beginPath(); g.arc(x, y, q * .16, 0, 7); g.fill(); g.lineWidth = q * .13; for (const i of [.42, .7, .98]) { g.beginPath(); g.arc(x, y, q * i, -.75, .75); g.stroke(); } };
    g.fillStyle = '#2b2d31'; g.fillRect(0, 0, c.width, c.height); txt('VOLTCRAFT', 50, 62, 40, '#f2f3f5', 'left'); txt('VC-23', 570, 62, 40, '#f2f3f5', 'right'); rund(50, 100, 520, 250, 16, '#111214'); rund(66, 116, 488, 218, 8, a ? '#c9d3bd' : '#6f746c');
    if (a) { txt(a, 530, 250, 140, '#15180f', 'right'); z.forEach((s, i) => s === 'piep' ? wellen(100, 160, 46, '#15180f') : s === 'diode' ? mmDiode(g, 130, 162, 52, '#15180f') : txt(s, 90 + i * 100, 160, 56, '#15180f', 'left')); }
    rund(60, 385, 140, 74, 16, '#d61f26'); txt('MODE', 130, 424, 38); rund(420, 385, 140, 74, 16, '#c9cbce'); txt('HOLD', 490, 424, 38, '#2b2d31');
    const [kx, ky] = KN.map(q => q * 10), P = (w, q) => [kx + q * Math.cos(w * Math.PI / 180), ky - q * Math.sin(w * Math.PI / 180)]; g.fillStyle = '#1b1c1f'; g.beginPath(); g.arc(kx, ky, 262, 0, 7); g.fill();
    for (const [n, w, s] of [['volt', 123, 'V'], ['piep', 95, ''], ['temp', 67, '°C'], ['ma', 41, 'mA'], ['ua', 16, 'µA'], ['ncv', -9, 'NCV']]) {
      const an = n === hell; g.fillStyle = an ? '#ffc72e' : '#b9c6d2'; g.beginPath(); g.arc(kx, ky, 258, -(w + 13) * Math.PI / 180, -(w - 13) * Math.PI / 180); g.arc(kx, ky, 172, -(w - 13) * Math.PI / 180, -(w + 13) * Math.PI / 180, true); g.fill(); const [x, y] = P(w, 214);
      if (n === 'piep') { txt('Ω', x - 28, y, 58, '#15171a'); wellen(x + 12, y, 38, '#15171a'); } else txt(s, x, y, n === 'volt' ? 62 : 38, '#15171a'); }
    txt('OFF', ...P(154, 222), 46);
    if (st !== null) { g.save(); g.translate(kx, ky); g.rotate(-st * Math.PI / 180); g.fillStyle = '#3c3f45'; g.beginPath(); g.arc(0, 0, 160, 0, 7); g.fill(); g.fillStyle = '#17181a'; g.fillRect(-150, -34, 300, 68); g.fillStyle = '#ffffff'; g.fillRect(84, -10, 66, 20); g.restore(); }
    txt('COM', 180, 1070, 46); txt('V Ω', 440, 1070, 46);
    for (const [i, f] of [[0, '#050505'], [1, '#d61f26']]) { const [x, y] = BU[i].map(q => q * 10); g.fillStyle = '#0b0b0c'; g.beginPath(); g.arc(x, y, 62, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#6a6e76'; g.stroke(); if (kabel) { g.fillStyle = f; g.beginPath(); g.arc(x, y, 50, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = i ? '#ff8a8e' : '#777c85'; g.stroke(); g.strokeStyle = i ? '#ff8a8e' : '#777c85'; g.lineWidth = 46; g.beginPath(); g.moveTo(x, y); g.lineTo(x, MH * 10); g.stroke(); g.strokeStyle = f; g.lineWidth = 36; g.beginPath(); g.moveTo(x, y); g.lineTo(x, MH * 10); g.stroke(); } }
    return c;
  }
  const mmDiode = (g, x, y, q, f) => { g.fillStyle = g.strokeStyle = f; g.lineWidth = q * .14; g.beginPath(); g.moveTo(x - q, y); g.lineTo(x + q, y); g.moveTo(x + q * .42, y - q * .55); g.lineTo(x + q * .42, y + q * .55); g.stroke(); g.beginPath(); g.moveTo(x - q * .45, y - q * .55); g.lineTo(x + q * .42, y); g.lineTo(x - q * .45, y + q * .55); g.fill(); };
  const mmBilder = {}, mmBild = (n, an) => mmBilder[n + an] = mmBilder[n + an] || mmFront({ a: MM[n].a, z: an ? MM[n].z : [n === 'volt' ? 'AC' : n === 'ohm' ? 'piep' : 'Ω'], hell: n === 'volt' ? n : 'piep', kabel: true }).toDataURL('image/png');
  /** Kasten neben jedem Messschritt: das Multimeter stellt sich selbst ein (Schalter, MODE, Anzeige), darunter was gut und was schlecht ist */
  const mmKasten = st => `<div class="b3-mm"><div class="b3-vc" role="img" aria-label="Multimeter: ${esc(MM[st.mm].s)}, ${esc(MM[st.mm].m)}" style="--zu:${-DREH[st.mm]}deg;--ab:${-DREH.aus}deg"><img src="${mmBild(st.mm, 0)}" alt="" width="620" height="1300"><img class="fertig" src="${mmBild(st.mm, 1)}" alt="" width="620" height="1300"><i class="mode"></i><i class="knopf-dreh"></i></div><div><b>So stellst du das Multimeter ein</b><ol><li class="s1"><b>${esc(MM[st.mm].s)}</b></li><li class="s2">${esc(MM[st.mm].m)}</li><li>Schwarzes Kabel links in COM, rotes rechts</li></ol></div></div>` + (st.ok ? `<div class="b3-ok"><b>Gut</b>${esc(st.ok[0])}</div><div class="b3-ok schlecht"><b>Schlecht</b>${esc(st.ok[1])}</div>` : '');
  /** Schritt „Multimeter einstellen“: Kabel stecken, Schalter drehen, MODE drücken, Spitzen zusammenhalten */
  function messgeraet(st) {
    const piep = st.mm === 'piep', s = neu(piep ? 12.5 : 6.5, { az: -90, el: 58, c: V(piep ? 24 : 4, 8, 8), r: piep ? 92 : 84 }), X = (x, y, h) => V(x - MB / 2, h, y - MH / 2), OB = 30, g = s.g;
    const k = quader(MB, OB, MH, 0x2b2d31); k.position.y = OB / 2; g.add(k); const tisch_ = quader(300, 3, 240, 0xd9d6cd, { roughness: .95 }); tisch_.position.set(20, -1.6, 0); tisch_.castShadow = false; g.add(tisch_);
    const tex = o => { const q = new THREE.CanvasTexture(mmFront(o)); q.encoding = THREE.sRGBEncoding; q.anisotropy = 8; return q; }, zeichen = piep ? [[0, tex({})], [5.1, tex({ a: 'OL', z: ['Ω'], hell: 'piep' })], [7.6, tex({ a: 'OL', z: ['piep'], hell: 'piep' })], [9.6, tex({ a: '0.1', z: ['piep'], hell: 'piep' })]] : [[0, tex({ a: 'OL', z: ['piep'], hell: 'piep' })], [1.9, tex({ a: '0.00', z: ['AC', 'V'], hell: 'volt' })], [4, tex({ a: '0.00', z: ['DC', 'V'], hell: 'volt' })]];
    const f = new THREE.Mesh(new THREE.PlaneGeometry(MB, MH), new THREE.MeshStandardMaterial({ map: zeichen[0][1], roughness: .7 })); f.rotation.x = -Math.PI / 2; f.position.y = OB + .05; f.receiveShadow = true; g.add(f); s.u.push(t => { const q = zeichen.filter(x => t >= x[0]).pop()[1]; if (f.material.map !== q) { f.material.map = q; } });
    const dr = new THREE.Group(), sch = new THREE.Mesh(new THREE.CylinderGeometry(15.5, 16, 2.4, 48), stoff(0x3c3f45)), gr = quader(30, 3.6, 6.5, 0x17181a), ze = quader(7, .4, 2, 0xffffff); sch.position.y = 1.2; sch.castShadow = true; gr.position.y = 3.6; ze.position.set(11, 5.5, 0); dr.add(sch, gr, ze); dr.position.copy(X(...KN, OB)); g.add(dr);
    const [w0, w1, a, b] = piep ? [DREH.aus, DREH.piep, 3.9, 5] : [DREH.piep, DREH.volt, .8, 1.8]; s.u.push(t => { dr.rotation.y = (w0 + (w1 - w0) * r(t, a, b)) * Math.PI / 180; });
    const mo = quader(14, 3, 7.4, ROTM), mt = piep ? [5.7, 6.7] : [3.1]; mo.position.copy(X(13, 42.2, OB + 1)); g.add(mo); const ho = quader(14, 3, 7.4, 0xc9cbce); ho.position.copy(X(49, 42.2, OB + 1)); g.add(ho); const druck = t => Math.max(0, ...mt.map(q => r(t, q, q + .25) * (1 - r(t, q + .35, q + .6)))); mo.material.emissive.set(0xff5a3c); s.u.push(t => { mo.position.y = OB + 1 - 1.6 * druck(t); mo.material.emissiveIntensity = druck(t) * .9; });
    const kabel = (i, farbe, ab) => { const o = new THREE.Group(), p = X(...BU[i], OB), hoch = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 14, 24), stoff(farbe)), quer = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.4, 20, 24), stoff(farbe)); hoch.position.set(0, 7, 0); quer.rotation.x = Math.PI / 2; quer.position.set(0, 11, 12); hoch.castShadow = quer.castShadow = true; o.add(hoch, quer);
      const lit = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 11, 20), V(2, 5, 34), V(i ? 26 : 44, -26, 36), V(i ? 40 : 66, -28, 18)]), 40, 1.9, 10), stoff(farbe)); lit.castShadow = true; if (piep) o.add(lit); else o.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 11, 20), V(0, 6, 32), V(0, -26, 48)]), 20, 1.9, 10), stoff(farbe))); g.add(o); s.u.push(t => { o.position.copy(p); o.position.y += piep ? 46 * (1 - r(t, ab, ab + 1.3)) : 0; if (piep) klar(o, r(t, ab - .3, ab + .1)); }); };
    kabel(0, 0x141414, .5); kabel(1, ROTM, 2.1);
    if (piep) for (const [i, farbe] of [[0, 0x141414], [1, ROTM]]) { const o = new THREE.Group(), sp = new THREE.Mesh(new THREE.CylinderGeometry(.9, .2, 12, 12), stoff(0xd9dee4, { metalness: .6, roughness: .3 })), gf = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3, 46, 20), stoff(farbe)), kr = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 1.6, 24), stoff(farbe)); sp.position.y = 6; gf.position.y = 35; kr.position.y = 14; gf.castShadow = kr.castShadow = true; o.add(sp, gf, kr);
      const z = i ? 1 : -1; o.quaternion.setFromUnitVectors(V(0, 1, 0), V(z * .8, .22, .55).normalize()); g.add(o); s.u.push(t => { const q = 1 - r(t, 8.4, 9.5); o.position.set(78 + z * 16 * q, 8, -36); klar(o, r(t, 7.8, 8.3)); }); }
    const nm = (p, x, von, bis) => marke(s, p, x, 'name', von, bis);
    if (piep) { nm(X(93, 104, 30), 'Schwarz links in COM', .6, 2.1); nm(X(93, 104, 30), 'Rot rechts daneben', 2.2, 3.8); nm(X(93, 66, 30), 'Schalter auf Ω drehen', 3.9, 5.6); nm(X(93, 42, 30), 'MODE drücken', 5.7, 7.6); nm(X(93, 18, 30), 'Piep-Zeichen im Display', 7.6, 8.8); nm(V(78, 24, -46), 'Spitzen zusammen: es piept', 9.5); }
    else { nm(X(90, 66, 30), 'Schalter auf V drehen', .6, 3); nm(X(90, 42, 30), 'MODE drücken', 3, 4.1); nm(X(90, 18, 30), 'Im Display steht DC', 4.1); }
    return s;
  }

  // ---------------------------------------------------------------- Bühne
  function start() {
    THREE.ColorManagement.legacyMode = false; const c = $('#c'); renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .66; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    buehne = new THREE.Scene(); buehne.environment = new THREE.PMREMGenerator(renderer).fromScene(new THREE.RoomEnvironment(), .04).texture; kamera = new THREE.PerspectiveCamera(32, 1, 5, 6000);
    const l = new THREE.DirectionalLight(0xffffff, .9); l.name = 'licht'; l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0006; l.shadow.normalBias = .6; buehne.add(l, l.target);
    orbit = new THREE.OrbitControls(kamera, c); orbit.enableDamping = true; orbit.dampingFactor = .12; orbit.addEventListener('start', () => { flug = null; if (szene) szene.frei = true; }); new ResizeObserver(gross).observe($('.b3-buehne')); gross(); laeuft = true; requestAnimationFrame(bild);
  }
  function gross() { const b = renderer.domElement, w = b.clientWidth, h = b.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); hindZeit = 0; if (szene) szene.L.forEach(l => { l.w = l.h = 0; }); kamera.aspect = w / h; kamera.updateProjectionMatrix(); if (szene) fahre(szene.sicht, true); }
  const ort = s => { const a = s.az * Math.PI / 180, e = s.el * Math.PI / 180, d = V(Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a)), h = Math.tan(kamera.fov * Math.PI / 360), k = Math.min(h, h * kamera.aspect * 1.12); return s.c.clone().add(d.multiplyScalar(s.b ? Math.max(s.r / h, s.b / (h * kamera.aspect * .95)) : s.r / k * .98)); };   // b = halbe Breite: füllt breite Bilder besser
  /** Kamerafahrt: s.fahrt = [[Zeit, Blick], …]. Wer selbst dreht, behält seinen Blick (frei), „Blick zurück“ holt die Fahrt wieder */
  function reise(s) { const F_ = s.fahrt, t = Math.min(uhr, s.T); let i = 0; while (i < F_.length - 1 && F_[i + 1][0] <= t) i++; const A = F_[i][1], a = ort(A); orbit.minDistance = A.r * .25; orbit.maxDistance = A.r * 12; kamera.position.copy(a); orbit.target.copy(A.c); if (i) { const w = r(t, F_[i][0], F_[i][0] + 1.1), B = F_[i - 1][1]; kamera.position.lerpVectors(ort(B), a, w); orbit.target.lerpVectors(B.c, A.c, w); } }
  function fahre(s, sofort) { orbit.minDistance = s.r * .25; orbit.maxDistance = s.r * 12; const p = ort(s); if (sofort || RUHE) { kamera.position.copy(p); orbit.target.copy(s.c); orbit.update(); flug = null; } else flug = { a: performance.now(), p0: kamera.position.clone(), z0: orbit.target.clone(), p, z: s.c.clone() }; }
  /** Sprungknöpfe für lange Animationen: s.kap = [[Zeit, Name], …], stehen über dem Text (01.01.2027) */
  function kapitel(s) { const el = $('#kap'); if (!el) return; el.hidden = !s.kap; if (!s.kap) return; el.innerHTML = '<b>Direkt zu einem Kabel:</b>' + s.kap.map(([, n], i) => `<button type="button" data-i="${i}">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b || szene !== s) return; uhr = s.kap[b.dataset.i][0] + .01; s.frei = false; flug = null; halt = RUHE; if (RUHE) uhr = Math.min(s.T, (s.kap[+b.dataset.i + 1] || [s.T + .4])[0] - .4); $('#pause').setAttribute('aria-pressed', halt); $('#pause').textContent = halt ? 'Abspielen' : 'Pause'; $('.b3-buehne').scrollIntoView({ block: 'nearest' }); }; s.kapAn = -1; }
  function kapitelAn() { const s = szene; if (!s.kap || s.kapAn === undefined) return; let i = s.kap.length - 1; while (i > 0 && s.kap[i][0] > uhr) i--; if (i === s.kapAn) return; s.kapAn = i; document.querySelectorAll('#kap button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
  function weg(o) { o.traverse(m => { if (m.isLine || m.isMesh) { if (karte.eigen) m.geometry.dispose(); [].concat(m.material).forEach(x => x.dispose()); } }); }
  function bild(jetzt) {
    requestAnimationFrame(bild); const dt = Math.min(.1, (jetzt - letzte) / 1000); letzte = jetzt; if (!szene || document.hidden) return; male(dt);
  }
  function male(dt) {
    if (!halt) { uhr += dt; if (uhr > szene.T + 1.6) uhr = 0; } szene.upd(Math.min(uhr, szene.T)); kapitelAn();
    if (flug) { const w = weich((performance.now() - flug.a) / 900); kamera.position.lerpVectors(flug.p0, flug.p, w); orbit.target.lerpVectors(flug.z0, flug.z, w); if (w >= 1) flug = null; } else if (szene.fahrt && !szene.frei) reise(szene); orbit.update();
    for (const w of szene.waende) { const n = M(...NORM[w.n]), c = M(...NORM[w.n].map((x, i) => x * [111, 84, 0][i])); const da = w.da ? w.da() : 1, vor = kamera.position.clone().sub(c).dot(n) > 0; w.h = w.h ?? (vor ? w.min : 1); w.h += ((vor ? w.min : 1) - w.h) * Math.min(1, dt * 8 || 1); klar(w.o, w.h * da); }
    renderer.render(buehne, kamera); const B = renderer.domElement.clientWidth, H = renderer.domElement.clientHeight;
    const sicht = [];
    for (const l of szene.L) { const p = l.p.clone().project(kamera), an = p.z < 1 && uhr >= l.von && Math.min(uhr, szene.T) <= l.bis && !(B < 600 && (l.weit || uhr > (l.klein ?? 1e9))); l.el.style.display = an ? '' : 'none'; if (!an) continue; l.w = l.w || l.el.offsetWidth; l.h = l.h || l.el.offsetHeight; const x = (p.x + 1) / 2 * B, y = (1 - p.y) / 2 * H, w = Math.min(l.w / 2 + 4, B / 2), weit = l.art === 'name' ? 8 : H * .6; if (x < -8 || x > B + 8 || y < -weit || y > H + weit) { l.el.style.display = 'none'; continue; } l.x = Math.min(Math.max(x, w), B - w); [l.o, l.u] = platz(l, H); l.y = Math.min(Math.max(y, l.o), l.u); sicht.push(l); }
    const eng = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 3, ab = (a, b) => (a.h + b.h) / 2 + 2;
    sicht.sort((a, b) => a.y - b.y).forEach((l, i) => { for (let k = 0; k < i; k++) { const q = sicht[k]; if (eng(l, q) && Math.abs(l.y - q.y) < ab(l, q)) l.y = q.y + ab(l, q); } });
    for (let i = sicht.length - 1; i >= 0; i--) { const l = sicht[i]; for (let k = sicht.length - 1; k > i; k--) { const q = sicht[k]; if (eng(l, q) && l.y > q.y - ab(l, q)) l.y = q.y - ab(l, q); } l.y = Math.min(l.y, l.u); }      // unten ist Schluss: von dort nach oben schieben
    sicht.forEach(l => { l.el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) translate(-50%,-50%)`; });
  }
  /* Beschriftungen bleiben im Bild und liegen nie unter einem Knopf */
  let hind = [], hindZeit = 0;
  function platz(l, H) {
    const n = performance.now(); if (n - hindZeit > 600) { hindZeit = n; const c = renderer.domElement.getBoundingClientRect(); hind = [...document.querySelectorAll('.b3-buehne .b3-zurueck, .b3-buehne .b3-werkzeug button')].map(e => e.getBoundingClientRect()).filter(q => q.width && q.top < c.bottom).map(q => [q.left - c.left - 4, q.top - c.top - 4, q.right - c.left + 4, q.bottom - c.top + 4]); }
    const a = l.w / 2, b = l.h / 2; let o = b + 3, u = H - b - 3; for (const q of hind) if (l.x + a > q[0] && l.x - a < q[2]) { if (q[1] + q[3] > H) u = Math.min(u, q[1] - b); else o = Math.max(o, q[3] + b); } return [o, u];
  }
  function zeige(s) {
    if (szene) { buehne.remove(szene.g); weg(szene.g); } szene = s; buehne.add(s.g); $('#marken').innerHTML = ''; for (const l of s.L) { l.el = document.createElement('span'); l.el.className = l.art; l.el.textContent = l.text; l.el.style.display = 'none'; $('#marken').append(l.el); }
    uhr = RUHE ? s.T : 0; halt = RUHE; $('#pause').setAttribute('aria-pressed', halt); $('#pause').textContent = halt ? 'Abspielen' : 'Pause';
    const L = buehne.getObjectByName('licht'), q = s.sicht.r; L.position.copy(s.sicht.c).add(V(q * .9, (s.sicht.el < 0 ? -2.4 : 2.4) * q, q * 1.1)); L.target.position.copy(s.sicht.c); Object.assign(L.shadow.camera, { left: -q * 1.5, right: q * 1.5, top: q * 1.5, bottom: -q * 1.5, near: 1, far: q * 6 }); L.shadow.camera.updateProjectionMatrix(); L.shadow.needsUpdate = true; s.upd(uhr);
  }

  // Seite „Fehler finden“ (fehler.html, 02.01.2027): gleiche Bühne, eigene Texte und Szenen
  if (window.B3FEHLER) { karte = { eigen: true }; window.B3FEHLER({ schritt: (id, t) => { const k = D.karten.find(q => q.id === id), n = k.s.findIndex(s => s.t === t); if (n < 0) throw Error('Schritt fehlt: ' + id + ' ' + t); return ausModell(k, n); }, D, $, esc, RUHE, V, r, lin, klar, stoff, quader, neu, matte, marke, mass, lage, platte, kreis, modell, F, K: SZENEN('hilfen'), SZ: SZENEN, N: NEU(), W: NEU().hilfen, mm: { mmFront, mmKasten, DREH, MB, MH, KN, BU },
    zeige(s, sofort) { if (!laeuft) start(); zeige(s); fahre(s.sicht, sofort); kapitel(s); }, weg() { if (szene) { buehne.remove(szene.g); weg(szene.g); szene = null; } }, nochmal() { uhr = 0; halt = false; if (szene) szene.frei = false; }, pause(an) { halt = an; }, blick() { if (szene) { szene.frei = false; fahre(szene.sicht); } },
    zeit(t) { halt = true; fahre(szene.sicht, true); szene.frei = false; uhr = t * szene.T; for (let i = 0; i < 3; i++) male(1); return renderer.domElement; }, get szene() { return szene; } }); return; }

  // ---------------------------------------------------------------- Seite
  const FARBE = [['karton', 'Fotokarton'], ['weich', 'Tonkarton']];
  const GES = D.karten.reduce((a, k) => a + k.s.length, 0), merke = x => { try { localStorage.setItem('mb-b3-schritt', x); } catch (e) { } };
  // ---------------------------------------------------------------- Fertig-Haken je Schritt, gemeinsam mit dem Baubegleiter (plan.js, team.js; 28.12.2026)
  const FT = window.MBFERTIG, SPEICHER = 'mb-bb-v1', HAKEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19.5 7"/></svg>';
  let stand = {}; try { stand = JSON.parse(localStorage.getItem(SPEICHER)) || {}; } catch (e) { } stand.ft = stand.ft || {}; stand.vorhanden = stand.vorhanden || {};
  const da = (k, i) => FT.schritt(stand.ft, k.id, k.s[i].t), titel = k => k.s.map(s => s.t);
  const sichern = () => { try { const a = JSON.parse(localStorage.getItem(SPEICHER)) || {}; localStorage.setItem(SPEICHER, JSON.stringify({ ...a, ft: stand.ft, vorhanden: stand.vorhanden })); } catch (e) { } };
  const teamSchreibe = (art, q, w) => { if (window.MBTEAM) window.MBTEAM.schreibe(art, q, w); };
  let wartet = null;
  function anmelden() {      // gleiche Frage wie im Baubegleiter, der Name gilt für beide Seiten
    if ($('#anmeldung')) return; const el = document.createElement('div'); el.id = 'anmeldung'; el.className = 'anmeldung'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'anm-titel');
    el.innerHTML = `<div class="anm-karte"><h2 id="anm-titel">Wer bist du?</h2><p class="detail">Dann sehen alle, wer was abgehakt hat. Ein Passwort gibt es nicht.</p><div class="anm-namen">${Object.keys(window.MBNAMEN).map(n => `<button type="button" class="anm-name" data-ich="${n}">${n}</button>`).join('')}</div><button type="button" class="knopf-leise" data-ich="">Abbrechen</button></div>`;
    el.onclick = e => { const b = e.target.closest('[data-ich]'); if (!b) return; if (b.dataset.ich) try { localStorage.setItem('mb-bb-ich', b.dataset.ich); } catch (x) { } el.remove(); const w = wartet; wartet = null; if (b.dataset.ich && w) w(); }; document.body.append(el); el.querySelector('.anm-name').focus();
  }
  const ohneNamen = w => { if (window.MBTEAM && !window.MBTEAM.ich()) { wartet = w; anmelden(); return true; } return false; };
  function fertigMalen() {
    if ($('#spieler').hidden || !FT) { if (!$('#wahl').hidden) $('#wahl').querySelectorAll('li[data-k]').forEach(li => { const k = D.karten.find(q => q.id === li.dataset.k), n = k.s.filter((s, i) => da(k, i)).length; li.classList.toggle('ok', n === k.s.length); li.querySelector('.b3-st').textContent = n === k.s.length ? 'Fertig' : n ? `${n} von ${k.s.length} fertig` : ''; }); return; }
    const [id, x] = location.hash.slice(1).split('-'), k = D.karten.find(q => q.id === id); if (!k) return; const n = Math.min(k.s.length, Math.max(1, parseInt(x, 10) || 1)) - 1, an = da(k, n), b = $('#fertig'), alle = k.s.every((s, i) => da(k, i));
    b.setAttribute('aria-pressed', an); b.innerHTML = (an ? HAKEN : '') + 'Fertig'; $('#weiter').classList.toggle('zweit', !an);
    $('#punkte').querySelectorAll('a').forEach((a, i) => { const f = da(k, i); a.classList.toggle('ok', f); if (f) a.setAttribute('aria-label', a.title + ', fertig'); });
    const kf = $('#karte-fertig'); if (kf) kf.hidden = !alle;
    const fo = $('#fotos'), fh = window.MBFOTOS.hinweis(stand.ft, id, n + 1); if (fo && fo._h !== fh) { fo.innerHTML = fh; fo._h = fh; }
    const T = FT.IM3D[`${id}-${n + 1}`], el = $('#druckteile'); if (el) el.innerHTML = T ? `<h2>Fertig gedruckt?</h2><ul class="d-reihe">${T.map(i => `<li><img src="heute/${i}.webp?v=${D.hv}" alt="" width="800" height="600"><b>${esc(D.dn[i])}</b><button type="button" class="f-haken" data-d="${i}" aria-pressed="${FT.druck(stand, i)}">${FT.druck(stand, i) ? HAKEN : ''}Fertig</button></li>`).join('')}</ul>` : '';
  }
  function fertigSetzen(k, n) { if (ohneNamen(() => fertigSetzen(k, n))) return; FT.setze(stand.ft, k.id, titel(k), n, !da(k, n), (q, w) => teamSchreibe('ft', q, w)); sichern(); fertigMalen(); }
  function druckSetzen(i) { if (ohneNamen(() => druckSetzen(i))) return; FT.setzeDruck(stand, i, !FT.druck(stand, i), teamSchreibe); sichern(); fertigMalen(); }
  function fotoSetzen(n) { if (ohneNamen(() => fotoSetzen(n))) return; window.MBFOTOS.setze(stand.ft, n, teamSchreibe); sichern(); fertigMalen(); const b = $(`#fotos [data-foto="${n}"]`); if (b) b.focus({ preventScroll: true }); }
  if (!NUR) {
    $('#fertig').onclick = () => { if (karte) fertigSetzen(karte, nr); }; $('#inhalt').addEventListener('click', e => { const b = e.target.closest('[data-d]'), f = e.target.closest('[data-foto]'); if (b) druckSetzen(b.dataset.d); if (f) fotoSetzen(+f.dataset.foto); });
    window.MBAPP = { anmelden, uebernehmen(g) { stand.ft = g.ft; stand.vorhanden = g.vorhanden; sichern(); fertigMalen(); } };
    const lade = u => new Promise(j => { const s = document.createElement('script'); s.src = u; s.onload = s.onerror = j; document.body.append(s); }), v = (document.documentElement.innerHTML.match(/bau3d_daten\.js(\?v=\w+)/) || [])[1] || '';
    lade('assets/js/team-config.js' + v).then(() => lade('assets/js/team.js' + v));
  }
  let wahlY = 0;
  // Platinenfoto (100 × 90 mm, 16 Punkte je mm) mit markiertem Steckplatz: [x, y, Breite, Höhe, Aufdruck auf der Platine, Kabel]
  const PLATINE = { J11: [62, 2, 190, 128, 'TASTER', 'W6'], J12: [250, 8, 214, 126, 'LEDS', 'W7'], J5: [442, 4, 230, 124, 'BME KK', 'W13'], J3: [674, 4, 230, 130, 'BME280', 'W3'], J4: [902, 0, 136, 128, 'REED', 'W3'], J9: [1042, 0, 142, 112, 'REED TURM', 'W4'], J2: [1184, 8, 222, 126, 'LED-MODUL', 'W2'], J10: [0, 556, 58, 308, 'microSD', 'W8'], J6: [692, 1300, 168, 140, 'PUMPE', 'W5'] };
  function platzHtml(L) {
    const Q = L.map(j => [j, ...PLATINE[j]]), schild = ([j, x, y, w, h, , k], i) => { const W = 400, H = 104, unten = y < 700, X = Math.max(10, Math.min(1590 - W, x + w / 2 - W / 2 + (Q.length > 1 ? (i ? 60 : -60) : 0))), Y = j === 'J10' ? 890 : unten ? y + h + 90 + i * 150 : y - 90 - H; return `<path d="M${x + w / 2} ${unten ? y + h : y} L${X + W / 2} ${Y === 890 || unten ? Y : Y + H}" stroke="#ffc72e" stroke-width="10"/><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="22" fill="#ffc72e"/><text x="${X + W / 2}" y="${Y + 73}" text-anchor="middle" font-size="62" font-weight="700" fill="#17181b">${k} an ${j}</text>`; };
    const alt = Q.map(q => `${q[6]} kommt an ${q[0]}, dort steht ${q[5]}`).join('. ');
    return `<h2>${L.length > 1 ? 'Hier kommen sie später hin' : 'Hier kommt der Stecker später hin'}</h2><figure class="b3-platz"><svg viewBox="0 0 1600 1440" role="img" aria-label="Foto der Platine. ${esc(alt)}"><defs><mask id="platz-loch"><rect width="1600" height="1440" fill="#fff"/>${Q.map(q => `<rect x="${q[1]}" y="${q[2]}" width="${q[3]}" height="${q[4]}" rx="14" fill="#000"/>`).join('')}</mask></defs><image href="anleitung/platine_oben.webp?v=${D.v}" width="1600" height="1440"/><rect width="1600" height="1440" fill="#0b0d10" opacity=".62" mask="url(#platz-loch)"/>${Q.map(q => `<rect x="${q[1] + 5}" y="${q[2] + 5}" width="${q[3] - 10}" height="${q[4] - 10}" rx="12" fill="none" stroke="#ffc72e" stroke-width="12"/>`).join('')}${Q.map(schild).reverse().join('')}</svg><figcaption>${Q.map(q => `<b>${q[6]} an ${q[0]}:</b> Auf der Platine steht daneben „${esc(q[5])}“.`).join('<br>')} Eingesteckt wird erst später, wenn die Anleitung es sagt. Der Stecker passt nur in einer Richtung.</figcaption></figure>`;
  }
  async function geh() {
    const [id, x] = location.hash.slice(1).split('-'), k = id === 'helena' ? D.helena : D.karten.find(q => q.id === id); if (id === 'helena' && !NUR) { location.replace('index.html#helena' + (x > 1 ? '-' + (x - 1) : '')); return; } if (k && !$('#wahl').hidden) wahlY = scrollY; $('#wahl').hidden = !!k; $('#spieler').hidden = !k; if (!k) { if (szene) { buehne.remove(szene.g); weg(szene.g); szene = null; } lauf++; wahl(); scrollTo(0, wahlY); return; }   // 24.12.: sonst blieb das alte Modell liegen
    const wechsel = karte !== k; nr = Math.min(k.s.length, Math.max(1, parseInt(x, 10) || 1)) - 1; const st = k.s[nr], letzter = nr === k.s.length - 1, m = ++lauf;
    document.title = `${st.t} · ${k.t}`; const alle = GES, zahl = k.ab + nr, ende = zahl === alle; if (!NUR) merke(k.id + '-' + (nr + 1));
    $('#inhalt').innerHTML = `${k.te ? `<span class="b-test">${esc(k.te)}</span>` : ''}${st.alt ? '<span class="b-test b-alt">Alternativ-Schritt</span>' : ''}<small class="b3-zahl">Schritt ${zahl} von ${alle}</small><progress max="${alle}" value="${zahl}" aria-label="Fortschritt"></progress><small class="karte-name">${esc(k.t)}${k.s.length > 1 ? ` (${nr + 1} von ${k.s.length})` : ''}</small><h1>${esc(st.t)}</h1><div id="kap" class="b3-kap" hidden></div>${st.x.split('\n').map(z => `<p>${esc(z)}</p>`).join('')}` + (st.tl ? `<h2>Das brauchst du</h2><ul class="b3-was">${st.tl.map(([b, n, x]) => `<li><img src="heute/${b}.webp?v=${D.hv}" alt="" width="800" height="600"><span><b>${esc(n)}</b>${esc(x)}</span></li>`).join('')}</ul>` : '') + (st.pj ? platzHtml(st.pj) : '') + (st.mm ? mmKasten(st) : '') + (st.p ? `<h2>${st.p.length > 1 ? 'Welches Papier wofür' : 'Dieses Papier nimmst du'}</h2><ul class="b3-was papier">${st.p.map(([b, n, x]) => `<li><img src="${b}?v=${D.v}" alt="" width="800" height="600"><span><b>${esc(n)}</b>${esc(x)}</span></li>`).join('')}</ul>` : '') + (st.h ? `<div class="warnung"><b>${esc(st.h[0])}</b>${esc(st.h[1])}</div>` : '') + (nr === 0 && k.a ? `<div class="warnung"><b>Achtung</b>${esc(k.a)}</div>` : '') + '<div id="fotos"></div>' + (letzter ? `<div class="pruefen"><b>Fertig, wenn</b>${esc(k.f)}${k.w ? `<br>Danach warten: ${esc(k.w)}.` : ''}</div>` : '') + '<div id="druckteile"></div><p class="b3-hilfe"><a href="fehler.html">Klappt etwas nicht? Fehler finden</a></p><p id="karte-fertig" class="b3-kf" hidden>Dieser Abschnitt ist fertig.</p>'
      + (st.m.length ? `<h2>Das ist gemeint</h2><ul class="b3-was">${st.m.map(([b, n, x]) => `<li><img src="heute/${b}.webp?v=${D.hv}" alt="" width="800" height="600" loading="lazy"><span><b>${esc(n)}</b>${esc(x)}</span></li>`).join('')}</ul>` : '') + `<p class="detail"><a href="index.html#bau-${k.id}">Alle Teile und Tabellen zu diesem Abschnitt</a><br><a href="index.html#abhaken">Teile abhaken</a></p>`
      + (k.m ? `<ul class="b3-farben">${FARBE.map(([f, n]) => `<li><i style="background:#${F[f].toString(16).padStart(6, '0')}"></i>${n}</li>`).join('')}</ul><p class="detail" style="margin-top:8px">Die Farben sind nur zum Unterscheiden. In echt ist alles schwarz.</p>` : k.teil ? '<p class="detail">Hier siehst du das wichtigste Teil dieser Karte zum Drehen.</p>' : '');
    $('#roll').scrollTop = 0; $('#vor').disabled = zahl === 1; $('#weiter').textContent = ende ? 'Box ist fertig' : 'Weiter →'; $('#punkte').innerHTML = k.s.map((s, i) => `<a href="#${k.id}-${i + 1}" title="${esc(s.t)}" aria-label="Schritt ${k.ab + i}: ${esc(s.t)}"${i === nr ? ' aria-current="step"' : ''}>${k.ab + i}</a>`).join(''); fertigMalen();
    if (wechsel && karte) { await Promise.race([schau(true), new Promise(j => setTimeout(j, 1500))]); if (m !== lauf) return; if (neuer) return location.reload(); }      // neue Karte: erst prüfen, ob die Seite noch die neueste ist
    const la = $('#laden'); if (!window.THREE || !THREE.GLTFLoader) { la.textContent = 'Die 3D-Ansicht konnte nicht laden. Prüfe das Internet und lade die Seite neu.'; return; }
    try { if (!laeuft) start(); if (!k.eigen && !lager[k.glb]) { la.textContent = '3D lädt …'; la.hidden = false; } const s = k.eigen ? await SZENEN(k.id)[nr]() : await ausModell(k, nr); if (m !== lauf) return; la.hidden = true; const alt = szene; if (alt) { buehne.remove(alt.g); weg(alt.g); szene = null; } karte = k; zeige(s); fahre(s.sicht, wechsel || !alt); kapitel(s); }
    catch (e) { console.error(e); if (m === lauf) { la.hidden = false; la.textContent = 'Das 3D-Modell konnte nicht laden. Lade die Seite neu.'; } }
  }
  function wahl() {
    document.title = 'Bauanleitung in 3D · Messbox Baubegleiter';
    let alt = ''; try { alt = localStorage.getItem('mb-b3-schritt') || ''; } catch (e) { }
    const [ai, an] = alt.split('-'), ak = D.karten.find(k => k.id === ai), az = ak && +an >= 1 && +an <= ak.s.length ? ak.ab + +an - 1 : 0, bis = k => k.ab + k.s.length - 1;
    $('#wahl').innerHTML = `<a class="heim" href="index.html#anleitung">← Zum Plan</a><h1>Bauanleitung in 3D</h1><p>${GES} Schritte in der Reihenfolge, in der gebaut wird: von der Alu-Box bis zur fertigen Messbox. Du kannst dich in jedem Schritt umschauen und ihn unten auf fertig setzen.</p><p class="b3-los">${az > 1 ? `<a class="knopf gross" href="#${alt}">Weiter bei Schritt ${az}</a>` : ''}<a class="knopf ${az > 1 ? 'zweit' : 'gross'}" href="#${D.karten[0].id}-1">Bei Schritt 1 anfangen</a></p><nav class="b3-los" aria-label="Tests">${D.karten.filter(k => k.te).map(k => `<a class="knopf zweit b-testknopf" href="#${k.id}-1"><span class="b-test">${esc(k.te)}</span>${esc(k.t)}</a>`).join('')}</nav>`
      + D.phasen.map((p, i) => { const L = D.karten.filter(k => k.ph === i); return `<h2>${i + 1}. ${esc(p)}<small>Schritt ${L[0].ab} bis ${bis(L[L.length - 1])}</small></h2><ol>${L.map(k => `<li data-k="${k.id}"${k.te ? ' class="test"' : ''}><a href="#${k.id}-1"><img src="anleitung/${k.id}.webp?v=${D.v}" alt="" width="1200" height="900" loading="lazy">${k.te ? `<span class="b-test">${esc(k.te)}</span>` : ''}<b>${esc(k.t)}</b><small>Schritt ${k.ab}${k.s.length > 1 ? ' bis ' + bis(k) : ''}</small><span class="b3-st"></span></a></li>`).join('')}</ol>`; }).join(''); fertigMalen();
  }
  const schritt = d => { if (!karte || NUR) return; const z = karte.ab + nr + d, k = D.karten.find(q => z >= q.ab && z < q.ab + q.s.length); if (k) location.hash = `${k.id}-${z - k.ab + 1}`; else if (z > GES) location.hash = 'alle'; };
  $('#vor').onclick = () => schritt(-1); $('#weiter').onclick = () => schritt(1); $('#blick').onclick = () => { if (!szene) return; szene.frei = false; if (szene.fahrt) flug = null; else fahre(szene.sicht); };
  const pause = an => { halt = an; $('#pause').setAttribute('aria-pressed', an); $('#pause').textContent = an ? 'Abspielen' : 'Pause'; };
  $('#nochmal').onclick = () => { uhr = 0; pause(false); }; $('#pause').onclick = () => { if (halt && szene && uhr >= szene.T) uhr = 0; pause(!halt); };
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') schritt(1); else if (e.key === 'ArrowLeft') schritt(-1); else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); $('#pause').click(); } });
  // Neue Fassung online? Dann beim nächsten Schritt selbst neu laden (25.12.2026: alte Fassung blieb offen)
  const fassung = x => (x.match(/bau3d_daten\.js\?v=(\w+)/) || [])[1], meine = fassung(document.documentElement.innerHTML); let neuer = false, zuletzt = Date.now();
  const schau = gleich => { if (!meine || neuer || Date.now() - zuletzt < (gleich ? 5000 : 60000)) return Promise.resolve(); zuletzt = Date.now(); return fetch('bau3d.html?t=' + zuletzt, { cache: 'no-store' }).then(q => q.ok ? q.text() : '').then(x => { const v = fassung(x); neuer = !!v && v !== meine; }).catch(() => { }); };
  setInterval(() => schau(), 65000); document.addEventListener('visibilitychange', () => { if (!document.hidden) schau(); });
  let geht = geh(); addEventListener('hashchange', () => { if (neuer) return location.reload(); geht = geh(); });
  window.B3 = { marken: () => szene.L.filter(l => l.el.style.display !== 'none').map(l => ({ t: l.text, a: l.art, x: l.x, y: l.y, w: l.w, h: l.h })), zeit(t) { pause(true); fahre(szene.sicht, true); uhr = t * szene.T; for (let i = 0; i < 3; i++) male(1); return renderer.domElement; }, fertig: () => geht, zahl: id => SZENEN(id).length, get szene() { return szene; }, get kamera() { return kamera; } };       // zum Prüfen
})();
