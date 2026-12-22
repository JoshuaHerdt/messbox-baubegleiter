/* 3D-Szenen für die Kabelkarten l8–l13, Druckteile putzen (d1) und Luftweg (m7), 22.12.2026.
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

  /** JST-Stecker mit n Pins. Vorderseite bei x·dir; kurze Adern laufen nach hinten und fächern auf */
  function jst(n, farben, dir, lang = 26, weit = 7, laeng = 10) {
    const g = new THREE.Group(), w = n * 2.5 + 2.4, z = i => (i - (n - 1) / 2), bx = (x0, y0, z0, x1, y1, z1, f, o) => box(Math.min(x0 * dir, x1 * dir), y0, z0, Math.max(x0 * dir, x1 * dir), y1, z1, f, o);
    g.add(bx(0, 0, -w / 2, laeng, 5.8, w / 2, CREME)); for (let i = 0; i < n; i++) g.add(bx(laeng - .5, 1.7, z(i) * 2.5 - .7, laeng + .06, 4.1, z(i) * 2.5 + .7, 0x2a2d33)); g.add(bx(1.5, 5.8, -w / 2 + .2, 8, 6.7, -w / 2 + 1.1, CREME), bx(1.5, 5.8, w / 2 - 1.1, 8, 6.7, w / 2 - .2, CREME)); const p1 = zyl(V(dir * 4.5, 5.8, z(0) * 2.5), V(dir * 4.5, 5.95, z(0) * 2.5), 1.6, F.rot); g.add(p1);
    if (lang) farben.forEach((f, i) => { const e = V(-dir * lang, 1.3, z(i) * weit); rohr(g, [V(dir * 1, 2.9, z(i) * 2.5), V(-dir * 3, 2.9, z(i) * 2.5), V(-dir * lang * .5, 1.8, z(i) * (weit + 2.5) / 2), V(-dir * (lang - 5), 1.3, z(i) * weit), e], 1.5, f); g.add(zyl(e, e.clone().add(V(-dir * 4, 0, 0)), .8, ZINN, STAHL)); });
    return g;
  }
  /** Kabel abschneiden: Adern oder ein Mantel */
  function schneiden(farben, cm, name, mantel) {
    const s = neu(4.6, { az: -66, el: 44, c: V(-4, 4, 0), r: 118 }), n = farben.length; matte(s, 320, 170); const g = new THREE.Group(); s.g.add(g);
    const Z = i => (i - (n - 1) / 2) * 3; if (mantel) { s.g.add(zyl(V(-110, 2.5, 0), V(75, 2.5, 0), 5, mantel)); g.add(zyl(V(75, 2.5, 0), V(135, 2.5, 0), 5, mantel)); farben.forEach((f, i) => { const a = i / n * 6.283, y = 2.5 + 1.35 * Math.cos(a), z = 1.35 * Math.sin(a); s.g.add(zyl(V(74.8, y, z), V(75.12, y, z), 1.25, f)); s.g.add(zyl(V(-110.12, y, z), V(-109.8, y, z), 1.25, f)); }); }
    else farben.forEach((f, i) => { s.g.add(zyl(V(-110, 1, Z(i)), V(75, 1, Z(i)), 2, f)); g.add(zyl(V(75, 1, Z(i)), V(135, 1, Z(i)), 2, f)); });
    s.u.push(t => { g.position.x = 16 * r(t, 2.7, 3.5); klar(g, 1 - .72 * r(t, 2.9, 3.7)); }); zange(s, V(75, 2, 0), 2.4, mantel ? 1 : Math.max(1, n / 4)); mass(s, V(-110, 1, 26), V(75, 1, 26), cm + ' cm'); N(s, V(-60, 8, -14), name); N(s, V(-15, 2, 42), 'Im Bild ist das Kabel kürzer gezeichnet'); return s;
  }
  /** Fertigen Stecker mit kurzen Adern an die Litzen löten */
  function stecker(adern, name, ziel, o = {}) {
    const n = adern.length, farben = adern.map(a => a[0]), W = 7, z = i => (i - (n - 1) / 2) * W, tl = i => 1.7 + .95 * i, ts = i => 1.9 + .95 * n + .25 * i, s = neu(ts(n - 1) + 2.4, { az: -90, el: 56, c: V(-17, 0, 2), r: n * 6 + 48 }); matte(s, 240, 160);
    const j = jst(n, farben, 1); j.position.set(28, 0, 0); gleit(s, j, V(40, 0, 0), .4, 1.2); const L = new THREE.Group(); farben.forEach((f, i) => { L.add(zyl(V(-90, 1.3, z(i)), V(-6, 1.3, z(i)), 1.7, f), zyl(V(-6, 1.3, z(i)), V(1, 1.3, z(i)), .8, ZINN, STAHL)); }); s.g.add(L);
    loeten(s, farben.map((f, i) => [V(-1.5, 1.5, z(i)), tl(i)])); farben.forEach((f, i) => schrumpf(s, V(-8.5, 1.3, z(i)), V(5.5, 1.3, z(i)), V(-22, 0, 0), ts(i), 2.6));
    adern.forEach(([, b, was], i) => N(s, V(-37, 3, z(i)), `Pin ${i + 1}: ${b}${was ? ', ' + was : ''}`)); N(s, V(28, 8, -(n * 1.25 + 10)), ziel); N(s, V(28, 2, n * 1.25 + 12), 'roter Punkt = Pin 1'); if (name) { const f = grp(box(-66, -.2, -n * 3.5 - 2, -56, 3, n * 3.5 + 2, 0xfffdf0)); da(s, f, ts(n - 1) + 1.3); PF(s, V(-61, 3, n * 3.5 + 8), name, ts(n - 1) + 1.5); } return s;
  }

  // ------------------------------------------------------------ Sensor BME280 mit Buchsenleiste
  const SP = ['VCC', 'GND', 'SCL', 'SDA', 'CSB', 'SDO'], sz = i => -6.35 + 2.54 * i, AD = [[ROT, 0], [SCHWARZ, 1], [GRUEN, 2], [GELB, 3]];
  function sensorTeil() {
    const g = new THREE.Group(), u = [[-7.4, -1.6], [7.4, -1.6], [7.4, 9.4], [-7.4, 9.4]], p = platte(u, [...SP.map((_, i) => kreis(sz(i), 0, 1, 14)), kreis(-5.1, 7, 2.6, 24), kreis(5.1, 7, 2.6, 24)], [[1.1, 0x6b3fa0]]);
    lage(p, V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0), V(1.1, 0, 0)); g.add(p); g.add(box(-.95, 5, -1.3, 0, 7.5, 1.2, 0xc9ced4, STAHL)); SP.forEach((_, i) => { g.add(box(-9, -.32, sz(i) - .32, 2.6, .32, sz(i) + .32, 0xd9b04a, STAHL)); }); g.add(box(-2.6, -1.25, -7.62, -.1, 1.25, 7.62, 0x202226)); return g;
  }
  function buchse() { const g = new THREE.Group(); g.add(box(0, -1.25, -7.62, 8.5, 1.25, 7.62, 0x202226)); SP.forEach((_, i) => { g.add(box(-3.4, -.3, sz(i) - .3, 0, .3, sz(i) + .3, ZINN, STAHL), box(8.4, -.4, sz(i) - .4, 8.56, .4, sz(i) + .4, 0x6d737c)); }); return g; }
  const aderSensor = (i, x0) => [V(x0, 1.8, (i - 1.5) * 1.3), V(x0 + 6, 2, (i - 1.5) * 1.7), V(-16, 2.6, sz(i)), V(-8, 3, sz(i)), V(-2.6, 3, sz(i))], ZS = V(-.4, 3, 0);
  function sensorBasis(T, mantel) { const s = neu(T, { az: -90, el: 52, c: V(-1, 3, 0), r: 29 }); matte(s, 200, 140); s.g.add(zyl(V(-90, 1.8, 0), V(-34, 1.8, 0), 3.8, mantel)); const b = buchse(); b.position.set(0, 3, 0); s.g.add(b); return s; }
  const namen = s => SP.forEach((n, i) => N(s, V(i % 2 ? 6.6 : 2.2, 4.4, sz(i)), n));
  function sensorLoeten(mantel) {
    const s = sensorBasis(8.2, mantel), b = sensorTeil(); b.position.set(24, 3, 0); s.g.add(b); namen(s); AD.forEach(([f, i], k) => { rohr(s.g, aderSensor(i, -34), 1.2, f, {}, .3 + .15 * k, 1.3 + .15 * k, s); }); loeten(s, AD.map(([, i], k) => [V(-2.8, 3.2, sz(i)), 2.2 + k]), 1.5, V(-.5, 1, -.4), .5);
    N(s, V(5, 4, -12), 'Buchsenleiste'); N(s, V(20, 4, -12), 'Sensor'); N(s, V(-6, 3, 13), 'Rot an VCC, Schwarz an GND, Grün an SCL, Gelb an SDA', 1.6); return s;
  }
  function sensorBruecken(mantel) {
    const s = sensorBasis(8.4, mantel); AD.forEach(([f, i]) => { rohr(s.g, aderSensor(i, -34), 1.2, f); s.g.add(kugel(V(-2.8, 3.2, sz(i)), 1.5, ZINN, STAHL)); });
    const bogen = (a, b, h, x) => [V(-2.4, 3.4, sz(a)), V(x, 3 + h * .7, sz(a) - .3), V(x, 3 + h, (sz(a) + sz(b)) / 2), V(x, 3 + h * .7, sz(b) + .3), V(-2.4, 3.4, sz(b))]; rohr(s.g, bogen(4, 0, 6, -4), 1, ROT, {}, .5, 1.6, s); loeten(s, [[V(-2.6, 3.4, sz(4)), 2.1], [V(-2.6, 3.4, sz(0)), 3], [V(-2.6, 3.4, sz(5)), 5], [V(-2.6, 3.4, sz(1)), 5.9]], 1.7, V(-.5, 1, -.4), .5); rohr(s.g, bogen(5, 1, 9.5, -7), 1, SCHWARZ, {}, 3.7, 4.6, s);
    const b = sensorTeil(); b.position.set(9.1, 3, 0); gleit(s, b, V(20, 0, 0), 7, 8, false); namen(s); PF(s, V(-6, 4, -13), 'Rot: CSB mit VCC verbinden', 1.4); PF(s, V(-6, 4, 13), 'Schwarz: SDO mit GND verbinden', 4.4); return s;
  }

  // ------------------------------------------------------------ Reed-Kontakt
  function reedTeil(s, a, z0 = 0) {                                               // Glas längs z, Beine klappen nach −x
    const g = new THREE.Group(), y = 3; g.position.set(0, y, z0); const gl = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 11.4, 8, 20), stoff(0x9fd9b4, { transparent: true, opacity: .5, roughness: .1 })); gl.userData.o = .5; gl.rotation.x = Math.PI / 2; g.add(gl, box(-.5, .02, -6, .5, .18, 1.2, 0xb9c0c8, STAHL), box(-.5, -.2, -1.2, .5, -.04, 6, 0xb9c0c8, STAHL));
    for (const i of [-1, 1]) { g.add(zyl(V(0, 0, i * 6.5), V(0, 0, i * 10), .6, ZINN, STAHL)); const b = new THREE.Group(); b.position.set(0, 0, i * 10); b.add(zyl(V(0, 0, 0), V(0, 0, i * 13), .6, ZINN, STAHL)); g.add(b); const e = t => { b.rotation.y = -i * Math.PI / 2 * (a === null ? 1 : r(t, a + .5 * (i + 1), a + .5 * (i + 1) + .9)); }; e(0); s.u.push(e); }
    s.g.add(g); return g;
  }
  function reedSzene() {
    const s = neu(9.6, { az: -90, el: 52, c: V(-14, 2, 0), r: 38 }); matte(s, 200, 140); reedTeil(s, 1.1); mass(s, V(5, 3, 6.5), V(5, 3, 10), '3 mm', V(1, 0, 0)); mass(s, V(5, 3, -6.5), V(5, 3, -10), '3 mm', V(1, 0, 0));
    for (const i of [-1, 1]) { const zg = grp(box(-2, 1.5, i * 8.4 - 1, 2, 9, i * 8.4 + 1, 0x9aa3ad, STAHL), box(-1.6, 9, i * 8.4 - 1.6, 1.6, 34, i * 8.4 + 1.6, F.rot)); s.g.add(zg); s.u.push(t => { zg.visible = t > .3 && t < 3.6; zg.position.y = 25 * (1 - r(t, .3, .9)) + 30 * r(t, 3, 3.5); }); }
    [[BRAUN, -1, 'Braun: +5 V'], [WEISS, 1, 'Weiß: Signal']].forEach(([f, i, n]) => { rohr(s.g, [V(-70, 1.2, i * 3), V(-45, 1.2, i * 4), V(-26, 2.4, i * 10), V(-11, 3, i * 10)], 1.4, f, {}, 3.4, 4.6, s); N(s, V(-38, 3, i * 13), n, 4.2); schrumpf(s, V(-16, 3, i * 10), V(-5, 3, i * 10), V(-13, 0, 0), 7.4 + .5 * (i + 1), 2.2); });
    loeten(s, [[V(-11.5, 3, -10), 5], [V(-11.5, 3, 10), 6.1]], 1.7); N(s, V(12, 5, 0), 'Glas nicht biegen'); N(s, V(-2, 4, 24), 'Welche Ader an welches Bein kommt, ist egal', 4.6); return s;
  }

  // ------------------------------------------------------------ Karten
  const W3 = [[ROT, 'Rot'], [SCHWARZ, 'Schwarz'], [GELB, 'Gelb'], [GRUEN, 'Grün'], [BRAUN, 'Braun'], [WEISS, 'Weiß']];
  function mantelAb() {
    const s = neu(8.6, { az: -90, el: 52, c: V(12, 0, 0), r: 92 }); matte(s, 300, 190); s.g.add(zyl(V(-90, 2.2, 0), V(-30, 2.2, 0), 4.4, GRAU)); const m = zyl(V(-30, 2.2, 0), V(100, 2.2, 0), 4.4, GRAU); s.g.add(m); const x = m.position.x; s.u.push(t => { m.position.x = x + 70 * r(t, 2.2, 3.6); klar(m, 1 - r(t, 3, 3.7)); });
    s.u.push(schnitt(s.g, kreis(0, 0, 4.8, 24).map(([a, b]) => V(-30, 2.2 + a, b)), true, .4, 1.9));
    W3.forEach(([f], i) => { const kurz = i > 3, z = kurz ? 20 + (i - 4) * 5 : -20 + i * 5, a = i / 6 * 6.283, y0 = 2.2 + 1.2 * Math.cos(a), z0 = 1.2 * Math.sin(a), e = kurz ? 44 : 100; lebend(s, t => { const w = r(t, 3.5, 4.6); return [V(-32, y0, z0), V(-22, y0 + (1 - y0) * w * .4, z0 + (z - z0) * w * .25), V(4, y0 + (1 - y0) * w, z0 + (z - z0) * w * .92), V(24, y0 + (1 - y0) * w, z0 + (z - z0) * w), V(e, y0 + (1 - y0) * w, z0 + (z - z0) * w)]; }, 1.5, f); if (kurz) { const rest = zyl(V(44, 1, z), V(100, 1, z), 1.5, f); s.g.add(rest); s.u.push(t => klar(rest, r(t, 4.5, 4.6) * (1 - r(t, 6.2, 6.9)))); } });
    zange(s, V(44, 1, 22.5), 6, 1); mass(s, V(-30, 1, -33), V(100, 1, -33), '35 cm'); const q = new THREE.Group(); q.add(H.stab(V(-30, 1, 36), V(44, 1, 36), .9, 0x22262d), H.stab(V(-30, 1, 32), V(-30, 1, 40), .9, 0x22262d), H.stab(V(44, 1, 32), V(44, 1, 40), .9, 0x22262d)); da(s, q, 5); PF(s, V(7, 1, 36), '20 cm', 5.2);
    N(s, V(74, 3, -45), '4 Adern zum Sensor', 4.6); N(s, V(60, 3, 49), 'Braun und Weiß zum Reed-Kontakt', 6.6); N(s, V(-62, 6, -8), 'grauer Mantel'); return s;
  }
  function w3Fertig() {
    const s = neu(6.5, { az: -98, el: 48, c: V(-34, 2, 3), r: 84 }); matte(s, 260, 180); s.g.add(zyl(V(-72, 2, 0), V(-42, 2, 0), 4.4, GRAU));
    const b = buchse(); b.position.set(14, 3, -20); s.g.add(b); AD.forEach(([f, i], k) => rohr(s.g, [V(-43, 2, (k - 1.5) * .9), V(-34, 2, -3 + k * .7), V(-18, 2.2, -16 + k), V(-4, 3, -20 + sz(i)), V(11.5, 3, -20 + sz(i))], 1.3, f)); const S = sensorTeil(); S.position.set(23.1, 3, -20); gleit(s, S, V(24, 0, 0), .5, 1.6, false);
    const h = zyl(V(-32, 2.1, -3.2), V(-17.5, 2.3, -14.8), 6.2, 0x15171b); s.g.add(h); s.u.push(t => { const k = 1.5 - .5 * r(t, 3, 3.6); h.scale.set(k, 1, k); klar(h, r(t, 2, 2.4)); }); reedTeil(s, null, 24); [[BRAUN, -1], [WEISS, 1]].forEach(([f, i]) => { rohr(s.g, [V(-43, 2, i * .6), V(-34, 2, 4 + i), V(-22, 2.2, 21 + i * 3), V(-12, 3, 24 + i * 10), V(-8, 3, 24 + i * 10)], 1.3, f); s.g.add(zyl(V(-16, 3, 24 + i * 10), V(-5, 3, 24 + i * 10), 2.2, 0x15171b)); });
    W3.forEach(([f], i) => { const z = (i - 2.5) * 5; rohr(s.g, [V(-71, 2, z * .1), V(-78, 1.6, z * .5), V(-88, 1, z), V(-97, 1, z)], 1.4, f); s.g.add(zyl(V(-97, 1, z), V(-101, 1, z), .8, ZINN, STAHL)); });
    N(s, V(20, 17, -20), 'Sensor aufstecken'); N(s, V(6, 7, 24), 'Reed-Kontakt'); N(s, V(-24, 9, -12), 'Schrumpfschlauch hält die 4 Adern zusammen', 2.2); PF(s, V(-76, 3, 26), 'Hier noch keinen Stecker anbringen', 4); return s;
  }
  const W2 = [[ROT, 'Rot', 'LED +'], [SCHWARZ, 'Schwarz', 'LED −'], [GELB, 'Gelb', 'Kennung'], [BLAU, 'Blau', 'Masse']];
  function w2Pruefen() {
    const s = neu(10.6, { az: -90, el: 52, c: V(0, 0, 2), r: 86 }), z = i => (i - 1.5) * 7, S = W2.map(a => a[0]); matte(s, 260, 160); const A = jst(4, S, 1), B = jst(4, S, -1); A.position.set(56, 0, 0); s.g.add(A); B.position.set(-56, 0, 0); gleit(s, B, V(-30, 0, 0), .3, 1.1);
    const D = W2.map(([f], i) => { const m = rohr(s.g, [V(-31, 1.3, z(i)), V(-10, 1.3, z(i)), V(10, 1.3, z(i)), V(31, 1.3, z(i))], 1.7, f); s.g.add(zyl(V(24, 1.3, z(i)), V(36, 1.3, z(i)), 2.6, 0x15171b)); schrumpf(s, V(-36, 1.3, z(i)), V(-24, 1.3, z(i)), V(14, 0, 0), 5 + .1 * i, 2.6); return m; }); loeten(s, W2.map((_, i) => [V(-29.5, 1.5, z(i)), 1.7 + .8 * i]));
    const sp = f => { const g = grp(zyl(V(0, 0, 0), V(0, 9, 0), .3, ZINN, STAHL, 1.4), zyl(V(0, 9, 0), V(0, 40, 0), 5, f)); s.g.add(g); return g; }, P = sp(ROT), Q = sp(SCHWARZ); P.rotation.z = .5; Q.rotation.z = -.5;
    s.u.push(t => { const i = Math.min(3, Math.floor((t - 6.4) / 1)), an = t > 6.4; P.visible = Q.visible = an; const k = Math.max(0, i), zz = (k - 1.5) * 2.5; P.position.set(-66.5, 3, zz); Q.position.set(66.5, 3, zz); D.forEach((m, j) => { m.material.emissive.setHex(j === k && an ? 0x35d06a : 0); m.material.emissiveIntensity = .8; }); });
    W2.forEach(([, b], i) => { PF(s, V(0, 6, z(i)), `Pin ${i + 1} auf Pin ${i + 1}: piept`, 6.4 + i, 7.4 + i - .02); N(s, V(-14 + (i % 2) * 28, 3, z(i)), b, 0, 6.2); }); N(s, V(-52, 8, -16), 'zum LED-Modul'); N(s, V(52, 8, -16), 'zu J2 auf der Platine'); N(s, V(0, 2, 28), 'Pin 1 muss an beiden Enden Rot sein'); return s;
  }
  /** Taster oder Lämpchen: Litzen durch Wand und Mutter, anlöten, einsetzen. n = 1: nur durchstecken */
  function feld(n, art) {
    const T = art === 'taster', d = T ? 12 : 8, DZ = T ? 26 : 20, Y = 24, s = neu(n === 1 ? 5.5 : 11, { az: -62, el: 27, c: V(-10, Y - 3, 0), r: 70 }); matte(s, 220, 150);
    const wand = platte([[-44, 0], [44, 0], [44, 46], [-44, 46]], [-1, 1].map(i => kreis(i * DZ / 2, Y, d + .4)), [[3, 0xe9e7e0, { transparent: true, opacity: .42, depthWrite: false }]]); lage(wand, V(0, 0, -1), V(0, 1, 0), V(1, 0, 0), V(-3, 0, 0)); s.g.add(wand); N(s, V(-1, 50, -30), 'Wand vom Gehäuse'); N(s, V(-34, 2, 38), 'innen, zur Platine'); N(s, V(34, 2, 38), 'außen');
    const paar = T ? [[GELB, 'Taster WECHSEL', 'Gelb', 0x2f6fc4], [ORANGE, 'Taster STOPP', 'Orange', 0x2f6fc4]] : [[GRUEN, 'grünes Lämpchen', 'Grün', 0x35c46a], [ROT, 'rotes Lämpchen', 'Rot', 0xe04038]], ein = t => n === 1 ? 0 : r(t, 7.4, 8.8), X0 = 40, hinten = T ? 23 : 25;
    paar.forEach(([f, name, fn, kf], k) => {
      const z = (k ? 1 : -1) * DZ / 2, mu = new THREE.Mesh(new THREE.CylinderGeometry(T ? 8 : 5.7, T ? 8 : 5.7, T ? 2.5 : 2, 6), stoff(0xb9c0c8, STAHL)); const mg = grp(mu); mu.rotation.z = Math.PI / 2; const lo = zyl(V(-1.5, 0, 0), V(1.5, 0, 0), d - 1, 0x30343a); mg.add(lo); mg.position.set(-20, Y, z); s.g.add(mg); s.u.push(t => { const w = n === 1 ? 0 : r(t, 8.9, 10.2); mg.position.x = -20 + 15.7 * w; mg.rotation.x = w * 14; });
      const px = t => X0 * (1 - ein(t)), h = T ? 2.6 : 1.27;                      // x der Vorderkante der Wand -> Blende
      [[f, 1], [SCHWARZ, -1]].forEach(([c, o]) => lebend(s, t => { const w = n === 1 ? r(t, .4 + k * 1.6, 2 + k * 1.6) : 1, e = n === 1 ? -50 + 80 * w : px(t) - hinten - .5, yy = Y + o * h, z0 = o < 0 ? 0 : z; return [V(-95, yy - 5, z0), V(-64, yy - 4, z0), V(-44, yy - 2 - 4 * ein(t), z), V(-24, yy, z), V(-8, yy, z)].filter(p => p.x < e - 3).concat(V(e, yy, z)); }, 1.5, c));
      if (n === 1) { N(s, V(-20, Y + 13, z), 'Mutter'); N(s, V(34, Y + 6, z), fn + ' und Schwarz', 1.9 + k * 1.6); return; }
      const g = new THREE.Group(); if (T) { g.add(zyl(V(0, 0, 0), V(2.2, 0, 0), 17.5, 0xc3c9d0, STAHL), zyl(V(2.2, 0, 0), V(4.2, 0, 0), 9.6, kf), zyl(V(0, 0, 0), V(-14, 0, 0), 11.8, 0xb4bbc3, STAHL), zyl(V(-14, 0, 0), V(-19, 0, 0), 10.6, 0x202226)); for (const o of [-1, 1]) g.add(box(-23, o * 2.6 - 1.4, -2, -19, o * 2.6 + 1.4, 2, 0xc9a13a, STAHL)); }
      else { g.add(zyl(V(0, 0, 0), V(2.6, 0, 0), 10.5, 0xd3d8de, STAHL, 8.4), zyl(V(0, 0, 0), V(-9, 0, 0), 7.8, 0xc3c9d0, STAHL), kugel(V(2.4, 0, 0), 5, kf, { emissive: kf, emissiveIntensity: .35 }), zyl(V(-9, 1.27, 0), V(-26, 1.27, 0), .6, ZINN, STAHL), zyl(V(-9, -1.27, 0), V(-21, -1.27, 0), .6, ZINN, STAHL)); }
      g.position.set(X0, Y, z); s.g.add(g); s.u.push(t => { g.position.x = px(t) + (1 - r(t, .3, 1.2)) * 30; klar(g, r(t, .1, .4)); }); N(s, V(X0 + 4, Y + 13, z), name, .8, 7.3); if (!T) s.L[s.L.length - 1].weit = true; N(s, V(6, Y + 13, z), name, 8.9);
      if (T) N(s, V(X0 - hinten - 18, Y + 7, z), fn, 1.4, 7.3); else if (k) { N(s, V(X0 - hinten - 4, Y - 10, z), 'Rot: langes Bein (+)', 1.4, 7.3); N(s, V(X0 - hinten - 4, Y - 18, z), 'Schwarz: kurze Beine', 1.4, 7.3); } else N(s, V(X0 - hinten - 4, Y + 13, z), 'Grün: langes Bein (+)', 1.4, 7.3);
      for (const o of [1, -1]) { const p = zyl(V(X0 - hinten - 6, Y + o * h, z), V(X0 - hinten + 3, Y + o * h, z), T ? 2.4 : 2, 0x15171b), x = p.position.x; s.g.add(p); s.u.push(t => { p.position.x = x - 9 * (1 - r(t, 6.3, 6.9)) - X0 * ein(t); klar(p, r(t, 6, 6.3)); }); }
    });
    s.g.add(zyl(V(-72, Y - 6.4, 0), V(-60, Y - 6.2, 0), 3, 0x15171b)); N(s, V(-52, Y - 17, 0), 'Schwarz: aus 1 Ader 2 machen'); s.L[s.L.length - 1].weit = !T;
    if (n === 1) { PF(s, V(-22, 6, 12), 'Zuerst durch Mutter und Loch', .4); return s; }
    loeten(s, [[-DZ / 2, 1], [-DZ / 2, -1], [DZ / 2, 1], [DZ / 2, -1]].map(([z, o], i) => [V(X0 - hinten - 1, Y + o * (T ? 2.6 : 1.27), z), 1.9 + i]), T ? 2.4 : 1.8);
    s.g.children.slice(-4).forEach(k => { const x = k.position.x; s.u.push(t => { k.position.x = x - X0 * ein(t); }); });
    PF(s, V(-20, 8, 8), 'Mutter von innen festdrehen', 9); return s;
  }
  async function pumpeLoeten() {
    const s = neu(9.4, { az: -112, el: 38, c: V(-30, 11, 0), r: 56 }); matte(s, 260, 160); const p = await teil('pumpe'); p.rotation.y = Math.PI / 2; s.g.add(p); const A = V(-33, 20.95, -6.5), B = V(-33, 5.95, 6.5); s.g.add(kugel(V(-31.4, 22.6, -8), 2.6, ROT));
    rohr(s.g, [V(-95, 1.5, -7), V(-70, 3, -8), V(-48, 17, -8), V(-34, 20.95, -6.5)], 1.8, ROT, {}, .3, 1.5, s); rohr(s.g, [V(-95, 1.5, 7), V(-70, 2, 8), V(-48, 5.5, 8), V(-34, 5.95, 6.5)], 1.8, SCHWARZ, {}, .5, 1.7, s);
    const k = grp(); const sch = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), stoff(0xd9822b)); sch.scale.set(.5, 1, 1); k.add(sch); k.position.set(-41, 13.4, 0); const b1 = [V(0, 1.5, -1), V(1.5, 5, -4), V(6, 7.5, -6.5)], b2 = [V(0, -1.5, 1), V(1.5, -5, 4), V(6, -7.5, 6.5)]; rohr(k, b1, .6, ZINN, STAHL); rohr(k, b2, .6, ZINN, STAHL); gleit(s, k, V(-22, 14, 0), 2, 3);
    loeten(s, [[A.clone().add(V(-1, 0, 0)), 4], [B.clone().add(V(-1, 0, 0)), 5.4]], 3); N(s, V(-31, 29, -8), 'roter Punkt = Plus'); N(s, V(-62, 14, -10), 'Rot: +12 V', 1.4); N(s, V(-64, 7, 14), 'Schwarz: Minus', 1.6); PF(s, V(-24, 1, 34), 'Kondensator 100 nF (Aufdruck 104)', 3); N(s, V(8, 30, 0), 'Pumpe'); return s;
  }
  async function teil(n) { const g = (await modell('heute/' + n + '.glb')).clone(true), a = new THREE.Group(); g.scale.setScalar(1000); g.traverse(m => { if (m.isMesh) { m.geometry = m.geometry.clone(); m.material = m.material.clone(); m.castShadow = m.receiveShadow = true; m.userData.o = m.material.opacity; } }); a.add(g); return a; }
  const W8 = [[SCHWARZ, 'GND', 'Schwarz'], [ROT, 'VCC', 'Rot'], [GELB, 'MISO', 'Gelb'], [GRUEN, 'MOSI', 'Grün'], [BLAU, 'SCK', 'Blau'], [WEISS, 'CS', 'Weiß']];
  async function sdModul() {
    const s = neu(8.4, { az: -90, el: 58, c: V(-28, 2, -2), r: 56 }); matte(s, 220, 150); const m = await teil('microsd'); s.g.add(m); W8.forEach(([f, n, b], i) => { const z = -17.65 + 2.54 * i, a = .6 + 1.15 * i, g = grp(box(-14, -1.25, -1.2, 0, 1.25, 1.2, 0x202226)); rohr(g, [V(-13, 0, 0), V(-24, 0, 0), V(-40, 0, (i - 2.5) * 3.6), V(-62, -1, (i - 2.5) * 4.4), V(-100, -1, (i - 2.5) * 4.4)], 1.5, f); g.position.set(-17.6, 2.8, z); gleit(s, g, V(-24, 0, 0), a, a + .9); N(s, V(-10 + (i % 2) * 13, 4, z), n); N(s, V(-66 + (i % 2) * 15, 4, z + (i - 2.5) * 4.4 + (2.5 - i) * .3), b, a); });
    N(s, V(14, 2, 27), 'Speicherkarte'); N(s, V(4, 3, -29), 'Es gilt der Aufdruck auf deinem Modul'); return s;
  }
  function sdStecker() {
    const s = neu(9, { az: -90, el: 58, c: V(-12, 2, 0), r: 52 }); matte(s, 220, 150); const j = jst(6, [], 1, 0); j.position.set(12, 0, 0); s.g.add(j);
    W8.forEach(([f, n, b], i) => { const z = (i - 2.5) * 2.5, z1 = (i - 2.5) * 6, a = .6 + 1.2 * i, w = t => r(t, a, a + .9), p = t => V(-14 + 27 * w(t), 1.4 + 1.5 * w(t), z1 + (z - z1) * r(t, a, a + .5)); lebend(s, t => { const e = p(t); return [V(-90, 1.4, z1), V(-45, 1.4, z1), V(-30 + 14 * w(t), 1.4, z1 + (e.z - z1) * .5), V(e.x - 5, e.y, e.z), e]; }, 1.5, f); const k = grp(box(-.5, -.8, -.8, 6.5, .8, .8, 0xc9a13a, STAHL)); s.g.add(k); s.u.push(t => k.position.copy(p(t))); N(s, V(-44 + (i % 2) * 16, 3, z1), `Pin ${i + 1}: ${b}, ${n}`); });
    N(s, V(17, 9, -14), '6-poliges Gehäuse für J10'); N(s, V(17, 7, 14), 'roter Punkt = Pin 1'); return s;
  }

  // ------------------------------------------------------------ Druckteile sauber machen
  async function putzen(n) {
    if (n === 1) { const s = neu(6.5, { az: -72, el: 32, c: V(4, 40, 0), r: 92 }); matte(s, 320, 200); const a = await teil('p8a_lichtsaeule'), b = await teil('p9_kopfflansch'); a.position.set(-55, 0, 0); b.position.set(48, 26, 0); s.g.add(a, b); const St = []; for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { const m = zyl(V(48 - 30 + i * 15, 0, -30 + k * 20), V(48 - 30 + i * 15, 26, -30 + k * 20), 2, 0xf0b429, {}, 1); s.g.add(m); St.push(m); } St.forEach((m, i) => { const p = m.position.clone(), a = .8 + i * .16; s.u.push(t => { const w = r(t, a, a + 1); m.position.set(p.x + 20 * w, p.y - 6 * w, p.z + 66 * w); m.rotation.z = -1.4 * w; klar(m, 1 - r(t, a + .8, a + 1.3)); }); }); s.u.push(t => { b.position.y = 26 - 26 * r(t, 4.6, 5.6); });
      for (let i = 0; i < 6; i++) { const y = 30 + i * 13, m = rohr(s.g, [V(-70, y, 15.2), V(-60 + i, y - 5, 17), V(-48, y - 2, 18), V(-40, y + 3, 15.2)], .5, 0xf0b429); s.u.push(t => { m.position.z = 30 * r(t, 1 + i * .3, 1.8 + i * .3); klar(m, 1 - r(t, 1.4 + i * .3, 2 + i * .3)); }); } N(s, V(-55, 118, 0), 'P8a'); N(s, V(48, 46, 0), 'P9'); PF(s, V(48, 12, 40), 'Stützen weg', .3, 4.4); PF(s, V(-55, 62, 22), 'Fäden weg', .3, 3.4); return s; }
    if (n === 2) { const s = neu(7.5, { az: -72, el: 44, c: V(0, 6, 0), r: 68 }); matte(s, 260, 200); const b = await teil('p9_kopfflansch'); s.g.add(b); const e = [[-36, -40], [38, -40], [38, 32], [-38, 32], [-38, -38]].map(([x, z]) => V(x, 13.3, z)); s.u.push(schnitt(s.g, e, false, .5, 5.4, 'messer', F.gold, 1.1)); s.u.push(schnitt(s.g, kreis(0, -3.5, 30.4, 40).map(([x, z]) => V(x, 13.3, z)), true, 5.6, 7.3, 'messer', F.gold, 1)); N(s, V(0, 18, -52), 'Kanten mit dem Cutter glätten'); PF(s, V(0, 8, 56), 'Immer vom Finger weg schneiden'); return s; }
    if (n === 3) { const s = neu(8.6, { az: -90, el: 74, c: V(26, 2, 0), r: 104 }); matte(s, 320, 220); const k = await teil('p25_wechselklappe'), f = await teil('p8b_fussplatte'); k.rotation.x = Math.PI; k.position.set(-14, 8, 0); f.rotation.x = Math.PI; f.position.set(78, 4, 0); s.g.add(k, f);
      const mag = (x, z, y0, d, h, a, c) => { const g = grp(zyl(V(0, 0, 0), V(0, h, 0), d, c, { metalness: .85, roughness: .2 })); g.position.set(x, y0, z); s.g.add(g); s.u.push(t => { g.position.y = y0 + 45 * (1 - lin(t, a, a + .7) ** 2); klar(g, r(t, a - .3, a)); }); };
      [[-20, -61.3], [20, -61.3], [37, -44.3], [37, 33.3], [-37, 33.3], [-37, -44.3]].forEach(([x, y], i) => mag(-14 + x, y, 1.02, 6, 2, .8 + .9 * i, 0xd3d8de)); mag(78 + 20, 24, .95, 5, 3, 6.8, 0xe0b53c); N(s, V(-14, 10, 76), 'P25, Unterseite nach oben'); N(s, V(78, 8, 42), 'P8b, Unterseite nach oben'); PF(s, V(-14, 12, 0), 'Magnet 6 × 2 fällt ohne Druck hinein', .8, 6.4); PF(s, V(78, 12, -40), 'Magnet 5 × 3', 6.8); N(s, V(26, 2, -88), 'Nur probieren und wieder herausnehmen'); return s; }
    const s = neu(8, { az: -58, el: 30, c: V(16, 14, 0), r: 118 }); matte(s, 340, 220); const a = await teil('p8a_lichtsaeule'), b = await teil('p9_kopfflansch'); a.rotation.z = -Math.PI / 2; a.position.set(-56, 22, -34); b.position.set(12, 0, 34); s.g.add(a, b);
    const lampe = (p, d) => { const g = grp(zyl(V(0, 0, 0), V(0, 14, 0), 15, 0x33373d), zyl(V(0, 14, 0), V(0, 50, 0), 10, 0x33373d)); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().negate()); g.position.copy(p); s.g.add(g); }, strahl = (p, q, d, a0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, 1, 20), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: .75 })); m.userData.pq = [p, q]; s.g.add(m); s.u.push(t => H.strecke(m, r(t, a0, a0 + 1.6))); };
    lampe(V(-66, 22, -34), V(1, 0, 0)); strahl(V(-66, 22, -34), V(112, 22, -34), 8.5, .8); lampe(V(15.5, 9.8, 86), V(0, 0, -1)); strahl(V(15.5, 9.8, 86), V(15.5, 9.8, 32), 1.8, 4); N(s, V(0, 50, -34), 'P8a: Kanal für den Acrylstab'); PF(s, V(84, 34, -34), 'Licht kommt durch', 2.2); N(s, V(12, 20, 20), 'P9'); PF(s, V(15.5, 18, 62), 'Schlauch-Anschluss: Loch muss frei sein', 4.4); return s;
  }

  // ------------------------------------------------------------ Luftweg auf dem Tisch
  async function luft(n) {
    const S = neu([5, 4.5, 6, 5, 5, 7, 5, 9, 6][n - 1], [null, { az: -90, el: 46, c: V(-114, 8, 10), r: 62 }, { az: -90, el: 48, c: V(-100, 8, 0), r: 72 }, { az: -90, el: 50, c: V(-84, 8, -22), r: 86 }, { az: -90, el: 50, c: V(-66, 8, -20), r: 116 }, { az: -90, el: 50, c: V(-48, 8, -16), r: 138 }][n] || { az: -84, el: 40, c: V(n > 7 ? 0 : 12, 30, 20), r: n > 7 ? 224 : 206 }), y = 13.45, KL = { transparent: true, opacity: .55, roughness: .15 }, SL = 0x9fd0ea; matte(S, 430, 290);
    const alt = m => n > m, T = (m, o, v = V(0, 34, 0), a = .4) => { if (n < m) return o; if (alt(m)) S.g.add(o); else gleit(S, o, v, a, a + 1.2); return o; }, hose = (m, P, a = 1.8) => { if (n < m) return; if (alt(m)) rohr(S.g, P, 6, SL, KL); else rohr(S.g, P, 6, SL, KL, a, a + 1.2, S); }, name = (m, p, t, a = 1) => { if (n >= m && (n < 7 || t !== 'Watte-Filter')) { N(S, p, t, alt(m) ? 0 : a); S.L[S.L.length - 1].weit = alt(m) && n >= 5 && !(n > 6 && m > 6); } };
    const p = await teil('pumpe'); p.rotation.y = Math.PI / 2; p.position.set(-130, 0, 0); T(1, p); name(1, V(-134, 32, 0), 'Pumpe'); const ein = V(-103.4, 6, 8); T(1, zyl(V(-104.6, 6, 8), V(-103.2, 6, 8), 3, 0x15171b)); const w = grp(); for (let i = 0; i < 14; i++) w.add(kugel(V(Math.sin(i * 2.4) * 4.5, Math.cos(i * 1.7) * 3.6, Math.sin(i * 1.1) * 4.5), 7, 0xffffff, { roughness: 1 })); w.position.set(-80, 7, 44); T(1, w, V(0, 30, 0), 2.6); hose(1, [ein, V(-94, 6, 10), V(-84, 6, 22), V(-80, 7, 42)], 1.6); name(1, V(-80, 18, 50), 'Watte-Filter', 3); if (n === 1) PF(S, V(-96, 14, 12), 'Eingang: kleines Loch am Rand', 1.4);
    const tst = (x, zr) => grp(zyl(V(x - 14, y, 0), V(x + 14, y, 0), 4.2, 0xf4f4f1), zyl(V(x - 5, y, 0), V(x + 5, y, 0), 6.4, 0xf4f4f1), zyl(V(x, y, 0), V(x, y, 14 * zr), 4.2, 0xf4f4f1), zyl(V(x, y, 0), V(x, y, 5 * zr), 6.4, 0xf4f4f1));
    hose(2, [V(-97, y, 0), V(-86, y, 0), V(-74, y, 0), V(-64, y, 0)], .4); T(2, tst(-54, -1), V(30, 26, 0), 1.8); name(2, V(-54, 24, 6), 'T-Stück 1', 2.6);
    const ventil = (len, k) => { const g = grp(zyl(V(-9, 0, 0), V(9, 0, 0), 9.5, 0x26282d), zyl(V(-20, 0, 0), V(20, 0, 0), 4.4, 0x26282d), zyl(V(0, 0, 0), V(0, 10, 0), 7, 0x26282d)), d = grp(zyl(V(0, 9.6, 0), V(0, 16, 0), 12, 0x7d8590), box(-.8, 16, -6, .8, 16.6, 0, 0xffffff)); g.add(d); g.userData.d = d; return g; };
    const ent = ventil(); ent.rotation.y = Math.PI / 2; ent.position.set(-54, y, -48); hose(3, [V(-54, y, -10), V(-54, y, -16), V(-54, y, -24), V(-54, y, -32)], .4); T(3, ent, V(0, 26, -20), 1.8); name(3, V(-22, 26, -50), 'Entlüftung (Regelventil 2)', 2.6); hose(3, [V(-54, y, -64), V(-54, y, -74), V(-54, 10, -92)], 3.2); name(3, V(-54, 14, -102), 'bläst ins Freie', 4.4);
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

  return {
    l8: [() => schneiden(W3.map(a => a[0]), 65, 'Kabel W3, 6 Adern in einem Mantel', GRAU), mantelAb, () => sensorLoeten(GRAU), () => sensorBruecken(GRAU), reedSzene, w3Fertig],
    l9: [() => schneiden(W2.map(a => a[0]), 85, '4 Litzen für W2'), () => stecker(W2, '', 'fertiger Stecker, 4-polig'), w2Pruefen, () => { const s = stecker(W2, 'W2', 'zu J2 auf der Platine'), t0 = s.T, o = s.upd.bind(s); s.T = 3; s.upd = t => o(Math.min(t0, t0 - 2.6 + t)); s.L = s.L.filter(l => l.text !== 'W2' && !/roter/.test(l.text)); PF(s, V(-61, 3, 22), 'W2', .8); N(s, V(-56, 2, 31), 'Klebeband mit der Nummer'); N(s, V(6, 2, 42), 'Schwarz ist hier LED −, nicht Masse'); return s; }],
    l10: [() => schneiden([GELB, ORANGE, SCHWARZ, GRUEN, ROT, SCHWARZ], 30, '3 Litzen für W6, 3 Litzen für W7'), () => stecker([[GELB, 'Gelb', 'WECHSEL'], [ORANGE, 'Orange', 'STOPP'], [SCHWARZ, 'Schwarz', 'Masse']], 'W6', 'W6: Stecker für J11'), () => stecker([[GRUEN, 'Grün', 'grünes Lämpchen +'], [ROT, 'Rot', 'rotes Lämpchen +'], [SCHWARZ, 'Schwarz', 'Masse']], 'W7', 'W7: Stecker für J12'), () => feld(1, 'taster'), () => feld(2, 'taster'), () => feld(2, 'lampe')],
    l11: [() => schneiden([BRAUN, WEISS], 95, 'W4: Braun und Weiß'), reedSzene, () => stecker([[BRAUN, 'Braun', '+5 V'], [WEISS, 'Weiß', 'Signal']], 'W4', 'W4: Stecker für J9'), () => schneiden([ROT, SCHWARZ], 35, 'W5: Rot und Schwarz'), pumpeLoeten, () => stecker([[ROT, 'Rot', '+12 V'], [SCHWARZ, 'Schwarz', 'Minus']], 'W5', 'W5: Stecker für J6')],
    l12: [() => schneiden(W8.map(a => a[0]), 20, '6 Adern für W8'), sdModul, sdStecker],
    l13: [() => schneiden(W3.slice(0, 4).map(a => a[0]), 90, 'Kabel W13, 4 Adern in einem Mantel', GRAU), () => sensorLoeten(GRAU), () => sensorBruecken(GRAU), () => stecker(W3.slice(0, 4).map(([f, b], i) => [f, b, ['3,3 V', 'Masse', 'SDA', 'SCL'][i]]), 'W13', 'W13: Stecker für J5')],
    d1: [1, 2, 3, 4].map(n => () => putzen(n)), m7: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => () => luft(n)),
  };
};
