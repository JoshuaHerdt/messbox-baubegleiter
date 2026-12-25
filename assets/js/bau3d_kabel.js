/* 3D-Szenen für die Kabelkarten l8–l13, Druckteile putzen (d1) und Luftweg (m7), 22.12.2026, Kabel und Druckteile neu am 24.12.2026.
   Einheit mm, y oben, z zum Betrachter. Pin 1 liegt immer hinten (vom Betrachter weg). Kabel sind im Bild kürzer, die echte Länge steht dran. */
window.B3SZENEN = H => {
  'use strict';
  const { V, r, lin, klar, stoff, quader, neu, matte, marke, mass, TISCH, schnitt, werkzeug, kreis, platte, lage, modell, F } = H;
  const ROT = 0xb3100f, SCHWARZ = 0x141414, GELB = 0xe6b800, GRUEN = 0x0c7a2b, BLAU = 0x1244ad, BRAUN = 0x4a240a, WEISS = 0xf4f4f4, ORANGE = 0xe25a00, GRAU = 0x8d949e, ZINN = 0xd9dee4, CREME = 0xf0ead8, STAHL = { metalness: .6, roughness: .35 };
  const N = (s, p, t, von, bis) => marke(s, p, t, 'name', von, bis), PF = (s, p, t, von, bis) => marke(s, p, t, '', von, bis);

  // ------------------------------------------------------------ Bausteine
  function zyl(p, q, d, f, o, d2) { const m = new THREE.Mesh(new THREE.CylinderGeometry((d2 ?? d) / 2, d / 2, p.distanceTo(q), 24), stoff(f, o)); m.position.copy(p).add(q).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); m.castShadow = m.receiveShadow = true; return m; }
  const kugel = (p, d, f, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(d / 2, 20, 14), stoff(f, o)); m.position.copy(p); m.castShadow = true; return m; };
  const box = (x0, y0, z0, x1, y1, z1, f, o) => { const m = quader(x1 - x0, y1 - y0, z1 - z0, f, o); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return m; };
  const kurve = P => new THREE.CatmullRomCurve3(P, false, 'centripetal');
  /** Ader oder Schlauch durch die Punkte P. a, b: wächst in dieser Zeit von P[0] an */
  function rohr(g, P, d, f, o = {}, a, b, s) {
    const seg = Math.max(12, P.length * 12), m = new THREE.Mesh(new THREE.TubeGeometry(kurve(P), seg, d / 2, 10), stoff(f, o)); m.castShadow = !o.transparent; m.receiveShadow = true; g.add(m); if (o.opacity) m.userData.o = o.opacity;
    if (s) { const n = m.geometry.index.count, je = n / seg; s.u.push(t => { const w = r(t, a, b); m.visible = w > .001; m.geometry.setDrawRange(0, Math.ceil(w * seg) * je); }); } return m;
  }
  /** Ader, deren Verlauf sich mit der Zeit ändert */
  function lebend(s, fn, d, f) { const m = new THREE.Mesh(new THREE.BufferGeometry(), stoff(f)); m.castShadow = true; s.g.add(m); let alt = ''; s.u.push(t => { const P = fn(t), k = P.map(p => p.toArray().map(x => x.toFixed(2)).join()).join(';'); if (k === alt) return; alt = k; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(kurve(P), P.length * 12, d / 2, 10); }); return m; }
  /** Teil gleitet von seinem Versatz in die Endlage */
  function gleit(s, o, v, a, b, ein = true) { const p = o.position.clone(); s.g.add(o); s.u.push(t => { o.position.copy(p).addScaledVector(v, 1 - r(t, a, b)); if (ein) klar(o, r(t, a - .3, a)); }); return o; }
  const da = (s, o, a, b = 1e9) => { s.g.add(o); s.u.push(t => klar(o, r(t, a, a + .35) * (1 - r(t, b, b + .35)))); return o; };
  const grp = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };

  /** Lötkolben fährt die Punkte [P, Zeit] ab, dort bleibt eine Lötstelle */
  function loeten(s, L, d = 2, neig = V(.5, 1, -.4), gr = .62) {
    const g = new THREE.Group(), i = new THREE.Group(); i.add(zyl(V(0, 0, 0), V(0, 9, 0), .5, 0xc77a3a, STAHL, 3), zyl(V(0, 9, 0), V(0, 30, 0), 4, 0xaeb5bd, STAHL), zyl(V(0, 30, 0), V(0, 34, 0), 9, 0x33373d), zyl(V(0, 34, 0), V(0, 78, 0), 8, 0x2f6fc4)); i.quaternion.setFromUnitVectors(V(0, 1, 0), neig.clone().normalize()); i.scale.setScalar(gr); g.add(i); s.g.add(g);
    for (const [p, a] of L) { const k = kugel(p, d, ZINN, { metalness: .8, roughness: .25 }); s.g.add(k); s.u.push(t => { const w = r(t, a + .3, a + .65); k.visible = w > .02; k.scale.set(1.25 * w + .001, w + .001, w + .001); }); }
    s.u.push(t => { const n = L.length, A = L[0][1], E = L[n - 1][1]; g.visible = t > A - .5 && t < E + 1.2; let p = L[0][0].clone(), h = 0; for (let k = 0; k < n; k++) { const [q, a] = L[k]; if (t >= a - .35) p = k ? L[k - 1][0].clone().lerp(q, r(t, a - .35, a)) : q.clone(); if (k && t > a - .35 && t < a) h = Math.sin(Math.PI * lin(t, a - .35, a)) * 5; } h += 26 * (1 - r(t, A - .5, A)) + 30 * r(t, E + .75, E + 1.15); g.position.copy(p).add(V(0, h + .6, 0)); });
  }
  /** Schrumpfschlauch: rutscht von „weg" auf die Lötstelle und schrumpft */
  function schrumpf(s, p, q, weg, a, d = 2, f = 0x15171b) { const m = zyl(p, q, d, f); const x = m.position.clone(); s.g.add(m); s.u.push(t => { const w = r(t, a, a + .6), k = 1.7 - .7 * r(t, a + .7, a + 1.1); m.position.copy(x).addScaledVector(weg, 1 - w); m.scale.set(k, 1, k); klar(m, r(t, a - .6, a - .3)); }); return m; }
  /** Seitenschneider von oben, schneidet um a */
  function zange(s, p, a, breit = 1) { const g = new THREE.Group(), A = [-1, 1].map(i => { const h = new THREE.Group(), b = quader(3, 13 * breit, 3, 0x9aa3ad, STAHL), c = quader(4, 46, 6, F.rot); b.position.set(0, -6.5 * breit, i * 1.6); c.position.set(0, 24, -i * 6); c.rotation.x = -i * .16; h.add(b, c); g.add(h); return [h, i]; }); const z = zyl(V(-3, 0, 0), V(3, 0, 0), 6, 0x7d8791, STAHL); g.add(z); s.g.add(g);
    s.u.push(t => { const w = .42 * (1 - r(t, a - .35, a) + r(t, a + .15, a + .45)); A.forEach(([h, i]) => { h.rotation.x = -i * w; }); g.visible = t > a - 1.3 && t < a + 1.2; g.position.copy(p).add(V(0, 12 * breit + 45 * (1 - r(t, a - 1.2, a - .5)) + 55 * r(t, a + .45, a + 1.1), 0)); }); }

  // ------------------------------------------------------------ Stecker (24.12.2026 neu)
  // Echter JST-XH-Stecker: zwei Rippen auf einer Seite. Adern zu dir, Rippen oben -> Pin 1 links (am Platinenmodell geprüft).
  // Zwei Stecker, die auseinander zeigen: Beim zweiten müssen die Rippen unten sein, sonst liegt Pin 1 auf der falschen Seite.
  const EGAL = 0xa7acb4, ROSA = 0xe08aa3, SCHL = 0x15171b, mitte = (i, n) => i - (n - 1) / 2;
  function gehaeuse(n, punkt = true) {                                             // Vorderseite bei x = 10, Pin 1 bei z klein, Rippen oben
    const g = new THREE.Group(), w = n * 2.5 + 2.4; g.add(box(0, 0, -w / 2, 10, 5.8, w / 2, CREME), box(1.5, 5.8, -w / 2 + .3, 8.5, 6.8, -w / 2 + 1.3, CREME), box(1.5, 5.8, w / 2 - 1.3, 8.5, 6.8, w / 2 - .3, CREME));
    for (let i = 0; i < n; i++) { const z = mitte(i, n) * 2.5; g.add(box(9.5, 1.7, z - .7, 10.06, 4.1, z + .7, 0x2a2d33), box(4.2, 5.7, z - .55, 7, 5.86, z + .55, 0xb9b3a2), box(-.06, 1.8, z - .8, .3, 4, z + .8, 0x6d6a60)); }
    if (punkt) { const p = box(2.6, -.06, -w / 2 - .06, 6.4, 6.86, -w / 2 + 1.9, F.rot); p.name = 'pin1'; g.add(p); } return g;
  }
  /** fertiger Stecker mit kurzen Adern. seite 1: zeigt nach rechts, Rippen oben. seite −1: zeigt nach links, umgedreht. x = blanke Enden */
  function fertig(n, seite, x, W, lang = 26, farbe = EGAL) {
    const g = new THREE.Group(), h = gehaeuse(n), hx = x + seite * lang; if (seite < 0) { h.rotation.z = Math.PI; h.position.y = 6.8; } h.position.x = hx; g.add(h); const y = seite > 0 ? 2.9 : 3.9;
    for (let i = 0; i < n; i++) { const z = mitte(i, n), e = V(x, 1.3, z * W); rohr(g, [V(hx + seite, y, z * 2.5), V(hx - seite * 3, y, z * 2.5), V(hx - seite * lang * .5, 1.9, z * (W + 2.5) / 2), V(x + seite * 5, 1.3, z * W), e], 1.6, farbe); g.add(zyl(e, V(x - seite * 5, 1.3, z * W), .8, ZINN, STAHL)); } return g;
  }
  const schild = (s, x, z, b, t, a, y = 0) => { const f = grp(box(x - 5, y - .1, z - b / 2, x + 5, y + 3.4, z + b / 2, 0xfffdf0)); if (a === undefined) s.g.add(f); else da(s, f, a); marke(s, V(x, y + 4, z), t, '', a === undefined ? 0 : a + .2); };
  const PUNKTE = (s, t) => { for (const [text, a, b, p] of t) marke(s, p, text, '', a, b); };

  /** Litzen auf Länge schneiden und an den Enden abisolieren */
  function schneiden(farben, cm, name) {
    const s = neu(6.4, { az: -90, el: 52, c: V(-8, 0, 7), r: 46, b: 100 }), n = farben.length, W = n > 6 ? 5 : 7, Z = i => mitte(i, n) * W, h = n * W / 2; matte(s, 330, 190); const rest = new THREE.Group(); s.g.add(rest);
    farben.forEach((f, i) => { const z = Z(i); s.g.add(zyl(V(-90, 1.1, z), V(63, 1.1, z), 2.2, f), zyl(V(-98, 1.1, z), V(70, 1.1, z), 1, ZINN, STAHL)); rest.add(zyl(V(70, 1.1, z), V(120, 1.1, z), 2.2, f));
      for (const [a, b, v] of [[-98, -90, -1], [63, 70, 1]]) { const m = zyl(V(a, 1.1, z), V(b, 1.1, z), 2.25, f), x = m.position.x; s.g.add(m); s.u.push(t => { const w = r(t, 4.2, 5.2); m.position.x = x + v * 14 * w; klar(m, 1 - r(t, 4.9, 5.4)); }); } });
    s.u.push(t => { rest.position.x = 18 * r(t, 2.6, 3.4); klar(rest, 1 - r(t, 2.9, 3.7)); }); zange(s, V(70, 1.5, 0), 2.2, Math.max(1, n * W / 26)); mass(s, V(-98, 1, h + 9), V(70, 1, h + 9), cm + ' cm'); N(s, V(-20, 3, -h - 9), name);
    PF(s, V(76, 3, h + 9), '5 mm blank', 4.4); N(s, V(-14, 1, h + 24), 'im Bild kürzer gezeichnet'); return s;
  }
  /** Graues Kabel auf Länge schneiden */
  function mantelSchneiden(farben, cm, name) {
    const s = neu(4.4, { az: -90, el: 48, c: V(-10, 2, 10), r: 44, b: 98 }), n = farben.length; matte(s, 330, 170); const g = new THREE.Group(); s.g.add(g, zyl(V(-100, 3, 0), V(70, 3, 0), 6, GRAU)); g.add(zyl(V(70, 3, 0), V(120, 3, 0), 6, GRAU));
    farben.forEach((f, i) => { const a = i / n * 6.283, y = 3 + 1.7 * Math.cos(a), z = 1.7 * Math.sin(a); s.g.add(zyl(V(69.6, y, z), V(70.3, y, z), 1.5, f), zyl(V(-100.3, y, z), V(-99.6, y, z), 1.5, f)); });
    s.u.push(t => { g.position.x = 20 * r(t, 2.6, 3.4); klar(g, 1 - r(t, 2.9, 3.7)); }); zange(s, V(70, 3, 0), 2.2, 1.2); mass(s, V(-100, 1, 20), V(70, 1, 20), cm + ' cm'); N(s, V(-30, 8, -16), name); N(s, V(-14, 1, 38), 'im Bild kürzer gezeichnet'); return s;
  }
  /** Mantel abziehen. o.kurz: Nummern der Adern, die auf o.kx gekürzt werden */
  function mantelAb(farben, o) {
    const n = farben.length, L = o.l, s = neu(7.6, { az: -90, el: 54, c: V(L / 2 - 38, 0, 0), r: n * Math.min(9, 60 / n) / 2 + 20, b: L / 2 + 28 }); matte(s, 320, 190); s.g.add(zyl(V(-120, 2.8, 0), V(-30, 2.8, 0), 5.6, GRAU)); const m = zyl(V(-30, 2.8, 0), V(L - 30, 2.8, 0), 5.7, GRAU); s.g.add(m); const x = m.position.x;
    s.u.push(t => { m.position.x = x + 60 * r(t, 2, 3.2); klar(m, 1 - r(t, 2.7, 3.4)); }); s.u.push(schnitt(s.g, kreis(0, 0, 6, 24).map(([a, b]) => V(-30, 2.8 + a, b)), true, .4, 1.8));
    const W = Math.min(9, 60 / n), kx = o.kx ?? 6;
    farben.forEach((f, i) => { const z = mitte(i, n) * W, a = i / n * 6.283, y0 = 2.8 + 1.5 * Math.cos(a), z0 = 1.5 * Math.sin(a), kz = (o.kurz || []).includes(i), e = kz ? kx : L - 30;
      const weg = t => r(t, 3.1, 4.2), P = (u, w) => V(u, y0 + (1.2 - y0) * w, z0 + (z - z0) * w); lebend(s, t => { const w = weg(t); return kz && kx < 0 ? [P(-32, 0), P(-27, w * .3), P(kx, w * .55)] : [P(-32, 0), P(-22, w * .3), P(-4, w * .92), P(4, w), P(e, w)]; }, 1.8, f);
      if (kz) { const q = kx < 0 ? .55 : 1, re = rohr(s.g, kx < 0 ? [P(kx, q), P(-4, .92), P(4, 1), P(L - 30, 1)] : [P(kx, 1), P((kx + L - 30) / 2, 1), P(L - 30, 1)], 1.8, f); s.u.push(t => klar(re, r(t, 4.1, 4.2) * (1 - r(t, 5.8, 6.5)))); } else { const b = zyl(P(L - 30, 1), P(L - 25, 1), .9, ZINN, STAHL); s.g.add(b); s.u.push(t => klar(b, r(t, 6, 6.5))); } });
    if (o.kurz) { const zz = o.kurz.reduce((q, i) => q + mitte(i, n) * W, 0) / o.kurz.length; zange(s, V(kx, 1.5, zz * (kx < 0 ? .5 : 1)), 5.6, 1.1); }
    const zv = n * W / 2 + 8; mass(s, V(-30, 1, -zv), V(L - 30, 1, -zv), o.text); if (o.ktext) marke(s, V(kx + 4, 2, zv + 5), o.ktext, '', 5.2); farben.forEach((f, i) => N(s, V(((o.kurz || []).includes(i) && kx > 0 ? kx - 14 : L - 44) - (n > 4 && i % 2 ? 40 : 0), 3, mitte(i, n) * W), o.namen[i], 4.3, (o.kurz || []).includes(i) && kx < 0 ? 6 : 1e9)); N(s, V(-52, 7, -9), 'grauer Mantel', 0, 4); return s;
  }
  /** Pin 1 finden: links der lose Stecker, rechts die Gegenprobe auf der Platine */
  function pinEins(n, j, schrift) {
    const s = neu(8.5, { az: -90, el: 47, c: V(schrift ? 7 : 0, 5, 10), r: 32, b: schrift ? 47 : 28 }); matte(s, 200, 150); const w = n * 2.5 + 2.4, X = schrift ? -18 : 0;
    const stk = (ziel, aufrecht) => { const h = gehaeuse(n), p = h.getObjectByName('pin1'); h.children.forEach(m => { m.castShadow = true; }); const g = grp(h); for (let i = 0; i < n; i++) { const z = mitte(i, n); rohr(g, aufrecht ? [V(1, 2.9, z * 2.5), V(-6, 2.9, z * 2.5), V(-13, -1, z * 3.4), V(-17, -9, z * 4.6), V(-16, -20, z * 5)] : [V(1, 2.9, z * 2.5), V(-6, 2.9, z * 2.5), V(-20, 1.4, z * 4.4), V(-46, 1.2, z * 5)], 1.6, EGAL); } ziel.add(g); return [g, p]; };
    const [a, pa] = stk(s.g, false); a.rotation.y = Math.PI / 2; a.position.set(X, 0, -4); s.u.push(t => { pa.visible = t > 2.2; }); const st = werkzeug('stift', V(-.5, 1, .1)); s.g.add(st); s.u.push(t => { st.visible = t > .9 && t < 2.8; st.position.set(X - w / 2 + .6, 6 + 26 * (1 - r(t, .9, 1.7)) + 26 * r(t, 2.3, 2.8), -8.4); });
    N(s, V(X - 4, 1, 36), 'Adern zeigen zu dir'); N(s, V(X, 14, -15), 'zwei Rippen oben'); PF(s, V(X - w / 2 - 9, 7, -9), 'Pin 1', 2.4);
    if (!schrift) return s; const B = V(33, 0, -6); s.g.add(box(B.x - w / 2 - 6, 0, B.z - 13, B.x + w / 2 + 6, 1.6, B.z + 11, 0x17543a)); const wand = (x0, z0, x1, z1, h0 = 1.6, h1 = 8.6) => s.g.add(box(B.x + x0, h0, B.z + z0, B.x + x1, h1, B.z + z1, 0xe4ddc6));
    wand(-w / 2, 2.6, w / 2, 3.4); wand(-w / 2, -3.4, -w / 2 + .7, 3.4); wand(w / 2 - .7, -3.4, w / 2, 3.4); wand(-w / 2 + 3, -3.4, w / 2 - 3, -2.7); wand(-w / 2, -3.4, w / 2, 3.4, 1.6, 2.6); for (let i = 0; i < n; i++) s.g.add(box(B.x + mitte(i, n) * 2.5 - .32, 2, B.z - .32, B.x + mitte(i, n) * 2.5 + .32, 7, B.z + .32, 0xd9b04a, STAHL));
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.font = '700 74px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(schrift, 256, 66); const tx = new THREE.CanvasTexture(cv), pl = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); pl.rotation.x = -Math.PI / 2; pl.position.set(B.x, 1.66, B.z - 8.4); s.g.add(pl);
    const o = new THREE.Group(); s.g.add(o); const [b] = stk(o, true); lage(b, V(0, -1, 0), V(0, 0, -1), V(1, 0, 0), V(0, 0, 2.9)); s.u.push(t => { o.position.set(B.x, 12.8 + 24 * (1 - r(t, 4.3, 5.8)), B.z); klar(o, r(t, 4, 4.3)); });
    PF(s, V(B.x, 1, 24), 'Gegenprobe an ' + j, 4.3); PF(s, V(B.x - w / 2 - 11, 9, B.z), 'Pin 1 links', 6); return s;
  }
  /** Eine Ader groß: Schlauch, löten, Schlauch darüber, warm machen */
  function eineAder(f) {
    const s = neu(9.4, { az: -90, el: 42, c: V(0, 4, 6), r: 22, b: 36 }); matte(s, 170, 110); s.g.add(zyl(V(-90, 2, 0), V(-4, 2, 0), 3, f), zyl(V(4, 2, 0), V(90, 2, 0), 3, EGAL), zyl(V(-4.2, 2, -.55), V(4, 2, -.55), 1.1, 0xc98a55, STAHL), zyl(V(-4, 2, .55), V(4.2, 2, .55), 1.1, 0xc98a55, STAHL));
    const l = zyl(V(-3.4, 2, 0), V(3.4, 2, 0), 2.7, ZINN, STAHL); s.g.add(l); s.u.push(t => klar(l, r(t, 3.6, 4.4))); const m = zyl(V(-9, 2, 0), V(9, 2, 0), 1, SCHL); s.g.add(m); s.u.push(t => { const d = 5 - 1.5 * r(t, 7.6, 8.6); m.position.x = -70 + 44 * r(t, .3, 1.6) + 26 * r(t, 5.2, 6.3); m.scale.set(d, 1, d); });
    const k = grp(zyl(V(0, 0, 0), V(0, 9, 0), .5, 0xc77a3a, STAHL, 3), zyl(V(0, 9, 0), V(0, 26, 0), 4, 0xaeb5bd, STAHL), zyl(V(0, 26, 0), V(0, 60, 0), 8, 0x2f6fc4)); k.quaternion.setFromUnitVectors(V(0, 1, 0), V(.55, 1, -.5).normalize()); s.g.add(k); s.u.push(t => { k.visible = t > 2.4 && t < 5; k.position.set(-2.6 + 5.2 * r(t, 3.3, 4.4), 3.2 + 24 * (1 - r(t, 2.4, 3.2)) + 24 * r(t, 4.5, 5), 0); });
    const h = grp(zyl(V(0, 12, 0), V(0, 34, 0), 9, 0x33373d, {}, 12), zyl(V(0, 2, 0), V(0, 12, 0), 9, 0xf28c28, { transparent: true, opacity: .4 }, 5)); h.children[1].userData.o = .4; h.children[1].castShadow = false; h.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 1, -.8).normalize()); s.g.add(h); s.u.push(t => { h.visible = t > 6.6 && t < 9; h.position.set(-6 + 12 * r(t, 7.4, 8.6), 2 + 26 * (1 - r(t, 6.6, 7.2)), 0); });
    N(s, V(-24, 3, 13), 'deine Litze'); N(s, V(24, 3, 13), 'Ader vom fertigen Stecker'); const q = V(0, 2, 25); PUNKTE(s, [['1. Schrumpfschlauch aufschieben', .2, 2.4, q], ['2. Blanke Enden zusammenlöten', 2.42, 5.1, q], ['3. Schlauch über die Lötstelle', 5.12, 6.6, q], ['4. Warm machen, bis er eng sitzt', 6.62, 1e9, q]]); return s;
  }
  /** Alle Adern an einen fertigen Stecker. adern: [Farbe, Name, wofür, Pin]; seite −1: Stecker links, Rippen unten */
  function stecker(adern, n, name, ziel, seite = 1) {
    const W = 8, k = adern.length, je = Math.min(1.1, 5.4 / k), S = seite, T = .5 + je * k, s = neu(T + 3, { az: -90, el: 54, c: V((name ? -12 : -7) * S, 0, 2), r: Math.max(25, n * W * .5 + 11), b: name ? 58 : 50 }); matte(s, 260, 170);
    s.g.add(fertig(n, S, 4 * S, W, n > 4 ? 30 : 26)); const zP = p => mitte(p - 1, n) * W, zA = i => mitte(i, k) * Math.max(W, 8 * n / k);
    adern.forEach(([f, b, was, p], i) => { const d = adern.filter(q => q[3] === p), z = zP(p) + (d.length > 1 ? (adern[i] === d[0] ? -1 : 1) : 0), a = .4 + je * i, g = new THREE.Group(); rohr(g, [V(-110 * S, 1.3, zA(i)), V(-60 * S, 1.3, zA(i)), V(-34 * S, 1.3, zA(i)), V(-20 * S, 1.3, z), V(-1 * S, 1.3, z)], 1.7, f); g.add(zyl(V(-1 * S, 1.3, z), V(4 * S, 1.3, z), .8, ZINN, STAHL)); gleit(s, g, V(-26 * S, 0, 0), a, a + je * .9);
      if (adern[i] === d[d.length - 1]) schrumpf(s, V(-7 * S, 1.3, zP(p)), V(8 * S, 1.3, zP(p)), V(-16 * S, 0, 0), a + je * .95, d.length > 1 ? 4.6 : 2.8); if (adern[i] === d[0]) marke(s, V(-41 * S, 3, d.length > 1 ? (zA(i) + zA(i + 1)) / 2 : zA(i)), `Pin ${p}: ${d.length > 1 ? 'beide ' + b.replace(/z$/, 'zen') : b}`, 'name', a); if (was) s.L[s.L.length - 1].text += was && innerWidth > 700 ? ', ' + was : ''; });
    N(s, V(34 * S, 9, -(n * 1.25 + 11)), ziel); N(s, V(32 * S, 3, n * 1.25 + 17), S > 0 ? 'Rippen oben, Pin 1 hinten' : 'Rippen unten, Pin 1 hinten'); if (name) schild(s, -64 * S, 0, zA(k - 1) * 2 + 7, name, T + 1.4); return s;
  }
  /** Adern zusammengefasst von xa nach xb; za, zb = Lage an den Enden */
  function strang(g, farben, xa, xb, za, zb, o = {}) { const n = farben.length, m = (xa + xb) / 2, E = o.eng ?? 1.9, y = 1.3, ya = o.ya ?? y, yb = o.yb ?? y; farben.forEach((f, i) => rohr(g, [V(xa, ya, za(i)), V(xa + 8, ya, za(i)), V(xa + 24, y, mitte(i, n) * E), V(m, y, mitte(i, n) * E + (o.bogen ?? 0)), V(xb - 24, y, mitte(i, n) * E), V(xb - 8, yb, zb(i)), V(xb, yb, zb(i))], o.d ?? 1.8, f)); }
  const mantelstueck = (g, x0, x1, b = 0, d = 5.4) => rohr(g, [V(x0, 2.7, 0), V(x0 + (x1 - x0) * .25, 2.7, b * .7), V((x0 + x1) / 2, 2.7, b), V(x0 + (x1 - x0) * .75, 2.7, b * .7), V(x1, 2.7, 0)], d, GRAU);
  function buehne2(b, c = V(0, 0, 0), el = 50, r_ = 36) { const s = neu(3.2, { az: -90, el, c, r: r_, b }); matte(s, 340, 220); return s; }
  const steckerRechts = (s, n, x) => { const h = gehaeuse(n); h.position.x = x; s.g.add(h); return i => mitte(i, n) * 2.5; };

  // ------------------------------------------------------------ Sensor BME280 mit Buchsenleiste
  const SP = ['VCC', 'GND', 'SCL', 'SDA', 'CSB', 'SDO'], sz = i => -6.35 + 2.54 * i, ADERN = (v, g) => [[v, 0], [g, 1], [GRUEN, 2], [GELB, 3]], S13 = ADERN(BRAUN, WEISS), S3 = ADERN(ROSA, GRAU);
  function sensorTeil() {
    const g = new THREE.Group(), u = [[-7.4, -1.6], [7.4, -1.6], [7.4, 9.4], [-7.4, 9.4]], p = platte(u, [...SP.map((_, i) => kreis(sz(i), 0, 1, 14)), kreis(-5.1, 7, 2.6, 24), kreis(5.1, 7, 2.6, 24)], [[1.1, 0x6b3fa0]]);
    lage(p, V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0), V(1.1, 0, 0)); g.add(p); g.add(box(-.95, 5, -1.3, 0, 7.5, 1.2, 0xc9ced4, STAHL)); SP.forEach((_, i) => { g.add(box(-9, -.32, sz(i) - .32, 2.6, .32, sz(i) + .32, 0xd9b04a, STAHL)); }); g.add(box(-2.6, -1.25, -7.62, -.1, 1.25, 7.62, 0x202226)); return g;
  }
  function buchse() { const g = new THREE.Group(); g.add(box(0, -1.25, -7.62, 8.5, 1.25, 7.62, 0x202226)); SP.forEach((_, i) => { g.add(box(-3.4, -.3, sz(i) - .3, 0, .3, sz(i) + .3, ZINN, STAHL), box(8.4, -.4, sz(i) - .4, 8.56, .4, sz(i) + .4, 0x6d737c)); }); return g; }
  /** Beschriftung auf der Buchsenleiste (Klebeband) */
  function band() { const cv = document.createElement('canvas'); cv.width = 660; cv.height = 300; const c = cv.getContext('2d'); c.fillStyle = '#fffdf0'; c.fillRect(0, 0, 660, 300); c.fillStyle = '#15171b'; c.font = '700 62px sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'center'; SP.forEach((n, i) => { c.save(); c.translate(660 / 15.24 * (sz(i) + 7.62), 150); c.rotate(-Math.PI / 2); c.fillText(n, 0, 4); c.restore(); }); const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(15.24, 7), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); lage(m, V(0, 0, 1), V(1, 0, 0), V(0, 1, 0), V(4.4, 1.32, 0)); return m; }
  const aderSensor = (i, k, x0) => [V(x0, 1.8, mitte(k, 4) * 1.4), V(x0 + 5, 2, mitte(k, 4) * 2.2), V(-17, 2.6, mitte(k, 4) * 6), V(-9, 3, sz(i)), V(-2.6, 3, sz(i))];
  function sensorBasis(T, mitBand = true) { const s = neu(T, { az: -90, el: 56, c: V(-7, 3, 0), r: 20, b: 32 }); matte(s, 200, 140); const b = buchse(); if (mitBand) b.add(band()); b.position.set(0, 3, 0); s.g.add(b); s.buchse = b; return s; }
  let bme = 'BME280 Nr. 1';                                                       // l13 setzt Nr. 2
  const fuer = (n, f) => () => { bme = 'BME280 Nr. ' + n; return f(); };
  function leisteBeschriften() {
    const s = sensorBasis(7.6, false); s.sicht = { ...s.sicht, c: V(9, 3, 3), r: 24, b: 30 }; const b = sensorTeil(), ba = band(); s.buchse.add(ba); s.u.push(t => klar(ba, r(t, 2.4, 2.9))); b.position.set(9.1, 3, 0); s.g.add(b); s.u.push(t => { b.position.x = 9.1 + 20 * (1 - r(t, .3, 1.4)) + 20 * r(t, 5.4, 6.8); });
    const st = werkzeug('stift', V(.15, .5, 1)); st.scale.setScalar(.32); s.g.add(st); s.u.push(t => { st.visible = t > 2.2 && t < 5.2; st.position.set(4 + Math.sin(t * 14) * 1.2, 4.6, -7 + 14 * lin(t, 2.6, 4.9)); }); N(s, V(-3, 2, 13), 'Buchsenleiste'); N(s, V(14, 14, -10), bme, 1.4, 5.4); N(s, V(33, 14, -10), bme, 6.6); PUNKTE(s, [['1. Leiste auf den BME280 stecken', .2, 2.2, V(7, 2, 21)], ['2. Namen vom BME280 abschreiben', 2.22, 5.3, V(7, 2, 21)], ['3. BME280 wieder abziehen', 5.32, 1e9, V(7, 2, 21)]]); return s;
  }
  function sensorLoeten(AD, na) {
    const s = sensorBasis(8.2); s.g.add(zyl(V(-90, 1.8, 0), V(-34, 1.8, 0), 4.6, GRAU)); AD.forEach(([f, i], k) => { rohr(s.g, aderSensor(i, k, -35), 1.3, f, {}, .3 + .15 * k, 1.3 + .15 * k, s); marke(s, V(-19, 4, mitte(k, 4) * 6.6), `${na[k]}: ${SP[i]}`, 'name', 1.2 + .15 * k); }); loeten(s, AD.map(([, i], k) => [V(-2.8, 3.2, sz(i)), 2.4 + k]), 1.5, V(.2, 1, -.8), .5); N(s, V(4, 5, 13), 'Buchsenleiste ohne BME280'); return s;
  }
  function sensorBruecken(AD) {
    const s = sensorBasis(8.4); s.g.add(zyl(V(-90, 1.8, 0), V(-34, 1.8, 0), 4.6, GRAU)); AD.forEach(([f, i], k) => { rohr(s.g, aderSensor(i, k, -35), 1.3, f); s.g.add(kugel(V(-2.8, 3.2, sz(i)), 1.5, ZINN, STAHL)); });
    const bogen = (a, b, h, x) => [V(-2.4, 3.4, sz(a)), V(x, 3 + h * .7, sz(a) - .3), V(x, 3 + h, (sz(a) + sz(b)) / 2), V(x, 3 + h * .7, sz(b) + .3), V(-2.4, 3.4, sz(b))]; rohr(s.g, bogen(4, 0, 6, -5), 1.1, ROT, {}, .5, 1.6, s); loeten(s, [[V(-2.6, 3.4, sz(4)), 2.1], [V(-2.6, 3.4, sz(0)), 3], [V(-2.6, 3.4, sz(5)), 5], [V(-2.6, 3.4, sz(1)), 5.9]], 1.7, V(.2, 1, -.8), .5); rohr(s.g, bogen(5, 1, 9.5, -10), 1.1, SCHWARZ, {}, 3.7, 4.6, s);
    const b = sensorTeil(); b.position.set(9.1, 3, 0); gleit(s, b, V(20, 0, 0), 7, 8, false); PF(s, V(-14, 4, -13), 'Brücke 1: CSB und VCC', 1.4); PF(s, V(-14, 4, 13), 'Brücke 2: SDO und GND', 4.4); N(s, V(14, 2, 15), bme + ' aufstecken', 7.4); return s;
  }

  const W2 = [[ROT, 'Rot', 'LED +', 1], [SCHWARZ, 'Schwarz', 'LED −', 2], [GELB, 'Gelb', 'Kennung', 3], [BLAU, 'Blau', 'Masse', 4]];
  const W8 = [[SCHWARZ, 'Schwarz', 'GND', 1], [ROT, 'Rot', 'VCC', 2], [GELB, 'Gelb', 'MISO', 3], [GRUEN, 'Grün', 'MOSI', 4], [BLAU, 'Blau', 'SCK', 5], [WEISS, 'Weiß', 'CS', 6]];
  const F6 = [ROSA, GRAU, GELB, GRUEN, BRAUN, WEISS], F4 = [BRAUN, WEISS, GELB, GRUEN];

  // ------------------------------------------------------------ „Das wird es": fertiges Kabel mit beiden Enden
  function ganzW2() {
    const s = buehne2(72, V(0, 0, 8)), f = W2.map(a => a[0]), z = i => mitte(i, 4) * 2.5; steckerRechts(s, 4, 56); const h = gehaeuse(4); h.rotation.z = Math.PI; h.position.set(-56, 6.8, 0); s.g.add(h); strang(s.g, f, -57, 57, z, z, { ya: 3.9, yb: 2.9, bogen: 14 });
    N(s, V(54, 8, -16), 'zur Platine, Stecker J2'); N(s, V(-54, 8, -16), 'zum LED-Modul'); mass(s, V(-66, 1, 36), V(66, 1, 36), '85 cm lang'); schild(s, 0, 14, 11, 'W2'); return s;
  }
  const tasterTeil = () => { const g = grp(zyl(V(0, 0, 0), V(2.2, 0, 0), 17.5, 0xc3c9d0, STAHL), zyl(V(2.2, 0, 0), V(4.2, 0, 0), 9.6, 0x2f6fc4), zyl(V(-14, 0, 0), V(0, 0, 0), 11.8, 0xb4bbc3, STAHL), zyl(V(-19, 0, 0), V(-14, 0, 0), 10.6, 0x202226)); for (const o of [-1, 1]) g.add(zyl(V(-20.2, o * 2.8, 0), V(-19, o * 2.8, 0), 4, 0xc9a13a, STAHL), box(-20.35, o * 2.8 - .3, -1.7, -20.15, o * 2.8 + .3, 1.7, 0x4a3a12)); return g; };
  const mutter = (d, h) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(d / 2 / .866, d / 2 / .866, h, 6), stoff(0xb9c0c8, STAHL)), g = new THREE.Group(); m.rotation.z = Math.PI / 2; m.castShadow = true; g.add(m, zyl(V(-h / 2 - .05, 0, 0), V(h / 2 + .05, 0, 0), d - 3.2, 0x30343a)); return g; };
  const GN = 0x35c46a, RT = 0xe04038;
  /** Lämpchen: Linse nach +x, Beine nach −x, langes Bein bei y+ */
  const lampe = (kf, lang = 24, kurz = 19) => grp(zyl(V(-5, 0, 0), V(1.5, 0, 0), 5, kf, { transparent: true, opacity: .85, emissive: kf, emissiveIntensity: .25 }), kugel(V(1.5, 0, 0), 5, kf, { emissive: kf, emissiveIntensity: .25 }), zyl(V(-6, 0, 0), V(-5, 0, 0), 5.8, kf), zyl(V(-lang, 0, 1.27), V(-6, 0, 1.27), .6, ZINN, STAHL), zyl(V(-kurz, 0, -1.27), V(-6, 0, -1.27), .6, ZINN, STAHL));
  function ganzW67() {
    const s = buehne2(82, V(-4, 2, 2), 52, 62); s.T = 4; const reihe = (zz, F, ende, wort, name, J) => { const h = gehaeuse(3); h.position.set(58, 0, zz); s.g.add(h); const g = new THREE.Group(); g.position.z = zz; s.g.add(g); [[-1, 0], [1, 1]].forEach(([v, k]) => { [[F[k], 1, k], [SCHWARZ, -1, 2]].forEach(([f, o, p]) => { const z0 = v * 17 + o * 1.8; rohr(g, [V(ende[2] > -22 ? -46 : o > 0 ? -49 : -54, ende[1], ende[2] > -22 ? z0 : v * 17 + o * 1.27), V(-38, ende[1] * .6 + .5, z0), V(-22, 1.3, v * 8 + o * 2), V(0, 1.3, v * 2.2 + o * 1.1), V(36, 1.3, mitte(p, 3) * 3.4 + (p === 2 ? v * .8 : 0)), V(52, 2.9, mitte(p, 3) * 2.5 + (p === 2 ? v * .5 : 0)), V(59, 2.9, mitte(p, 3) * 2.5)], 1.6, f); }); const e = ende[0](k); e.position.set(-46 + ende[2], ende[1], v * 17); s.g.add(e); e.position.z += zz; N(s, V(-66, 12, zz + v * 17), wort[k]); }); schild(s, 12, zz, 11, name); N(s, V(60, 8, zz - 14), 'Stecker ' + J); };
    reihe(-36, [GELB, ORANGE], [() => { const t = tasterTeil(); t.rotation.set(0, Math.PI, 0); const g = grp(t); t.rotation.x = Math.PI / 2; return g; }, 8.8, -20], ['WECHSEL', 'STOPP'], 'W6', 'J11'); reihe(36, [GRUEN, ROT], [k => { const l = lampe(k ? RT : GN); l.rotation.z = Math.PI; return grp(l); }, 3, -24], ['grün', 'rot'], 'W7', 'J12'); N(s, V(0, 1, 0), 'jede Litze 30 cm'); return s;
  }
  function reedFertig(g, x, z0, zieh = 1) { const c = new THREE.Group(); c.position.set(x, 3, z0); const gl = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 11.4, 8, 20), stoff(0x9fd9b4, { transparent: true, opacity: .5, roughness: .1 })); gl.userData.o = .5; gl.rotation.x = Math.PI / 2; c.add(gl, box(-.5, .02, -6, .5, .18, 1.2, 0xb9c0c8, STAHL), box(-.5, -.2, -1.2, .5, -.04, 6, 0xb9c0c8, STAHL)); for (const i of [-1, 1]) c.add(zyl(V(0, 0, i * 6.5), V(0, 0, i * 10), .6, ZINN, STAHL), zyl(V(0, 0, i * 10), V(zieh * 13, 0, i * 10), .6, ZINN, STAHL), zyl(V(zieh * 4, 0, i * 10), V(zieh * 16, 0, i * 10), 2.2, SCHL)); g.add(c); }
  function ganzW4() {
    const s = buehne2(72, V(0, 0, 6)); steckerRechts(s, 2, 56); mantelstueck(s.g, -22, 28, 12); reedFertig(s.g, -58, 0); [[BRAUN, -1], [WEISS, 1]].forEach(([f, i]) => { rohr(s.g, [V(-46, 3, i * 10), V(-38, 2.5, i * 9), V(-28, 2.4, i * 3), V(-20, 2.7, i)], 1.6, f); rohr(s.g, [V(26, 2.7, i), V(36, 2, i * 2.2), V(48, 2.9, i * 1.25), V(57, 2.9, i * 1.25)], 1.6, f); });
    N(s, V(54, 8, -14), 'zur Platine, Stecker J9'); N(s, V(-56, 8, -20), 'Reed-Kontakt Nr. 2 für den Turm'); mass(s, V(-60, 1, 34), V(66, 1, 34), '95 cm lang'); schild(s, 38, 0, 10, 'W4', undefined, 1); return s;
  }
  async function ganzW5() {
    const s = buehne2(86, V(-4, 8, 6), 46, 44); steckerRechts(s, 2, 60); const p = await teil('pumpe'); p.rotation.y = -Math.PI / 2; p.position.set(-46, 0, 0); s.g.add(p); rohr(s.g, [V(-13, 20.95, 6.5), V(-6, 20, 7), V(6, 6, 6), V(24, 1.4, -1), V(44, 1.6, -1.6), V(56, 2.9, -1.25), V(61, 2.9, -1.25)], 1.8, ROT); rohr(s.g, [V(-13, 5.95, -6.5), V(-6, 5, -5), V(6, 2, 2), V(24, 1.4, 1.4), V(44, 1.6, 1.6), V(56, 2.9, 1.25), V(61, 2.9, 1.25)], 1.8, SCHWARZ);
    const k = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), stoff(0xd9822b)); k.scale.set(.5, 1, 1); k.position.set(-8, 13.4, 0); s.g.add(k); rohr(s.g, [V(-13, 20.9, 6.5), V(-9, 19, 4.5), V(-8, 15.6, 1)], .6, ZINN, STAHL); rohr(s.g, [V(-13, 6, -6.5), V(-9, 8, -4.5), V(-8, 11, -1)], .6, ZINN, STAHL); N(s, V(58, 8, -14), 'zur Platine, Stecker J6'); N(s, V(-48, 32, 0), 'Pumpe'); N(s, V(-2, 24, -14), 'Kondensator'); mass(s, V(-8, 1, 34), V(70, 1, 34), '35 cm lang'); schild(s, 34, 0, 9, 'W5'); return s;
  }
  const buchseEinzeln = () => box(-14, -1.25, -1.2, 0, 1.25, 1.2, 0x202226);
  async function ganzW8() {
    const s = buehne2(80, V(-5, 2, 2), 52, 42); const m = await teil('microsd'); m.rotation.y = Math.PI; m.position.set(-52, 0, 0); s.g.add(m); const zm = i => 17.65 - 2.54 * i, zp = i => -mitte(i, 6) * 2.5; { const h = gehaeuse(6); h.rotation.x = Math.PI; h.position.set(58, 6.8, 0); s.g.add(h); } W8.forEach(([f], i) => { const b = grp(buchseEinzeln()); b.rotation.y = Math.PI; b.position.set(-34.4, 2.8, zm(i)); s.g.add(b); rohr(s.g, [V(-21, 2.8, zm(i)), V(-14, 2.6, zm(i)), V(6, 1.5, zm(i) * .3 + zp(i) * .5), V(14, 1.5, zp(i) * 1.1)], 1.5, f); s.g.add(zyl(V(12, 1.5, zp(i) * 1.1), V(24, 1.5, zp(i) * 1.1), 2.1, SCHL)); rohr(s.g, [V(23, 1.5, zp(i) * 1.1), V(40, 1.7, zp(i) * 1.1), V(54, 3.9, zp(i)), V(59, 3.9, zp(i))], 1.5, EGAL); });
    N(s, V(-56, 4, 24), 'Speicherkarten-Modul'); N(s, V(52, 8, -20), 'zur Platine, Stecker J10'); mass(s, V(-34, 1, 34), V(68, 1, 34), 'etwa 20 cm lang'); N(s, V(18, 4, -17), 'Lötstellen'); return s;
  }
  function sensorLinks(g, x, z, AD, kabelX) { const b = buchse(), t = sensorTeil(), G = new THREE.Group(); t.position.x = 9.1; G.add(b, t); G.rotation.y = Math.PI; G.position.set(x, 3, z); g.add(G); AD.forEach(([f, i], k) => rohr(g, [V(x + 3, 3, z - sz(i)), V(x + 8, 3, z - sz(i)), V((x + kabelX) / 2 + 2, 2.6, (z - sz(i)) * .5), V(kabelX, 2.7, mitte(k, 4) * .9)], 1.3, f)); }
  function ganzW13() { const s = buehne2(74, V(-2, 2, 8)); steckerRechts(s, 4, 56); sensorLinks(s.g, -48, 0, S13, -22); mantelstueck(s.g, -24, 28, 12); F4.forEach((f, i) => rohr(s.g, [V(26, 2.7, mitte(i, 4) * .9), V(36, 2, mitte(i, 4) * 3), V(48, 2.9, mitte(i, 4) * 2.5), V(57, 2.9, mitte(i, 4) * 2.5)], 1.6, f)); N(s, V(52, 8, -16), 'zur Platine, Stecker J5'); N(s, V(-54, 15, -13), 'BME280 Nr. 2'); mass(s, V(-60, 1, 34), V(66, 1, 34), '90 cm lang'); schild(s, 36, 0, 13, 'W13', undefined, 1); return s; }
  function ganzW3() {
    const s = buehne2(80, V(2, 2, 8), 52, 58); s.T = 3; mantelstueck(s.g, 0, 44, 6); const b = buchse(), t = sensorTeil(), G = new THREE.Group(); t.position.x = 9.1; G.add(b, t); G.rotation.y = Math.PI; G.position.set(-50, 3, -26); s.g.add(G); S3.forEach(([f, i], k) => rohr(s.g, [V(-47, 3, -26 - sz(i)), V(-40, 3, -26 - sz(i)), V(-22, 2.2, -17 + mitte(k, 4) * 1.6), V(-8, 2.4, -4 + mitte(k, 4)), V(1, 2.7, mitte(k, 4) * .8)], 1.3, f)); reedFertig(s.g, -58, 26); [[BRAUN, -1], [WEISS, 1]].forEach(([f, i]) => rohr(s.g, [V(-46, 3, 26 + i * 10), V(-36, 2.4, 25 + i * 7), V(-18, 2.2, 14 + i * 1.4), V(1, 2.7, i * .7)], 1.4, f));
    F6.forEach((f, i) => { const z = mitte(i, 6) * 4.6; rohr(s.g, [V(43, 2.7, z * .15), V(50, 1.9, z * .5), V(60, 1.2, z), V(68, 1.2, z)], 1.6, f); s.g.add(zyl(V(68, 1.2, z), V(73, 1.2, z), .8, ZINN, STAHL)); }); N(s, V(-56, 15, -39), 'BME280 Nr. 1'); N(s, V(-62, 8, 45), 'Reed-Kontakt Nr. 1'); PF(s, V(58, 4, -20), 'hier noch kein Stecker'); schild(s, 22, 5, 9, 'W3', undefined, 2); mass(s, V(-60, 1, 57), V(73, 1, 57), '65 cm lang'); return s;
  }

  // ------------------------------------------------------------ Reed-Kontakt
  function reedSzene() {
    const s = neu(9.6, { az: -90, el: 52, c: V(-17, 2, 3), r: 28, b: 38 }); matte(s, 200, 140); reedTeil(s, 1.1); mass(s, V(5, 3, 6.5), V(5, 3, 10), '3 mm', V(1, 0, 0));
    for (const i of [-1, 1]) { const zg = grp(box(-2, 1.5, i * 8.4 - 1, 2, 9, i * 8.4 + 1, 0x9aa3ad, STAHL), box(-1.6, 9, i * 8.4 - 1.6, 1.6, 34, i * 8.4 + 1.6, F.rot)); s.g.add(zg); s.u.push(t => { zg.visible = t > .3 && t < 3.6; zg.position.y = 25 * (1 - r(t, .3, .9)) + 30 * r(t, 3, 3.5); }); }
    [[BRAUN, -1, 'Braun'], [WEISS, 1, 'Weiß']].forEach(([f, i, n]) => { rohr(s.g, [V(-70, 1.2, i * 3), V(-45, 1.2, i * 4), V(-26, 2.4, i * 10), V(-11, 3, i * 10)], 1.4, f, {}, 3.4, 4.6, s); N(s, V(-38, 3, i * 12), n, 4.2); schrumpf(s, V(-16, 3, i * 10), V(-3, 3, i * 10), V(-13, 0, 0), 7.4 + .5 * (i + 1), 2.2); });
    loeten(s, [[V(-11.5, 3, -10), 5], [V(-11.5, 3, 10), 6.1]], 1.7, V(.2, 1, -.8)); PUNKTE(s, [['1. Bein festhalten und biegen', .2, 3.3, V(-14, 2, 25)], ['2. Adern anlöten', 3.32, 7, V(-14, 2, 25)], ['3. Schrumpfschlauch darüber', 7.02, 1e9, V(-14, 2, 25)]]); N(s, V(11, 5, 0), 'Glas'); return s;
  }
  function reedTeil(s, a, z0 = 0) {                                               // Glas längs z, Beine klappen nach −x
    const g = new THREE.Group(), y = 3; g.position.set(0, y, z0); const gl = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 11.4, 8, 20), stoff(0x9fd9b4, { transparent: true, opacity: .5, roughness: .1 })); gl.userData.o = .5; gl.rotation.x = Math.PI / 2; g.add(gl, box(-.5, .02, -6, .5, .18, 1.2, 0xb9c0c8, STAHL), box(-.5, -.2, -1.2, .5, -.04, 6, 0xb9c0c8, STAHL));
    for (const i of [-1, 1]) { g.add(zyl(V(0, 0, i * 6.5), V(0, 0, i * 10), .6, ZINN, STAHL)); const b = new THREE.Group(); b.position.set(0, 0, i * 10); b.add(zyl(V(0, 0, 0), V(0, 0, i * 13), .6, ZINN, STAHL)); g.add(b); const e = t => { b.rotation.y = -i * Math.PI / 2 * r(t, a + .5 * (i + 1), a + .5 * (i + 1) + .9); }; e(0); s.u.push(e); }
    s.g.add(g); return g;
  }

  // ------------------------------------------------------------ W2 prüfen
  function w2Pruefen() {
    const s = neu(5.6, { az: -90, el: 54, c: V(0, 0, 5), r: 34, b: 72 }), W = 8, z = i => mitte(i, 4) * W; matte(s, 260, 160); s.g.add(fertig(4, 1, 24, W), fertig(4, -1, -24, W));
    const D = W2.map(([f], i) => { const m = rohr(s.g, [V(-24, 1.3, z(i)), V(-8, 1.3, z(i)), V(8, 1.3, z(i)), V(24, 1.3, z(i))], 1.9, f); for (const v of [-1, 1]) s.g.add(zyl(V(v * 18, 1.3, z(i)), V(v * 30, 1.3, z(i)), 2.8, SCHL)); return m; });
    const sp = f => { const g = grp(zyl(V(0, 0, 0), V(0, 9, 0), .3, ZINN, STAHL, 1.4), zyl(V(0, 9, 0), V(0, 40, 0), 5, f)); s.g.add(g); return g; }, P = sp(ROT), Q = sp(SCHWARZ); P.rotation.z = .9; Q.rotation.z = -.9;
    s.u.push(t => { const i = Math.min(3, Math.max(0, Math.floor((t - .6) / 1.2))), an = t > .6, zz = mitte(i, 4) * 2.5; P.visible = Q.visible = an; P.position.set(-60.4, 3.9, zz); Q.position.set(60.4, 2.9, zz); D.forEach((m, j) => { m.material.emissive.setHex(j === i && an ? 0x35d06a : 0); m.material.emissiveIntensity = .8; }); });
    W2.forEach(([, b], i) => PF(s, V(0, 1, 27), `Pin ${i + 1} mit Pin ${i + 1}: piept`, .6 + 1.2 * i, i < 3 ? 1.78 + 1.2 * i : 1e9)); N(s, V(-52, 8, -18), 'Seite LED-Modul'); N(s, V(52, 8, -18), 'Seite Platine'); return s;
  }

  // ------------------------------------------------------------ Taster und Lämpchen
  function tasterSchrauben() {
    const s = neu(9.5, { az: -90, el: 46, c: V(0, 12, 16), r: 46, b: 44 }); matte(s, 220, 170); const dreher = grp(zyl(V(0, 0, 0), V(0, 26, 0), 2.4, 0xaeb5bd, STAHL), zyl(V(0, 26, 0), V(0, 56, 0), 9, F.gold)), L = []; s.g.add(dreher);
    [[-24, GELB, 'WECHSEL', 'Gelb'], [24, ORANGE, 'STOPP', 'Orange']].forEach(([x, f, name, fn], k) => { const t = tasterTeil(); t.rotation.z = -Math.PI / 2; t.position.set(x, 4.2, 0); s.g.add(t); [[-1, f, fn], [1, SCHWARZ, 'Schwarz']].forEach(([o, c, cn], j) => { const a = .5 + 2.1 * (k * 2 + j), px = x + o * 2.8; L.push([V(px, 24.6, 0), a + .8]); const g = new THREE.Group(); rohr(g, [V(px + o * .4, 23.5, 3), V(px + o * 2.4, 22, 10), V(x + o * 8, 9, 22), V(x + o * 9, 1.4, 34), V(x + o * 9, 1.4, 80)], 1.7, c); g.add(zyl(V(px, 23.4, -.6), V(px + o * .4, 23.5, 3), .9, 0xc98a55, STAHL)); gleit(s, g, V(0, 4, 26), a, a + .8); N(s, V(x + o * 9, 6, o > 0 ? 30 : 22), cn, a + .4); }); N(s, V(x, 27, -16), 'Taster ' + name); });
    s.u.push(t => { const n = L.length; let i = 0; while (i < n - 1 && t > L[i][1] + 1.2) i++; const [p, a] = L[i], an = t > a - .3 && t < a + 1.15; dreher.visible = an; dreher.position.copy(p).add(V(0, 24 * (1 - r(t, a - .3, a)) + 24 * r(t, a + .9, a + 1.15), 0)); dreher.rotation.y = -9 * r(t, a, a + .9); }); PF(s, V(0, 1, 47), 'Ader unter die Schraube, festdrehen'); return s;
  }
  /** Gehäuse P15 von hinten: offene Seite zum Betrachter (+z), Löcher rechts (x = 60) und links (x = −60) */
  async function haus(T, sicht) { const s = neu(T, sicht), h = await teil('p15_gehaeuse'); matte(s, 380, 260); h.traverse(m => { if (m.isMesh) { m.material.transparent = true; m.material.opacity = .4; m.material.depthWrite = false; m.material.color.setHex(0xcfd6de); m.userData.o = .4; m.castShadow = false; m.renderOrder = 2; } }); s.g.add(h); return s; }
  const HR = { az: -46, el: 24, c: V(38, 60, 14), r: 82 };
  async function tasterEinsetzen() {
    const s = await haus(9, HR), Z = 15.25; [[58, GELB, 'WECHSEL', .3], [76, ORANGE, 'STOPP', 3.2]].forEach(([y, f, name, a0]) => { const px = t => 60 + 62 * (1 - r(t, a0 + .4, a0 + 2)), g = tasterTeil(); g.position.set(122, y, Z); s.g.add(g); s.u.push(t => { g.position.x = px(t); klar(g, r(t, a0, a0 + .3)); });
      [[f, 1], [SCHWARZ, -1]].forEach(([c, o]) => { const m = lebend(s, t => { const x = px(t) - 20.4, P = [V(x, y + o * 2.8, Z)]; if (x > 66) P.push(V(64, y + o, Z)); if (x > 50) P.push(V(48, y + o, Z)); P.push(V(26, y - 3 + o, Z + 8), V(16, y - 12 + o * 2, Z + 34), V(10, y - 22 + o * 2, Z + 66)); return P; }, 1.7, c); s.u.push(t => klar(m, r(t, a0, a0 + .3))); });
      const mu = mutter(14, 2.5); mu.position.set(30, y, Z); s.g.add(mu); s.u.push(t => { const w = r(t, a0 + 2, a0 + 3); mu.position.x = 34 + 22 * w; mu.rotation.x = 12 * w; klar(mu, r(t, a0 + 1.7, a0 + 2)); }); N(s, V(78, y + 2, Z), name, a0 + 1); });
    PUNKTE(s, [['Litzen von außen durch das Loch', .3, 2.2, V(52, 34, 60)], ['Mutter von innen festdrehen', 2.22, 1e9, V(52, 34, 60)]]); N(s, V(-14, 100, 36), 'offene Rückseite'); return s;
  }
  function lampeLoeten() {
    const s = neu(9.6, { az: -90, el: 54, c: V(-18, 2, 0), r: 30, b: 50 }); matte(s, 210, 140); const L = [];
    [[-14, GN, GRUEN, 'Grün', 'grünes Lämpchen'], [14, RT, ROT, 'Rot', 'rotes Lämpchen']].forEach(([zz, kf, f, fn, n], k) => { const l = lampe(kf); l.position.set(18, 3, zz); s.g.add(l); [[1.27, 4, f, fn + ': langes Bein, Plus', 24], [-1.27, -4, SCHWARZ, 'Schwarz: kurzes Bein', 19]].forEach(([z, w, c, t, len], j) => { const x = 18 - len, a = .4 + .3 * (2 * k + j); rohr(s.g, [V(-80, 1.3, zz + w * 1.1), V(-34, 1.3, zz + w * 1.1), V(-20, 1.8, zz + w), V(x - 4, 3, zz + z), V(x + 3, 3, zz + z)], 1.5, c, {}, a, a + 1, s); L.push([V(x + 1.5, 3.2, zz + z), 2.4 + 1.05 * (2 * k + j)]); schrumpf(s, V(x - 3, 3, zz + z), V(x + 9, 3, zz + z), V(-13, 0, 0), 7 + .35 * (2 * k + j), 2); N(s, V(-35, 3, zz + w * 1.25), t, a + .6); }); N(s, V(20, 8, zz - 8), n); });
    loeten(s, L, 1.4, V(.2, 1, -.8), .5); return s;
  }
  async function lampeEinsetzen() {
    const s = await haus(9, { ...HR, c: V(44, 76, 4), r: 66 }), Y = 92; [[.75, GN, GRUEN, 'grün', .3], [-13.25, RT, ROT, 'rot', .8]].forEach(([Z, kf, f, name, a0]) => { const fa = grp(zyl(V(0, 0, 0), V(2.6, 0, 0), 10.5, 0xd3d8de, STAHL, 8.4), zyl(V(-9, 0, 0), V(0, 0, 0), 7.8, 0xc3c9d0, STAHL), zyl(V(2.55, 0, 0), V(2.7, 0, 0), 5.6, 0x24272c)); fa.position.set(60, Y, Z); gleit(s, fa, V(44, 0, 0), a0 + .2, a0 + 1.6);
      const mu = mutter(10, 2); mu.position.set(30, Y, Z); s.g.add(mu); s.u.push(t => { const w = r(t, a0 + 2, a0 + 3.2); mu.position.x = 34 + 22.4 * w; mu.rotation.x = 12 * w; klar(mu, r(t, a0 + 1.7, a0 + 2)); }); const l = lampe(kf, 10, 10); s.g.add(l); const lx = t => 22 + 38.6 * r(t, a0 + 4.6, a0 + 6.2); s.u.push(t => { l.position.set(lx(t), Y, Z); klar(l, r(t, a0 + 4, a0 + 4.4)); });
      [[f, 1], [SCHWARZ, -1]].forEach(([c, o]) => { const m = lebend(s, t => { const x = lx(t) - 9; return [V(x, Y, Z + o * 1.27), V(x - 8, Y, Z + o * 1.6), V(x - 20, Y - 12, Z + 20 + o), V(6, Y - 34, Z + 60 + o * 2)]; }, 1.6, c); s.u.push(t => klar(m, r(t, a0 + 4, a0 + 4.4))); }); N(s, V(72, Y + (Z > 0 ? -9 : 9), Z), name, 1.8); });
    PUNKTE(s, [['1. Fassung von außen', .2, 2.2, V(50, 52, 50)], ['2. Mutter von innen', 2.22, 4.3, V(50, 52, 50)], ['3. Lämpchen von innen eindrücken', 4.32, 1e9, V(50, 52, 50)]]); return s;
  }
  /** Kabel W4 (rechts) oder W5 (links) von außen durch das 5-mm-Loch */
  async function durchsLoch(w4) {
    const v = w4 ? 1 : -1, y = w4 ? 10 : 5, Z = w4 ? 11.75 : -26.75, s = await haus(5, { az: w4 ? -48 : -132, el: 28, c: V(v * 44, 30, 16), r: 66, b: 80 }); const m = [V(v * 150, 2.7, Z + 26), V(v * 118, 2.7, Z + 10), V(v * 84, y - 1, Z + 1), V(v * 62, y, Z), V(v * 50, y, Z), V(v * 28, 12, Z + 22), V(v * 14, 6, 60), V(v * 8, 1.6, 100)];
    if (w4) { rohr(s.g, m, 3.6, GRAU, {}, .3, 3, s); [[BRAUN, -1], [WEISS, 1]].forEach(([f, i]) => da(s, rohr(new THREE.Group(), [V(8, 1.6, 98), V(7, 1.4, 104 + i), V(5 + i * 5, 1.2, 116)], 1.5, f).parent, 3)); } else [[ROT, -1], [SCHWARZ, 1]].forEach(([f, i]) => rohr(s.g, m.map(p => p.clone().add(V(0, i * .9, i * .5))), 1.7, f, {}, .3, 3, s));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.4, .9, 12, 36), stoff(F.rot)); ring.rotation.y = Math.PI / 2; ring.position.set(v * 60.6, y, Z); s.g.add(ring); PF(s, V(v * 66, y + 13, Z), 'Loch 5 mm'); N(s, V(v * 112, 12, Z + 16), w4 ? 'außen: Reed-Kontakt Nr. 2' : 'außen: Pumpe', 1); PF(s, V(v * 10, 6, 88), 'jetzt erst den Stecker', 3.2); N(s, V(v * 4, 84, 36), 'offene Rückseite'); return s;
  }
  const W8K = W8.map(a => a[0]);
  function jumperKuerzen() {
    const s = neu(4.8, { az: -90, el: 52, c: V(8, 0, 3), r: 42, b: 96 }), W = 7; matte(s, 300, 170); const g = new THREE.Group(); s.g.add(g); W8.forEach(([f], i) => { const z = mitte(i, 6) * W; s.g.add(box(-78, 0, z - 1.25, -64, 2.5, z + 1.25, 0x202226), zyl(V(-65, 1.25, z), V(38, 1.25, z), 1.9, f), zyl(V(38, 1.25, z), V(43, 1.25, z), .9, ZINN, STAHL)); const e = zyl(V(38, 1.25, z), V(43, 1.25, z), 1.95, f); s.g.add(e); s.u.push(t => klar(e, 1 - r(t, 3.9, 4.4))); g.add(zyl(V(43, 1.25, z), V(82, 1.25, z), 1.9, f), box(82, 0, z - 1.25, 96, 2.5, z + 1.25, 0x202226), box(96, .95, z - .32, 102, 1.6, z + .32, 0xd9b04a, STAHL)); });
    s.u.push(t => { g.position.x = 14 * r(t, 2.6, 3.4); klar(g, 1 - .8 * r(t, 2.9, 3.7)); }); zange(s, V(43, 1.5, 0), 2.3, 1.7); mass(s, V(-78, 1, 31), V(43, 1, 31), '12 cm'); N(s, V(-70, 4, -29), 'Buchse behalten'); N(s, V(94, 4, -29), 'Stift weg'); return s;
  }
  function kontaktRaus() {
    const s = neu(6.8, { az: -90, el: 46, c: V(-10, 5, 2), r: 24, b: 34 }); matte(s, 170, 120); const h = gehaeuse(4, false); s.g.add(h); const zz = [0, 1, 2, 3].map(i => mitte(i, 4) * 2.5); [0, 1, 2, 3].forEach(i => { const g = new THREE.Group(), z = zz[i]; rohr(g, i === 1 ? [V(1, 2.9, z), V(-8, 2.9, z), V(-26, 2, z), V(-60, 1.4, z)] : [V(1, 2.9, z), V(-4, 2.9, z), V(-20, 1.4, z * 2.6), V(-60, 1.3, z * 3)], 1.6, EGAL); g.add(box(0, 2.1, z - .8, 7, 3.7, z + .8, 0xc9a13a, STAHL), box(4, 3.7, z - .3, 5.6, 4.5, z + .3, 0xc9a13a, STAHL)); s.g.add(g); if (i === 1) s.u.push(t => { g.position.x = -19 * r(t, 3, 4.8); }); });
    const n = grp(zyl(V(0, 0, 0), V(0, 20, 0), .3, ZINN, STAHL, 1.1), zyl(V(0, 20, 0), V(0, 38, 0), 5, 0x2f6fc4)); n.quaternion.setFromUnitVectors(V(0, 1, 0), V(.5, 1, 0).normalize()); s.g.add(n); s.u.push(t => { n.visible = t < 5.2; n.position.set(5.4, 5 + 20 * (1 - r(t, .5, 1.7)) + 20 * r(t, 4.4, 5.1), zz[1]); }); PUNKTE(s, [['1. Zunge im Fenster herunterdrücken', .2, 2.9, V(-6, 2, 20)], ['2. Ader nach hinten herausziehen', 2.92, 1e9, V(-6, 2, 20)]]); N(s, V(-15, 5, -9), 'Metallkontakt', 4.6); N(s, V(14, 9, -8), 'Stecker aus dem JST-Set'); return s;
  }
  function sdStecker() {
    const s = neu(8.4, { az: -90, el: 54, c: V(-10, 2, 3), r: 29, b: 42 }); matte(s, 220, 150); const j = gehaeuse(6); j.position.set(12, 0, 0); s.g.add(j);
    W8.forEach((_, i) => { const z = mitte(i, 6) * 2.5, z1 = mitte(i, 6) * 6.4, a = .5 + 1.1 * i, w = t => r(t, a, a + .9), p = t => V(-14 + 28 * w(t), 1.4 + 1.5 * w(t), z1 + (z - z1) * r(t, a, a + .5)); lebend(s, t => { const e = p(t); return [V(-90, 1.4, z1), V(-45, 1.4, z1), V(-30 + 14 * w(t), 1.4, z1 + (e.z - z1) * .5), V(e.x - 5, e.y, e.z), e]; }, 1.6, EGAL); const k = grp(box(-.5, -.8, -.8, 6, .8, .8, 0xc9a13a, STAHL), box(3, .8, -.3, 4.6, 1.5, .3, 0xc9a13a, STAHL)); s.g.add(k); s.u.push(t => k.position.copy(p(t))); });
    N(s, V(18, 9, -13), 'leeres 6-poliges Gehäuse'); PF(s, V(-8, 2, 26), 'einschieben, bis es klickt'); return s;
  }
  async function sdModul() {
    const s = neu(8, { az: -90, el: 56, c: V(-24, 2, 3), r: 36, b: 54 }); matte(s, 220, 150); const m = await teil('microsd'); s.g.add(m); W8.forEach(([f, b, n], i) => { const z = -17.65 + 2.54 * i, zl = -11.3 + mitte(i, 6) * 9, a = .5 + 1.1 * i, g = grp(box(-14, -1.25, -1.2, 0, 1.25, 1.2, 0x202226)); rohr(g, [V(-13, 0, 0), V(-19, 0, 0), V(-30, -.6, (zl - z) * .8), V(-40, -1.4, zl - z), V(-100, -1.4, zl - z)], 1.6, f); g.position.set(-17.6, 2.8, z); gleit(s, g, V(-22, 0, 0), a, a + .9); N(s, V(-62, 4, zl), `${n}: ${b}`, a); });
    N(s, V(12, 5, -29), 'Speicherkarten-Modul'); PF(s, V(-24, 2, 31), 'nach dem Aufdruck gehen'); return s;
  }
  async function pumpeLoeten() {
    const s = neu(9.6, { az: -118, el: 34, c: V(-36, 13, 2), r: 34, b: 46 }); matte(s, 260, 160); const p = await teil('pumpe'); p.rotation.y = Math.PI / 2; s.g.add(p); const A = V(-33, 20.95, -6.5), B = V(-33, 5.95, 6.5); s.g.add(kugel(V(-31.4, 23, -8), 2.6, ROT));
    const k = grp(), sch = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), stoff(0xd9822b)); sch.scale.set(.5, 1, 1); k.add(sch); k.position.set(-39, 13.4, 0); rohr(k, [V(0, 1.5, -1), V(1, 5, -4), V(5, 7.5, -6.5)], .6, ZINN, STAHL); rohr(k, [V(0, -1.5, 1), V(1, -5, 4), V(5, -7.5, 6.5)], .6, ZINN, STAHL); gleit(s, k, V(-22, 14, 0), .4, 1.6);
    rohr(s.g, [V(-110, 1.5, -10), V(-76, 3, -11), V(-52, 17, -9), V(-34, 20.95, -6.5)].reverse(), 1.9, ROT, {}, 2.4, 3.6, s); rohr(s.g, [V(-110, 1.5, 12), V(-74, 2, 13), V(-50, 5, 10), V(-34, 5.95, 6.5)].reverse(), 1.9, SCHWARZ, {}, 2.8, 4, s);
    loeten(s, [[A.clone().add(V(-1, 0, 0)), 4.6], [B.clone().add(V(-1, 0, 0)), 6]], 3, V(-.5, 1, -.6)); N(s, V(-30, 30, -8), 'rote Markierung = Plus'); N(s, V(-52, 18, -9), 'Rot', 3.4); N(s, V(-52, 5, 11), 'Schwarz', 3.8); PF(s, V(-38, 1, 27), 'Kondensator 100 nF', 1.4); N(s, V(-4, 30, 0), 'Pumpe'); return s;
  }
  async function teil(n) { const g = (await modell('heute/' + n + '.glb')).clone(true), a = new THREE.Group(); g.scale.setScalar(1000); g.traverse(m => { if (m.isMesh) { m.geometry = m.geometry.clone(); m.material = m.material.clone(); m.castShadow = m.receiveShadow = true; m.userData.o = m.material.opacity; } }); a.add(g); return a; }

  // ------------------------------------------------------------ Druckteile sauber machen
  async function putzen(n) {
    if (n === 1) { const s = neu(4.2, { az: -84, el: 46, c: V(0, 4, 0), r: 116 }); matte(s, 340, 220); for (const [k, x, a, t] of [['p9_kopfflansch', -92, .2, 'Kopfflansch P9'], ['p25_wechselklappe', 0, 1, 'Klappe P25'], ['p8b_fussplatte', 86, 1.8, 'Fußplatte P8b']]) { const p = await teil(k); p.position.set(x, 0, 0); gleit(s, p, V(0, 40, 0), a, a + 1); N(s, V(x, 4, k[1] === '2' ? 78 : k[1] === '9' ? 54 : 44), t, a + .6); } return s; }
    if (n === 2) { const s = neu(6, { az: -72, el: 32, c: V(0, 12, 6), r: 66 }); matte(s, 300, 200); const b = await teil('p9_kopfflansch'); b.position.set(0, 26, 0); s.g.add(b); const St = []; for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { const m = zyl(V(-30 + i * 15, 0, -30 + k * 20), V(-30 + i * 15, 26, -30 + k * 20), 2, 0xf0b429, {}, 1); s.g.add(m); St.push(m); } St.forEach((m, i) => { const p = m.position.clone(), a = .8 + i * .16; s.u.push(t => { const w = r(t, a, a + 1); m.position.set(p.x + 20 * w, p.y - 6 * w, p.z + 66 * w); m.rotation.z = -1.4 * w; klar(m, 1 - r(t, a + .8, a + 1.3)); }); }); s.u.push(t => { b.position.y = 26 - 26 * r(t, 4.6, 5.6); });
      N(s, V(0, 46, -14), 'P9 als Beispiel'); PF(s, V(0, 10, 46), 'Stützen abbrechen', .3); return s; }
    if (n === 3) { const s = neu(7.5, { az: -72, el: 44, c: V(0, 6, 0), r: 60 }); matte(s, 260, 200); const b = await teil('p9_kopfflansch'); s.g.add(b); const e = [[-36, -40], [38, -40], [38, 32], [-38, 32], [-38, -38]].map(([x, z]) => V(x, 13.3, z)); s.u.push(schnitt(s.g, e, false, .5, 7, 'messer', F.gold, 1.1)); PF(s, V(0, 2, 60), 'Immer vom Finger weg schneiden'); return s; }
    if (n === 4) { const s = neu(8.6, { az: -90, el: 70, c: V(26, 2, 4), r: 98 }); matte(s, 320, 220); const k = await teil('p25_wechselklappe'), f = await teil('p8b_fussplatte'); k.rotation.x = Math.PI; k.position.set(-14, 8, 0); f.rotation.x = Math.PI; f.position.set(78, 4, 0); s.g.add(k, f);
      const mag = (x, z, y0, d, h, a, c) => { const g = grp(zyl(V(0, 0, 0), V(0, h, 0), d, c, { metalness: .85, roughness: .2 })); g.position.set(x, y0, z); s.g.add(g); s.u.push(t => { g.position.y = y0 + 45 * (1 - lin(t, a, a + .7) ** 2); klar(g, r(t, a - .3, a)); }); };
      [[-20, -61.3], [20, -61.3], [37, -44.3], [37, 33.3], [-37, 33.3], [-37, -44.3]].forEach(([x, y], i) => mag(-14 + x, y, 1.02, 6, 2, .8 + .9 * i, 0xd3d8de)); mag(78 + 20, 24, .95, 5, 3, 6.8, 0xe0b53c); N(s, V(-14, 10, 78), 'Klappe P25'); N(s, V(78, 8, 44), 'Fußplatte P8b'); PF(s, V(-14, 12, 0), '6 Magnete 6 × 2', .8); PF(s, V(80, 12, -42), '1 Magnet 5 × 3', 6.8); return s; }
    const s = neu(5.5, { az: -62, el: 32, c: V(12, 8, 24), r: 70 }); matte(s, 300, 220); const b = await teil('p9_kopfflansch'); b.position.set(12, 0, 0); s.g.add(b); const g = grp(zyl(V(0, 0, 0), V(0, 14, 0), 15, 0x33373d), zyl(V(0, 14, 0), V(0, 50, 0), 10, 0x33373d)); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 0, 1)); g.position.set(15.5, 9.8, 58); s.g.add(g);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1, 20), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: .8 })); st.userData.pq = [V(15.5, 9.8, 58), V(15.5, 9.8, -2)]; s.g.add(st); s.u.push(t => H.strecke(st, r(t, .8, 2.4))); N(s, V(12, 22, -24), 'Kopfflansch P9'); N(s, V(24, 22, 80), 'Taschenlampe'); PF(s, V(12, 18, 6), 'hier kommt Licht an', 2.4); N(s, V(-14, 6, 48), 'Röhrchen für den Schlauch'); return s;
  }

  // ------------------------------------------------------------ Luftweg auf dem Tisch
  async function luft(n) {
    const S = neu([5, 4.5, 6, 5, 5, 7, 5, 9, 6][n - 1], [null, { az: -90, el: 46, c: V(-114, 8, 10), r: 62 }, { az: -90, el: 48, c: V(-100, 8, 0), r: 72 }, { az: -90, el: 50, c: V(-84, 8, -22), r: 86 }, { az: -90, el: 50, c: V(-66, 8, -20), r: 116 }, { az: -90, el: 50, c: V(-48, 8, -16), r: 138 }][n] || { az: -84, el: 40, c: V(n > 7 ? 0 : 12, 30, 20), r: n > 7 ? 224 : 206 }), y = 13.45, KL = { transparent: true, opacity: .55, roughness: .15 }, SL = 0x9fd0ea; matte(S, 430, 290);
    const alt = m => n > m, T = (m, o, v = V(0, 34, 0), a = .4) => { if (n < m) return o; if (alt(m)) S.g.add(o); else gleit(S, o, v, a, a + 1.2); return o; }, hose = (m, P, a = 1.8) => { if (n < m) return; if (alt(m)) rohr(S.g, P, 6, SL, KL); else rohr(S.g, P, 6, SL, KL, a, a + 1.2, S); }, name = (m, p, t, a = 1) => { if (n >= m && (n < 7 || t !== 'Watte-Filter')) { N(S, p, t, alt(m) ? 0 : a); S.L[S.L.length - 1].weit = alt(m) && n >= 5 && !(n > 6 && m > 6); } };
    const p = await teil('pumpe'); p.rotation.y = Math.PI / 2; p.position.set(-130, 0, 0); T(1, p); name(1, V(-134, 32, 0), 'Pumpe'); const ein = V(-103.4, 6, 8); T(1, zyl(V(-104.6, 6, 8), V(-103.2, 6, 8), 3, 0x15171b)); const w = grp(); for (let i = 0; i < 14; i++) w.add(kugel(V(Math.sin(i * 2.4) * 4.5, Math.cos(i * 1.7) * 3.6, Math.sin(i * 1.1) * 4.5), 7, 0xffffff, { roughness: 1 })); w.position.set(-80, 7, 44); T(1, w, V(0, 30, 0), 2.6); hose(1, [ein, V(-94, 6, 10), V(-84, 6, 22), V(-80, 7, 42)], 1.6); name(1, V(-80, 18, 50), 'Watte-Filter', 3); if (n === 1) PF(S, V(-96, 14, 12), 'Eingang: kleines Loch am Rand', 1.4);
    const tst = (x, zr) => grp(zyl(V(x - 14, y, 0), V(x + 14, y, 0), 4.2, 0xf4f4f1), zyl(V(x - 5, y, 0), V(x + 5, y, 0), 6.4, 0xf4f4f1), zyl(V(x, y, 0), V(x, y, 14 * zr), 4.2, 0xf4f4f1), zyl(V(x, y, 0), V(x, y, 5 * zr), 6.4, 0xf4f4f1));
    hose(2, [V(-97, y, 0), V(-86, y, 0), V(-74, y, 0), V(-64, y, 0)], .4); T(2, tst(-54, -1), V(30, 26, 0), 1.8); name(2, V(-54, 24, 6), 'T-Stück 1', 2.6);
    const ventil = (len, k) => { const g = grp(zyl(V(-9, 0, 0), V(9, 0, 0), 9.5, 0x26282d), zyl(V(-20, 0, 0), V(20, 0, 0), 4.4, 0x26282d), zyl(V(0, 0, 0), V(0, 10, 0), 7, 0x26282d)), d = grp(zyl(V(0, 9.6, 0), V(0, 16, 0), 12, 0x7d8590), box(-.8, 16, -6, .8, 16.6, 0, 0xffffff)); g.add(d); g.userData.d = d; return g; };
    const ent = ventil(); ent.rotation.y = Math.PI / 2; ent.position.set(-54, y, -48); hose(3, [V(-54, y, -10), V(-54, y, -16), V(-54, y, -24), V(-54, y, -32)], .4); T(3, ent, V(0, 26, -20), 1.8); name(3, V(-22, 26, -50), 'Entlüftungsventil', 2.6); hose(3, [V(-54, y, -64), V(-54, y, -74), V(-54, 10, -92)], 3.2); name(3, V(-54, 14, -102), 'bläst ins Freie', 4.4);
    const haupt = ventil(); haupt.position.set(-4, y, 0); hose(4, [V(-44, y, 0), V(-36, y, 0), V(-28, y, 0), V(-20, y, 0)], .4); T(4, haupt, V(20, 26, 0), 1.8); name(4, V(-4, 40, 0), 'Hauptventil', 2.6);
    const rs = grp(zyl(V(-5, 0, 0), V(0, 0, 0), 13, 0xf4f4f1), zyl(V(0, 0, 0), V(5, 0, 0), 13, 0x58b27a), zyl(V(-16, 0, 0), V(-5, 0, 0), 4.6, 0xf4f4f1), zyl(V(5, 0, 0), V(16, 0, 0), 4.6, 0x58b27a), zyl(V(-9, 11, 0), V(5, 11, 0), 2, F.rot), zyl(V(5, 11, 0), V(12, 11, 0), 6, F.rot, {}, .1)); rs.position.set(48, y, 0); hose(5, [V(14, y, 0), V(20, y, 0), V(28, y, 0), V(36, y, 0)], .4); T(5, rs, V(20, 26, 0), 1.8); name(5, V(48, 36, 0), 'Rückschlagventil', 2.6); if (n === 5) PF(S, V(52, 6, 20), 'Pfeil zeigt weg von der Pumpe', 2.8);
    hose(6, [V(60, y, 0), V(66, y, 0), V(74, y, 0), V(82, y, 0)], .4); T(6, tst(92, 1), V(20, 26, 0), 1.8); name(6, V(92, 26, -6), 'T-Stück 2', 2.6);
    const G = V(140, 0, 72), K = [V(126, 0, 72), V(154, 0, 72)], H1 = [V(92, y, 10), V(92, y + 2, 24), V(98, 60, 48), V(112, 118, 66), V(124, 116, 72), V(126, 98, 72)], H2 = [V(102, y, 0), V(116, y + 4, 2), V(140, 60, 20), V(152, 118, 52), V(154, 116, 70), V(154, 98, 72)]; hose(6, H1, 3); hose(6, H2, 3.4);
    if (n >= 6) K.forEach((k, i) => T(6, grp(zyl(V(k.x, 82, k.z), V(k.x, 94, k.z), 6.4, 0x8a54b4, {}, 5), zyl(V(k.x, 30, k.z), V(k.x, 82, k.z), 1.4, ZINN, STAHL), zyl(V(k.x, 90, k.z), V(k.x, 102, k.z), 7.4, 0x15171b)), V(0, -40, 0), 4.4 + .3 * i)); name(6, V(96, 112, 74), 'zum Lichtkopf', 5.4); name(6, V(160, 146, 60), 'zur zweiten Küvette', 5.6); if (n === 6) PF(S, V(140, 14, 78), 'Schrumpfschlauch macht dicht', 5.8);
    if (n >= 7) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(37, 33, 96, 40, 1, true), stoff(0xcfe6f2, { transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false, roughness: .05 })); gl.userData.o = .28; gl.position.y = 48; const wa = new THREE.Mesh(new THREE.CylinderGeometry(35, 32.5, 68, 40), stoff(0x3f8fd6, { transparent: true, opacity: .3, depthWrite: false, roughness: .05 })); wa.userData.o = .3; wa.position.y = 34.5; const g = grp(gl, wa); g.position.set(G.x, 0, G.z); T(7, g, V(0, 0, 90), .6); name(7, V(140, 8, 112), 'Glas mit Wasser', 1.6); if (n === 7) PF(S, V(140, 48, 74), 'beide Spitzen unter Wasser', 2.2); }
    if (n >= 8) {
      const an = n === 8, nt = grp(box(-190, 0, 62, -140, 26, 98, 0x26282d)), la = kugel(V(-150, 27, 80), 5, 0x35c46a); S.g.add(nt, la); rohr(S.g, [V(-172, 20, 62), V(-176, 24, 30), V(-172, 21, -6), V(-163, 20.95, -6.5)], 1.8, ROT); rohr(S.g, [V(-160, 14, 62), V(-172, 8, 36), V(-170, 5, 8), V(-163, 5.95, 6.5)], 1.8, SCHWARZ); name(8, V(-165, 38, 80), 'Netzteil 12 Volt', 0);
      const ab = t => an ? r(t, 3, 3.6) : 1 - r(t, 1, 1.4); S.u.push(t => { la.material.emissive.setHex(ab(t) > .5 ? 0x35ff7a : 0); la.material.color.setHex(ab(t) > .5 ? 0x35c46a : 0x8a2a22); ent.userData.d.rotation.y = an ? .7 * r(t, .4, 1.3) : .7; haupt.userData.d.rotation.y = an ? 1.57 * r(t, 1.5, 2.6) : 1.57; });
      const W1 = kurve([V(-97, y, 0), V(-54, y, 0), V(-4, y, 0), V(48, y, 0), V(92, y, 0), ...H1.slice(1), V(126, 60, 72), V(126, 30, 72)]), W2_ = kurve([V(-97, y, 0), V(-4, y, 0), V(92, y, 0), ...H2, V(154, 60, 72), V(154, 30, 72)]), W0 = kurve([V(-97, y, 0), V(-56, y, 0), V(-54, y, -10), V(-54, y, -48), V(-54, 10, -92)]);
      [[W1, 16], [W2_, 16], [W0, 8]].forEach(([k, m]) => { for (let i = 0; i < m; i++) { const q = kugel(V(0, 0, 0), 3.4, 0x1769c2, { emissive: 0x1769c2, emissiveIntensity: .5 }); q.castShadow = false; S.g.add(q); S.u.push(t => { const u = (i / m + t * (m > 10 ? .09 : .22)) % 1; q.position.copy(k.getPointAt(u)); q.visible = ab(t) > .4; q.renderOrder = 3; }); } });
      K.forEach((k, j) => { for (let i = 0; i < 9; i++) { const q = kugel(V(0, 0, 0), 3 + (i % 3), 0xffffff, { transparent: true, opacity: .8, roughness: .1 }); q.castShadow = false; S.g.add(q); S.u.push(t => { const u = (i / 9 + t * .7 + j * .05) % 1; q.position.set(k.x + Math.sin(i * 2 + u * 7) * 3.5, 30 + 38 * u, k.z + Math.cos(i * 3 + u * 5) * 3.5); const ok = an ? r(t, 3.8, 4.4) : 1 - r(t, 1.2 + i * .16, 1.5 + i * .16); q.scale.setScalar(Math.max(.01, ok * (.6 + .6 * u))); q.visible = ok > .02; }); } });
      if (an) { PF(S, V(-20, 34, -30), 'ein kleines Stück öffnen', .3, 1.5); PF(S, V(-4, 6, 26), 'halb öffnen', 1.5, 3); PF(S, V(-165, 6, 108), 'Strom kurz an', 3); PF(S, V(140, 76, 78), 'Blasen aus beiden Kanülen', 4.2); } else { PF(S, V(-165, 6, 108), 'Strom aus', 1); PF(S, V(140, 76, 78), 'nach höchstens 2 Sekunden Ruhe', 2.6); }
    }
    return S;
  }

  // ------------------------------------------------------------ Netzteil-Kabel W1b (Karte l6). Buchse nach Joshis Foto vom 25.12.2026:
  // runder Stift hinten = Plus, zwei flache Fahnen außen, eine davon Minus (im Bild die vordere). Achse = x, Öffnung rechts
  const BY = 7, FZ = 3.9, VO = 21, GOLD = { metalness: .7, roughness: .35 };
  function drehk(x0, x1, ra, ri, f, o) { const m = new THREE.Mesh(new THREE.LatheGeometry([[ri, x0], [ra, x0], [ra, x1], [ri, x1], [ri, x0]].map(q => new THREE.Vector2(...q)), 48), stoff(f, { side: THREE.DoubleSide, ...o })); m.rotation.z = -Math.PI / 2; m.castShadow = m.receiveShadow = true; return m; }
  function dcBuchse(glas) {
    const g = new THREE.Group(), st = { metalness: .55, roughness: .36 }, h = glas ? { ...st, transparent: true, opacity: .3 } : st, D = m => { if (glas) { m.userData.o = .3; m.castShadow = false; } g.add(m); };
    D(drehk(.5, 12.2, 6, 3.6, 0xb4bac0, h)); D(drehk(0, .5, 5.5, 3.6, 0xb4bac0, h)); D(drehk(12.2, 12.8, 5.4, 3.6, 0x8b929a, h)); D(drehk(12.8, 14, 6, 3.1, 0xb4bac0, h)); D(drehk(14, VO, 3.75, 3.1, 0xaeb5bd, h));
    for (let i = 0; i < 9; i++) D(drehk(14.4 + i * .74, 14.8 + i * .74, 4, 3.7, 0x9aa3ad, h));
    const m = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 6.9, 2.2, 6), stoff(0xc0c6cc, h)); m.rotation.z = Math.PI / 2; m.position.x = 15.6; m.castShadow = true; D(m);
    g.add(zyl(V(.3, 0, 0), V(1.8, 0, 0), 9.6, 0x26282c), zyl(V(-4, 0, 0), V(18.5, 0, 0), 2.1, 0xd0a040, GOLD), zyl(V(-4.05, 0, 0), V(0, 0, 0), 2.2, 0xc4cad1, STAHL));
    for (const z of [-FZ, FZ]) g.add(box(-7.6, -.25, z - .85, 1, .25, z + .85, 0xb9b2a8, STAHL), zyl(V(-7.6, -.25, z), V(-7.6, .25, z), 1.7, 0xb9b2a8, STAHL));
    if (glas) g.add(box(1, -.5, FZ - .3, 9, .5, FZ, 0xc4cad1, STAHL), box(8, -.5, 2.8, 9, .5, FZ, 0xc4cad1, STAHL)); return g;
  }
  /** Rundstecker vom Netzteil; x0 = Spitze, m = sichtbares Metall bis zum Griff */
  function rundstecker(x0) { const g = new THREE.Group(), e = x0 + 10; g.add(drehk(x0, e, 2.75, 1.15, 0xc0c6cc, STAHL), zyl(V(e, 0, 0), V(e + 20, 0, 0), 9, 0x1c1e22), zyl(V(e + 20, 0, 0), V(e + 30, 0, 0), 5, 0x1c1e22, {}, 7)); rohr(g, [V(e + 29, 0, 0), V(e + 42, -1, 1), V(e + 60, -BY + 2, 6), V(e + 100, -BY + 2, 12)], 3.6, 0x1c1e22); return g; }
  /** Messspitze, Spitze im Ursprung, Griff in Richtung ri */
  function spitze(f, ri) { const g = grp(zyl(V(0, 0, 0), V(0, 10, 0), .5, ZINN, STAHL, 1.5), zyl(V(0, 10, 0), V(0, 11.4, 0), 9, f), zyl(V(0, 11.4, 0), V(0, 52, 0), 5, f, {}, 6.6)); g.quaternion.setFromUnitVectors(V(0, 1, 0), ri.clone().normalize()); return g; }
  /** Spitze fährt die Orte [Punkt, ab Sekunde] ab und hebt sich dazwischen */
  function tippt(s, f, ri, L) { const g = spitze(f, ri), w = ri.clone().normalize(); s.g.add(g); s.u.push(t => { let p = L[0][0].clone(), h = 24 * (1 - r(t, L[0][1] - .8, L[0][1])); for (let i = 1; i < L.length; i++) { const a = L[i][1]; if (t > a - 1) { p = L[i - 1][0].clone().lerp(L[i][0], r(t, a - .8, a - .25)); h = 14 * r(t, a - 1, a - .75) * (1 - r(t, a - .3, a)); } } g.position.copy(p).addScaledVector(w, h); klar(g, r(t, L[0][1] - 1, L[0][1] - .7)); }); return g; }
  const buchseAuf = (s, glas) => { const b = dcBuchse(glas); b.position.y = BY; s.g.add(b); return b; }, SW = 0x17181b, MR = 0xd61f26;
  const STIFT = V(-3, BY + 1.1, 0), F_HI = V(-6, BY + .25, -FZ), F_VO = V(-6, BY + .25, FZ);           // Messpunkte hinten
  /** Litzen von links: Rot auf den Stift, Schwarz auf die vordere Fahne; x = blankes Ende links */
  function w1bLitzen(g, x, blank = true) { for (const [f, z, zl, y, e] of [[ROT, 0, -6.8, BY + 1.5, -6], [SCHWARZ, FZ, 6.8, BY + .7, -10]]) { rohr(g, [V(x, 1.4, zl), V(x + 14, 1.4, zl), ...(x < -60 ? [V(-33, y, z)] : []), V(-18, y, z), V(e, y, z)], 2, f); if (blank) g.add(zyl(V(x - 7, 1.4, zl), V(x, 1.4, zl), 1, ZINN, STAHL)); g.add(zyl(V(e - .1, y, z), V(e + 5, y, z), 1, 0xc98a55, STAHL)); } }
  const hy = z => BY + (z ? .6 : 1), huelle = (z, x0, x1, d) => zyl(V(x0, hy(z), z), V(x1, hy(z), z), d, 0x2b2e34), HUE = [[0, -9, 0, 4.1], [FZ, -13, -.2, 3.1]];
  const W1B = [
    () => { const s = neu(3, { az: -90, el: 60, c: V(0, 0, 4), r: 62, b: 82 }); matte(s, 260, 190); const b = buchseAuf(s); b.position.set(-54, 10, -36); b.scale.setScalar(1.5);
      [[ROT, -4, 'Rote Litze'], [SCHWARZ, 12, 'Schwarze Litze']].forEach(([f, z, n]) => { rohr(s.g, [V(-68, 1.4, z), V(-40, 1.4, z + 3), V(0, 1.4, z - 2), V(40, 1.4, z + 2), V(62, 1.4, z)], 2.6, f); N(s, V(-30, 3, z), n); });
      [-44, -34].forEach(z => { const m = drehk(8, 30, 2.4, 1.9, 0x2b2e34); m.position.set(0, 2.5, z); s.g.add(m); }); N(s, V(20, 5, -24), '2 Schrumpfschläuche, je 15 mm');
      const k = grp(zyl(V(0, 0, 0), V(9, 0, 0), .8, 0xc77a3a, STAHL, 3), zyl(V(9, 0, 0), V(34, 0, 0), 4.4, 0xaeb5bd, STAHL), zyl(V(34, 0, 0), V(38, 0, 0), 9, 0x33373d), zyl(V(38, 0, 0), V(84, 0, 0), 8, 0x2f6fc4)); k.position.set(-68, 4.5, 34); s.g.add(k); N(s, V(-20, 9, 34), 'Lötkolben und Lötzinn'); const li = new THREE.Mesh(new THREE.TorusGeometry(9, 1.6, 12, 40), stoff(ZINN, STAHL)); li.rotation.x = Math.PI / 2; li.position.set(38, 1.7, 40); s.g.add(li);
      N(s, V(-38, 16, -52), 'DC-Buchse'); return s; },
    () => schneiden([ROT, SCHWARZ], 20, 'Litzen für W1b'),
    () => { const s = neu(9.5, { az: -66, el: 48, c: V(5, 5, 0), r: 25, b: 33 }); matte(s, 220, 160); buchseAuf(s, true);
      tippt(s, MR, V(1, .3, .1), [[V(18.6, BY, 0), 1.2]]); tippt(s, SW, V(-.75, .8, .3), [[STIFT, 2.4], [F_HI, 5], [F_VO, 7.2]]);
      const q = V(6, 0, 19); PUNKTE(s, [['1. Rote Spitze vorne auf den Stift', .2, 2.3, q], ['2. Runder Stift hinten piept: Plus', 2.32, 4.6, q], ['3. Flache Fahnen piepen nicht', 4.62, 1e9, q]]); return s; },
    () => { const s = neu(11, { az: -72, el: 50, c: V(12, 5, 0), r: 27, b: 42 }); matte(s, 260, 170); buchseAuf(s, true); const st = rundstecker(14); st.position.y = BY; s.g.add(st); s.u.push(t => { st.position.x = 34 * (1 - r(t, .3, 1.5)) - 2.8 * r(t, 1.3, 1.5) * (1 - r(t, 2.3, 2.8)); });
      tippt(s, MR, V(.12, 1, -.75), [[V(22.4, BY + 2.7, 0), 3.9]]); tippt(s, SW, V(-.75, .8, .3), [[F_HI, 5], [F_VO, 7.4]]); const pu = kugel(F_VO.clone().add(V(-1.4, .1, 0)), 1.6, 0xffd23c); s.g.add(pu); s.u.push(t => { pu.visible = t > 9; });
      const q = V(12, 0, 22); N(s, V(44, 14, 0), 'Stecker vom Netzteil', .3, 3); PUNKTE(s, [['1. Stecker in die Buchse, Netzteil nicht in die Steckdose', .2, 2.2, q], ['2. Stecker 2 mm herausziehen', 2.22, 3.4, q], ['3. Rote Spitze an das Metall vom Stecker', 3.42, 4.7, q], ['4. Hier piept es nicht: bleibt frei', 4.72, 6.9, q], ['5. Hier piept es: Minus, Punkt hinmachen', 6.92, 1e9, q]]); return s; },
    () => { const s = neu(11.5, { az: -90, el: 54, c: V(-9, 4, 3), r: 27, b: 38 }); matte(s, 240, 160); buchseAuf(s); const g = grp(); w1bLitzen(g, -84); s.g.add(g); s.u.push(t => { g.position.x = -22 * (1 - r(t, 2, 3.2)); });
      HUE.forEach(([z, x0, x1, d], i) => { const h = huelle(z, x0, x1, d), x = h.position.x, a = 8 + .5 * i; s.g.add(h); s.u.push(t => { const w = r(t, a, a + .9), vor = r(t, .3, 1.2); h.position.set(x - (i ? 14 : 18) * (1 - w) - 22 * (1 - r(t, 2, 3.2)) - 14 * (1 - vor), hy(z), z); const k = 1.2 - .2 * r(t, a + 1.1, a + 1.7); h.scale.set(k, 1, k); klar(h, r(t, .1, .4)); }); });
      loeten(s, [[V(-2.8, BY + 1.5, 0), 4.2], [V(-6.6, BY + .8, FZ), 5.9]], 2, V(-.25, 1, -.75)); N(s, V(4, BY + 1, -13), 'Fahne bleibt frei', 3.2); N(s, V(-31, 6, -11), 'Rot an den runden Stift', 3.2); N(s, V(-13, 2, 13), 'Schwarz an die Fahne mit Punkt', 3.2); const q = V(-9, 0, 25); PUNKTE(s, [['1. Zuerst die Schläuche auf die Litzen', .2, 1.9, q], ['2. Blanke Enden an Stift und Fahne', 1.92, 3.6, q], ['3. Beide Stellen löten', 3.62, 7.4, q], ['4. Schläuche darüber und warm machen', 7.42, 1e9, q]]); return s; },
    () => { const s = neu(13, { az: -82, el: 54, c: V(-6, 3, 2), r: 36, b: 58 }); matte(s, 300, 180); buchseAuf(s); const g = grp(); w1bLitzen(g, -50); HUE.forEach(h => g.add(huelle(...h))); s.g.add(g); const re = V(-54, 1.9, -6.8), sw = V(-54, 1.9, 6.8);
      const st = rundstecker(14); st.position.y = BY; s.g.add(st); s.u.push(t => { st.visible = t > 7.2; st.position.x = 40 * (1 - r(t, 7.4, 8.6)); });
      const nur = (m, a, b) => s.u.push(t => { if (t < a || t > b) m.visible = false; });
      nur(tippt(s, MR, V(1, .34, .25), [[V(18.6, BY, 0), 1]]), 0, 3.7); nur(tippt(s, MR, V(-.75, .5, .7), [[sw, 4.8]]), 3.7, 7.2); nur(tippt(s, MR, V(.12, 1, -.75), [[V(22.4, BY + 2.7, 0), 9.8]]), 8.6, 1e9); tippt(s, SW, V(-.45, .9, -.35), [[re, 1.2], [sw, 9.8]]);
      const q = V(-6, 0, 30); PUNKTE(s, [['1. Rote Litze und Stift vorne: piept', 1, 3.7, q], ['2. Rot und Schwarz: darf nicht piepen', 4.4, 7.1, q], ['3. Stecker hinein, Netzteil nicht in die Steckdose', 7.12, 9.3, q], ['4. Schwarze Litze und Metall vom Stecker: piept', 9.32, 1e9, q]]); return s; },
  ];

  return {
    w1b: W1B,
    l8: [ganzW3, () => mantelSchneiden(F6, 65, '6-adriges graues Kabel'), () => mantelAb(F6, { l: 130, text: '35 cm', kurz: [4, 5], kx: 74, ktext: 'Braun und Weiß: 28 cm', namen: ['Rosa', 'Grau', 'Gelb', 'Grün', 'Braun', 'Weiß'] }), fuer(1, leisteBeschriften), () => sensorLoeten(S3, ['Rosa', 'Grau', 'Grün', 'Gelb']), fuer(1, () => sensorBruecken(S3)), reedSzene],
    l9: [ganzW2, () => schneiden(W2.map(a => a[0]), 85, 'Rot, Schwarz, Gelb, Blau'), () => pinEins(4, 'J2', 'LED-MODUL'), () => eineAder(ROT), () => stecker(W2, 4, '', 'zur Platine (J2)'), () => stecker(W2, 4, '', 'zum LED-Modul', -1), w2Pruefen],
    l10: [ganzW67, () => schneiden([GELB, ORANGE, SCHWARZ, SCHWARZ, GRUEN, ROT, SCHWARZ, SCHWARZ], 30, '8 Litzen aus den Steckkabeln'), tasterSchrauben, tasterEinsetzen, () => stecker([[GELB, 'Gelb', 'WECHSEL', 1], [ORANGE, 'Orange', 'STOPP', 2], [SCHWARZ, 'Schwarz', '', 3], [SCHWARZ, 'Schwarz', '', 3]], 3, 'W6', 'für J11 auf der Platine'), lampeLoeten, lampeEinsetzen, () => stecker([[GRUEN, 'Grün', '', 1], [ROT, 'Rot', '', 2], [SCHWARZ, 'Schwarz', '', 3], [SCHWARZ, 'Schwarz', '', 3]], 3, 'W7', 'für J12 auf der Platine')],
    l11: [ganzW4, () => mantelAb(F4, { l: 70, text: '4 cm', kurz: [2, 3], kx: -20, namen: ['Braun', 'Weiß', 'Gelb: weg', 'Grün: weg'] }), reedSzene, () => durchsLoch(true), () => stecker([[BRAUN, 'Braun', '', 1], [WEISS, 'Weiß', '', 2]], 2, 'W4', 'für J9 auf der Platine'), ganzW5, pumpeLoeten, () => durchsLoch(false), () => stecker([[ROT, 'Rot', '+12 V', 1], [SCHWARZ, 'Schwarz', 'Minus', 2]], 2, 'W5', 'für J6 auf der Platine')],
    l12: [ganzW8, jumperKuerzen, kontaktRaus, sdStecker, () => stecker(W8, 6, 'W8', 'für J10 auf der Platine'), sdModul],
    l13: [ganzW13, () => mantelAb(F4, { l: 70, text: '4 cm', namen: ['Braun', 'Weiß', 'Gelb', 'Grün'] }), fuer(2, leisteBeschriften), () => sensorLoeten(S13, ['Braun', 'Weiß', 'Grün', 'Gelb']), fuer(2, () => sensorBruecken(S13)), () => stecker([[BRAUN, 'Braun', '3,3 V', 1], [WEISS, 'Weiß', 'Masse', 2], [GELB, 'Gelb', 'SDA', 3], [GRUEN, 'Grün', 'SCL', 4]], 4, 'W13', 'für J5 auf der Platine')],
    d1: [1, 2, 3, 4, 5].map(n => () => putzen(n)), m7: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => () => luft(n)),
  };
};
