/* 3D-Szenen für die Seite „Für Helena“ (26.12.2026): was gemessen wird und wie. Gezeigt in index.html#helena in einem Rahmen (bau3d.html?nur=1#helena-N).
   Achsen hier: X rechts von vorne gesehen, Y oben, Z nach vorne, mm. Modell-x zeigt nach links, also X = −x, Z = y. */
window.B3HELENA = (H, K, W) => {
  'use strict';
  const { V, r, stoff, neu, matte, klar, platte, lage, quader, modell } = H, { N, PF, zyl, box, lebend, grp, da } = K, { STAHL } = K.f, { schrift, ring, pfeil, LEISTE, flach } = W;
  const GELB = 0xffc72e, DUNKEL = 0x26282c, SV = { L: 146.87, T: 90.67, F: 14, H: 40.07 };
  const zahl = w => w.toFixed(1).replace('.', ',');
  const bild = (b, h, q, malen) => { const cv = document.createElement('canvas'); cv.width = b * q; cv.height = h * q; const c = cv.getContext('2d'); c.scale(q, q); malen(c); const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
  const tafel = (b, h, tx, p, n, oben) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshStandardMaterial({ map: tx, roughness: .6, transparent: true })), u = oben.clone(); lage(m, u.clone().cross(n), u, n, p); return m; };
  /** gerundeter Quader, Mitte im Ursprung; q = Eckenradius in der xy-Ebene */
  function rund(b, h, t, q, f, o) { const s = new THREE.Shape(), x = b / 2, y = h / 2; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.absarc(x - q, -y + q, q, -Math.PI / 2, 0); s.lineTo(x, y - q); s.absarc(x - q, y - q, q, 0, Math.PI / 2); s.lineTo(-x + q, y); s.absarc(-x + q, y - q, q, Math.PI / 2, Math.PI); s.lineTo(-x, -y + q); s.absarc(-x + q, -y + q, q, Math.PI, Math.PI * 1.5);
    const e = Math.min(.6, t / 4), g = new THREE.ExtrudeGeometry(s, { depth: t - 2 * e, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelOffset: -e, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -t / 2 + e); const m = new THREE.Mesh(g, stoff(f, o)); m.castShadow = m.receiveShadow = true; return m; }
  const vieleck = (P, t, f, o) => { const s = new THREE.Shape(); P.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(s, { depth: t - .6, bevelEnabled: true, bevelSize: .3, bevelThickness: .3, bevelOffset: -.3, bevelSegments: 2 }); g.translate(0, 0, -t / 2 + .3); const m = new THREE.Mesh(g, stoff(f, o)); m.castShadow = m.receiveShadow = true; return m; };
  /** Körper aus gerundeten Rechtecken [y, Breite, Tiefe, Radius] übereinander */
  function haut(L, f, o, zu = true) {
    const E = 12, ri = ([y, b, t, q]) => { const P = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= E; i++) { const a = (a0 + i / E) * Math.PI / 2; P.push([sx * (b / 2 - q) + q * Math.cos(a), y, sz * (t / 2 - q) + q * Math.sin(a)]); } return P; }, p = [], ix = [];
    for (let k = 0; k < L.length - 1; k++) { const A = ri(L[k]), B = ri(L[k + 1]), n = A.length, o0 = p.length / 3; [...A, ...B].forEach(q => p.push(...q)); for (let i = 0; i < n; i++) { const j = (i + 1) % n; ix.push(o0 + i, o0 + n + i, o0 + j, o0 + j, o0 + n + i, o0 + n + j); } }
    if (zu) for (const [q, um] of [[L[0], 1], [L[L.length - 1], 0]]) { const A = ri(q), o0 = p.length / 3; p.push(0, q[0], 0); A.forEach(x => p.push(...x)); for (let i = 0; i < A.length; i++) { const a = o0 + 1 + i, b = o0 + 1 + (i + 1) % A.length; um ? ix.push(o0, a, b) : ix.push(o0, b, a); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new THREE.Mesh(g, stoff(f, o)); m.castShadow = m.receiveShadow = true; return m;
  }
  /** SpectroVis Plus nach Joshis Fotos: unten schmaler, breiteste Stelle an der Fuge, oben wieder etwas schmaler. Schacht hinten rechts, USB an der rechten Seite */
  function spectro() {
    const { L, T, F, H: h } = SV, g = new THREE.Group(), k = { roughness: .55 };
    g.add(haut([[1.4, L - 6.2, T - 6.2, 5], [2.4, L - 5, T - 5, 6], [F - .5, L - .3, T - .3, 7]], DUNKEL, k), haut([[F - .5, L - 1.4, T - 1.4, 6.5], [F + .5, L - 1.4, T - 1.4, 6.5]], 0x0b0c0e, k, false), haut([[F + .5, L - .1, T - .1, 7], [h - 3.2, L - 3.6, T - 3.6, 7], [h - 1.2, L - 4.6, T - 4.6, 7], [h - .2, L - 7, T - 7, 6.4]], DUNKEL, k));
    for (const [x, z] of [[-62, -34], [62, -34], [-62, 34], [62, 34]]) g.add(zyl(V(x, 0, z), V(x, 1.6, z), 9, 0x3b3e44));
    const b = 132, t = 76, tx = bild(b, t, 8, c => { c.fillStyle = '#55524c'; c.fillRect(0, 0, b, t); c.fillStyle = '#f4f4f1'; c.beginPath(); c.moveTo(16, 42); c.lineTo(16, 24); c.bezierCurveTo(22, 24, 24, 38, 36, 38); c.bezierCurveTo(48, 38, 50, 33, 58, 33); c.bezierCurveTo(66, 33, 70, 40, 98, 41); c.lineTo(98, 42); c.fill(); c.fillRect(14, 20, .5, 38); c.font = '700 11px "IBM Plex Sans",Arial,sans-serif'; c.fillText('SpectroVis', 17, 57); c.font = '300 11px "IBM Plex Sans",Arial,sans-serif'; c.fillText('Plus', 78, 57); c.font = '400 3.6px "IBM Plex Sans",Arial,sans-serif'; c.fillText('Spectrophotometer + Fluorometer', 46, 64);
      c.fillStyle = '#17181a'; c.fillRect(33.1 + b / 2 - 7.7, -17.6 + t / 2 - 7.7, 15.4, 15.4); for (const [dx, dy] of [[0, -12], [0, 12], [12, 0]]) { c.fillStyle = '#f4f4f1'; c.beginPath(); c.arc(33.1 + b / 2 + dx, -17.6 + t / 2 + dy, 1.2, 0, 7); c.fill(); } });
    g.add(tafel(b, t, tx, V(0, h + .02, 0), V(0, 1, 0), V(0, 0, -1)));
    const s = 6.5, q = 7.7; for (const [x0, z0, x1, z1] of [[-q, -q, q, -s], [-q, s, q, q], [-q, -s, -s, s], [s, -s, q, s]]) g.add(box(33.1 + x0, h - .6, -17.6 + z0, 33.1 + x1, h + .7, -17.6 + z1, 0x3a3d43));
g.add(box(L / 2 - 2, 11.6, 12.6 - 5.4, L / 2 - .1, 18.4, 12.6 + 5.4, 0x15171a), box(L / 2 - 1.5, 12.8, 12.6 - 4, L / 2 + .15, 17.2, 12.6 + 4, 0xb9c0c8, STAHL), box(L / 2 - 1.2, 13.4, 12.6 - 3.3, L / 2 + .3, 16.6, 12.6 + 3.3, 0x0c0d0f)); return g;
  }
  /** leuchtender Streifen rund um das Gerät, z. B. an der Fuge */
  function streifen(s, y, h, L, T, q, a = 0, b = 1e9) { const m = haut([[y - h / 2, L, T, q], [y + h / 2, L, T, q]], GELB, {}, false); m.material = new THREE.MeshBasicMaterial({ color: GELB, side: THREE.DoubleSide, transparent: true }); m.castShadow = false; s.u.push(t => { m.visible = t >= a && t <= b; m.material.opacity = .72 + .28 * Math.sin(t * 5); }); return m; }
  /** digitaler Messschieber: misst entlang x (0 = feste Backe), Backen zeigen nach −y, Anzeige zeigt nach +z */
  function schieber(s, wert, text) {
    const g = new THREE.Group(), S = { metalness: .75, roughness: .32 }, f = 0xc4cad1, b = new THREE.Group(), cv = document.createElement('canvas'); cv.width = 380; cv.height = 140; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.anisotropy = 8;
    g.add(vieleck([[-16, 0], [212, 0], [212, 16], [-16, 16]], 3.6, f, S), vieleck([[-16, 14], [-16, -11], [-9, -22], [-3.6, -40], [0, -40], [0, 14]], 3.6, f, S), vieleck([[-13, 14], [-1.5, 14], [-1.5, 31], [-3.4, 31]], 3, f, S));
    g.add(tafel(200, 14, bild(200, 14, 8, q => { q.fillStyle = '#2a2d32'; for (let i = 0; i <= 196; i++) q.fillRect(1 + i - .09, 0, .18, i % 10 ? i % 5 ? 2.6 : 3.8 : 5); q.font = '600 4.4px Arial'; q.textAlign = 'center'; for (let i = 0; i <= 190; i += 10) q.fillText(i, 1 + i, 9.6); }), V(99, 8, 1.86), V(0, 0, 1), V(0, 1, 0)));
    b.add(vieleck([[0, 14], [0, -40], [3.6, -40], [9, -22], [16, -11], [16, 14]], 3.6, f, S), vieleck([[1.5, 14], [13, 14], [3.4, 31], [1.5, 31]], 3, f, S)); const k = rund(66, 29, 10, 3.5, 0x2b2e34, { roughness: .5 }); k.position.set(35, 8.5, .6); b.add(k);
    const di = new THREE.Mesh(new THREE.PlaneGeometry(42, 15.5), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); di.position.set(28, 11.5, 5.72); b.add(di); for (const [x, q] of [[13, 0x3f7fd0], [28, 0x8b929b], [43, 0xd5373a]]) { const m = rund(8, 3.6, 1.4, 1.6, q); m.position.set(x, -1.4, 5.9); b.add(m); }
    const ra = zyl(V(58, -6.5, -2.4), V(58, -6.5, 3), 9, 0xaeb5bd, STAHL), st = box(100, 6.6, -.8, 211, 9.4, .8, 0xaeb5bd, STAHL); b.add(ra); g.add(b, st); let alt = null;
    s.u.push(t => { const w = wert(t); b.position.x = w; st.position.x = 155.5 + w; ra.rotation.y = w * .3; const z = text(w, t); if (z !== alt) { alt = z; c.fillStyle = '#cddac6'; c.fillRect(0, 0, 380, 140); c.fillStyle = '#14171a'; c.font = '700 ' + (z.length > 7 ? 58 : 84) + 'px "IBM Plex Sans",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(z, 190, 74); tx.needsUpdate = true; } });
    return g;
  }
  const dein = ab => (w, t) => t >= ab ? 'dein Wert' : zahl(w);
  /** Stahllineal, steht auf y = 0, Skala zeigt nach +z */
  function lineal(l = 90, b = 24) { const g = grp(box(-b / 2, 0, -.5, b / 2, l, .5, 0xd3d8de, { metalness: .5, roughness: .4 })); g.add(tafel(b, l, bild(b, l, 10, q => { q.fillStyle = '#16181c'; for (let i = 0; i <= l; i++) q.fillRect(0, l - i - .1, i % 10 ? i % 5 ? 4.6 : 6.6 : 9, .2); q.font = '700 5px Arial'; q.textBaseline = 'middle'; for (let i = 10; i < l; i += 10) q.fillText(i / 10, 11, l - i); q.font = '600 3.4px Arial'; q.fillText('cm', 17, 5); }), V(0, l / 2, .55), V(0, 0, 1), V(0, 1, 0))); return g; }
  /** USB-Stecker mit Kabel: Griff beginnt im Ursprung, Metall zeigt nach −z, Kabel nach +z */
  function stecker() { const g = new THREE.Group(), k = rund(12, 12, 24, 2.4, 0x2a2d33, { roughness: .6 }); k.position.z = 12; g.add(k, box(-3.4, -1.5, -7, 3.4, 1.5, .5, 0xc4cad1, STAHL), box(-2.6, -.8, -7.1, 2.6, .8, -6.9, 0x17191c)); for (const z of [8, 11, 14, 17]) g.add(box(-5.2, 5.9, z, 5.2, 6.35, z + 1.2, 0x3d4149)); g.add(zyl(V(0, 0, 23.8), V(0, 0, 32), 7, 0x1f2126, {}, 5.4)); return g; }
  const tisch = s => { matte(s, 460, 320); };
  /** Punkt am unteren Bildrand für die Schritt-Zeile */
  const unten = s => { const { az, el, c, r: q } = s.sicht, a = az * Math.PI / 180, e = el * Math.PI / 180; return c.clone().sub(V(-Math.sin(e) * Math.cos(a), Math.cos(e), Math.sin(e) * Math.sin(a)).multiplyScalar(q * .8)); };

  // ---------------------------------------------------------------- 1. Übersicht: So sitzt der Rahmen
  async function rahmen() {
    const s = neu(12.5, { az: -58, el: 40, c: V(4, 14, 4), r: 118, b: 128 }), al = { metalness: .35, roughness: .5 }, ki = 0xc6ccd4, eck = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
    s.g.add(box(-113, -3, -85.5, 113, 0, 85.5, ki, al), box(-113, 0, -85.5, 113, 34, -82.5, ki, al), box(-113, 0, -82.5, -110, 34, 85.5, ki, al), box(110, 0, -82.5, 113, 34, 85.5, ki, al)); for (const x of [-105, 105]) s.g.add(box(x - 5, 0, -82.5, x + 5, 34, -72.5, 0xd9dee4, al));
    const S = [[-60, -48.98], [60, -48.98], [-50, 48.98], [50, 48.98], [-77.1, 0], [77.1, 0]], a = 74, b = 46, o = 4.5, um = [[-a, -b], [-50 - o, -b], [-50 - o, -b - 7], [-50 + o, -b - 7], [-50 + o, -b], [50 - o, -b], [50 - o, -b - 7], [50 + o, -b - 7], [50 + o, -b], [a, -b], [a, -o], [a + 7.5, -o], [a + 7.5, o], [a, o], [a, b], [60 + o, b], [60 + o, b + 7], [60 - o, b + 7], [60 - o, b], [-60 + o, b], [-60 + o, b + 7], [-60 - o, b + 7], [-60 - o, b], [-a, b], [-a, o], [-a - 7.5, o], [-a - 7.5, -o], [-a, -o]];      // b nach hinten
    s.g.add(flach(platte(eck(-109, -81.5, 109, 81.5), [um, eck(-103, -50.4, -81.3, -28.9), eck(-103, 7.7, -80.7, 29.8), eck(-102, 41.6, -80, 63.2)], [[.5, 0x2f3238, { roughness: .95 }]])));
    for (const [x, z] of S) { const m = new THREE.Mesh(new THREE.CylinderGeometry(3.175, 3.175, 5, 6), stoff(0xc9a13a, STAHL)); m.position.set(x, 2.5, z); m.castShadow = true; s.g.add(m, zyl(V(x, 5, z), V(x, 7, z), 3, 0xaeb5bd, STAHL)); }
    s.g.add(box(25.6, .5, 48.7, 40.6, 2, 63.5, 0x8d97a5), box(25.6, 2, 48.7, 27.2, 24, 63.5, 0x8d97a5), box(39, 2, 48.7, 40.6, 24, 63.5, 0x8d97a5));
    const R = (await modell('anleitung/rahmen.glb')).clone(true); R.scale.setScalar(1000); R.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setHex(0x2f7fe0); m.castShadow = m.receiveShadow = true; } }); const Rg = grp(R); s.g.add(Rg); s.u.push(t => { Rg.position.y = .5 + 62 * (1 - r(t, 1, 3)); });
    const G = spectro(); s.g.add(G); s.u.push(t => { G.position.y = 1 + 105 * (1 - r(t, 5, 7.4)); klar(G, r(t, 4.6, 5)); });
    const P = grp(stecker()); P.children[0].rotation.y = Math.PI / 2; s.g.add(P); const px = t => 73.6 + 30 * (1 - r(t, 8.6, 10)); s.u.push(t => { P.position.set(px(t), 16, 12.6); klar(P, r(t, 8.2, 8.6)); }); const ka = lebend(s, t => { const x = px(t); return [V(x + 31, 16, 12.6), V(x + 36, 18, 6), V(x + 34, 28, -20), V(92, 48, -58), V(60, 62, -80)]; }, 4.8, 0x1f2126); s.u.push(t => klar(ka, r(t, 8.2, 8.6)));
    PF(s, V(-60, 20, 60), 'sechs Schrauben in der Box', .2, 1.6); LEISTE(s, unten(s), ['1. Der Rahmen kommt über die sechs Schrauben', .4, 4.4], ['2. Das SpectroVis wird hineingelegt', 4.42, 8], ['3. Rechts ist Platz für den USB-Stecker', 8.02]); N(s, V(-86, 26, 30), 'Rahmen', 1.2, 3); N(s, V(33, 32, 64), 'Platz für Halter P12', 3.1, 4.9); N(s, V(92, 30, 34), 'Lücke für den Stecker', 8.1); N(s, V(0, 26, -60), 'Mulde zum Herausheben', 3.1, 4.9); return s;
  }

  // ---------------------------------------------------------------- 2. bis 4. Länge, Tiefe, Länge oben
  const quer = (g, x, y, z) => lage(g, V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), V(x, y, z)), laengs = (g, x, y, z) => lage(g, V(0, 0, 1), V(0, 1, 0), V(-1, 0, 0), V(x, y, z));
  function mitSchieber(s, w0, yBacke, wie, weg, z = 16) {      // Messschieber kommt von oben, schließt sich, Backe steht am Gerät
    const wert = t => w0 + 24 * (1 - r(t, 2.6, 4.2)) + (t > 4.2 ? 0 : 0), g = schieber(s, wert, dein(4.5)), h = t => 62 * (1 - r(t, .8, 2.4)); s.g.add(g); s.u.push(t => { const v = wert(t); wie(g, 0, 0, 0); g.position.copy(weg(-v / 2, yBacke + 40 + h(t), z)); klar(g, r(t, .3, .8)); }); return g;
  }
  function laenge() {
    const s = neu(8, { az: -84, el: 15, c: V(30, 34, 0), r: 94, b: 130 }); tisch(s); s.g.add(spectro(), streifen(s, SV.F, 1.5, SV.L + .5, SV.T + .5, 7)); mitSchieber(s, SV.L, 8, quer, (a, y, z) => V(a, y, z));
    PF(s, V(-30, 8, 54), 'breiteste Stelle: die Fuge rundherum', .2, 3); for (const x of [-1, 1]) pfeil(s, V(x * 92, SV.F, 16), V(x * 78, SV.F, 16), 4.4, 1e9, 2); LEISTE(s, unten(s), ['1. Backen links und rechts über das Gerät schieben', .3, 2.6], ['2. Leicht zuschieben, bis beide anliegen', 2.62, 4.5], ['3. Ablesen und eintragen', 4.52]); return s;
  }
  function tiefe() {
    const s = neu(8, { az: -158, el: 17, c: V(0, 32, 34), r: 90, b: 112 }); tisch(s); s.g.add(spectro(), streifen(s, SV.F, 1.5, SV.L + .5, SV.T + .5, 7)); mitSchieber(s, SV.T, 8, laengs, (a, y, x) => V(-x, y, a), 26);
    N(s, V(-40, 46, 42), 'vorne', 0, 2.6); N(s, V(-40, 46, -42), 'hinten', 0, 2.6); for (const z of [-1, 1]) pfeil(s, V(-26, SV.F, z * 64), V(-26, SV.F, z * 49.5), 4.4, 1e9, 2); LEISTE(s, unten(s), ['1. Jetzt von vorne nach hinten messen', .3, 2.6], ['2. Wieder an der Fuge, leicht zuschieben', 2.62, 4.5], ['3. Ablesen und eintragen', 4.52]); return s;
  }
  function oben() {
    const s = neu(8, { az: -84, el: 11, c: V(30, 46, 0), r: 94, b: 130 }), w = SV.L - 3.9; tisch(s); s.g.add(spectro(), streifen(s, 37, 4.6, SV.L - 3, SV.T - 3, 7)); mitSchieber(s, w, 34.5, quer, (a, y, z) => V(a, y, z));
    PF(s, V(-26, 28, 50), 'nur die obersten 5 mm', .2, 3); N(s, V(-30, 8, 54), 'nicht unten an der Fuge', 3, 8); for (const x of [-1, 1]) pfeil(s, V(x * 90, 37, 16), V(x * 75.5, 37, 16), 4.4, 1e9, 2); LEISTE(s, unten(s), ['1. Nur mit den Spitzen der Backen oben anfassen', .3, 2.6], ['2. Leicht zuschieben, bis beide anliegen', 2.62, 4.5], ['3. Ablesen und eintragen', 4.52]); return s;
  }
  // ---------------------------------------------------------------- 5. Höhe der Fuge
  function fuge() {
    const s = neu(8.5, { az: -76, el: 7, c: V(-34, 21, 44), r: 34, b: 46 }); tisch(s); s.g.add(spectro(), streifen(s, SV.F, 1, SV.L + .4, SV.T + .4, 7)); const l = grp(lineal(80)); s.g.add(l); s.u.push(t => { l.position.set(-34 + 26 * (1 - r(t, .6, 2.2)), 34 * (1 - r(t, .6, 2.2)), 47); klar(l, r(t, .2, .6)); });
    const st = box(-47, SV.F - .22, 47.7, -21, SV.F + .22, 48.1, 0xe5383b); st.material = new THREE.MeshBasicMaterial({ color: 0xe5383b }); s.g.add(st); s.u.push(t => { st.visible = t > 4.4; }); pfeil(s, V(-62, 0, 48), V(-62, SV.F, 48), 4.4, 1e9, 1.5, 0xe5383b);
    N(s, V(-4, 14, 46), 'Fuge'); PF(s, V(-34, -3, 50), 'die 0 muss auf dem Tisch stehen', 2.4, 4.4); PF(s, V(-12, 22, 50), 'hier ablesen', 4.6); LEISTE(s, unten(s), ['1. Lineal senkrecht vor das Gerät stellen', .3, 2.4], ['2. Mit den Augen auf die Höhe der Fuge gehen', 4.42, 6.4], ['3. Höhe der Fuge ablesen', 6.42]); return s;
  }
  // ---------------------------------------------------------------- 6. USB-Stecker, 7. Kabel
  const liegt = (g, w, z) => lage(g, V(1, 0, 0), V(0, 0, -1), V(0, 1, 0), V(-w / 2, 0, z));
  function usb() {
    const s = neu(11, { az: -90, el: 50, c: V(20, 4, 8), r: 46, b: 56 }); tisch(s); const P = grp(stecker()), y = 9; P.position.set(0, y, 8); s.g.add(P); s.u.push(t => { P.rotation.z = Math.PI / 2 * r(t, 5.4, 6.4); }); lebend(s, () => [V(0, y, 39), V(0, y - 2, 52), V(-14, 3, 72), V(-60, 3, 96), V(-120, 3, 90)], 4.8, 0x1f2126);
    const w = t => 12 + 9 * (1 - r(t, 1, 2.6)) + 9 * r(t, 4.6, 5.3) * (1 - r(t, 6.8, 8)), g = schieber(s, w, (v, t) => t > 2.8 && t < 4.6 || t > 8.2 ? 'dein Wert' : zahl(v)); s.g.add(g); s.u.push(t => { liegt(g, w(t), -13); g.position.y = y; });
    PF(s, V(-24, 14, 30), 'nur den Griff messen', .2, 2.8); N(s, V(-20, 12, 2), 'nicht das Metall', .2, 2.8); PF(s, V(0, 20, 22), 'Breite', 2.8, 4.6); PF(s, V(0, 20, 22), 'Höhe', 8.2); LEISTE(s, unten(s), ['1. Breite vom Griff messen', .3, 4.8], ['2. Stecker zur Seite kippen', 4.82, 6.8], ['3. Höhe vom Griff messen', 6.82]); return s;
  }
  function kabel() {
    const s = neu(7, { az: -76, el: 24, c: V(22, 25, 6), r: 46, b: 60 }); tisch(s); lebend(s, () => [V(-90, 2.5, 78), V(-34, 2.5, 60), V(-4, 2.5, 34), V(0, 2.5, 12), V(0, 2.5, -10), V(8, 2.5, -50), V(50, 2.5, -100)], 4.8, 0x1f2126); const h = t => 34 * (1 - r(t, .5, 1.7)), w = t => 4.8 + 10 * (1 - r(t, 1.9, 3)), g = schieber(s, w, dein(3.2)); s.g.add(g); s.u.push(t => { quer(g, -w(t) / 2, 40.6 + h(t), 4); klar(g, r(t, .2, .6)); });
    N(s, V(12, 1, 40), 'USB-Kabel vom SpectroVis'); PF(s, V(-20, 14, 8), 'nicht zusammendrücken', 2, 4.4); LEISTE(s, unten(s), ['1. Mitten am Kabel messen, nicht am Stecker', .3, 3.2], ['2. Ablesen und eintragen', 3.22]); return s;
  }
  // ---------------------------------------------------------------- 8. Foto von der Seite
  function foto() {
    const s = neu(8, { az: -48, el: 22, c: V(86, 30, 10), r: 100, b: 126 }); tisch(s); const G = spectro(); s.g.add(G); const l = grp(lineal(70)); lage(l, V(0, 0, -1), V(0, 1, 0), V(1, 0, 0), V(76, 0, 62)); s.g.add(l);
    const tx = bild(150, 72, 8, c => { c.fillStyle = '#e8e4da'; c.fillRect(0, 0, 150, 72); c.fillStyle = '#3d6e62'; c.fillRect(0, 56, 150, 16); c.fillStyle = '#2b2d32'; const m = 84, q = 1.0, y = v => 56 - v * q; c.beginPath(); [[-42.2, 1], [-45.3, 14], [-43.4, 38], [-42, 40], [42, 40], [43.4, 38], [45.3, 14], [42.2, 1]].forEach(([x, v], i) => i ? c.lineTo(m + x * q, y(v)) : c.moveTo(m + x * q, y(v))); c.fill(); c.fillStyle = '#0c0d0f'; c.fillRect(m - 45, y(14) - .5, 90, 1); c.fillStyle = '#b9c0c8'; c.fillRect(m - 12.6 - 4, y(17.2), 8, 4.4); c.fillStyle = '#0c0d0f'; c.fillRect(m - 12.6 - 3.3, y(16.6), 6.6, 3.2); c.fillStyle = '#d3d8de'; c.fillRect(m - 74, y(66), 24, 66); c.fillStyle = '#16181c'; for (let i = 0; i < 66; i += 2) c.fillRect(m - 74, y(i) - .2, i % 10 ? 5 : 9, .4); });
    const h = new THREE.Group(), k = rund(158, 78, 8.4, 9, 0x1b1d21, { roughness: .4 }); h.add(k, tafel(148, 70, tx, V(0, 0, 4.4), V(0, 0, 1), V(0, 1, 0))); h.scale.setScalar(.62); const ho = grp(h); s.g.add(ho); h.quaternion.setFromUnitVectors(V(0, 0, 1), V(1, 0, 0)); s.u.push(t => { const w = 1 - r(t, 1, 3.2); ho.position.set(182, 27 + 60 * w, 6); h.rotation.set(0, Math.PI / 2, -.5 * w); });
    const bl = new THREE.Mesh(new THREE.PlaneGeometry(148, 70), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); bl.position.z = 4.6; h.add(bl); s.u.push(t => { bl.material.opacity = t > 4.6 && t < 5.4 ? 1 - r(t, 4.7, 5.4) : 0; bl.visible = bl.material.opacity > .01; });
    N(s, V(90, 6, -14), 'USB-Buchse', .2, 3); N(s, V(76, 76, 62), 'Lineal steht daneben'); PF(s, V(176, 66, 6), 'Handy ganz tief halten', 3.2); LEISTE(s, unten(s), ['1. Lineal neben die Seite mit der USB-Buchse stellen', .3, 3], ['2. Handy tief halten, gerade von der Seite', 3.02, 5.2], ['3. Foto an Joshi schicken', 5.22]); return s;
  }
  // ---------------------------------------------------------------- 9. Acrylstab und Luftröhrchen, 10. BME280
  function stab() {
    const s = neu(12, { az: -64, el: 27, c: V(20, 22, 4), r: 62, b: 78 }); tisch(s); const GL = { transparent: true, opacity: .66, roughness: .06, metalness: 0 }, a = box(-5, 0, -50, 5, 10, 50, 0x8fd0ee, GL); a.userData.o = .66; const kl = new THREE.LineSegments(new THREE.EdgesGeometry(a.geometry), new THREE.LineBasicMaterial({ color: 0x2b6f92, transparent: true })); kl.position.copy(a.position); const A = grp(a, kl); s.g.add(A); const ro = grp(zyl(V(0, 1.05, -48), V(0, 1.05, 48), 2.05, 0x24272d)); s.g.add(ro); s.u.push(t => { klar(A, 1 - r(t, 8, 8.5)); klar(ro, r(t, 8.4, 8.9)); });
    const Z = [-42, 0, 42], n = t => Math.min(2, Math.max(0, Math.floor((t - .4) / 2.5))), q = t => (t - .4) - n(t) * 2.5, zu = t => t > 8 ? r(t, 9.6, 10.4) : r(q(t), .6, 1.1) * (1 - r(q(t), 1.8, 2)), w = t => (t > 8.2 ? 2.05 : 10) + 7 * (1 - zu(t)), g = schieber(s, w, (v, t) => zu(t) > .98 ? 'dein Wert' : zahl(v)); s.g.add(g);
    s.u.push(t => { const i = n(t), h = t > 8 ? 26 * (1 - r(t, 8.7, 9.5)) : 20 * (1 - r(q(t), .1, .55)) + 20 * r(q(t), 2, 2.45), z = t > 8 ? 0 : Z[i]; quer(g, -w(t) / 2, 40.5 + h, z); });
    N(s, V(-12, 14, 50), 'Acrylstab', 0, 8); N(s, V(-14, 8, 44), 'dünnes Luftröhrchen', 8.8); LEISTE(s, unten(s), ['1. An beiden Enden und in der Mitte messen', .3, 5.4], ['2. Den größten Wert eintragen', 5.42, 8.2], ['3. Das dünne Luftröhrchen genauso', 8.22]); return s;
  }
  function bme() {
    const s = neu(13, { az: -90, el: 50, c: V(20, 3, 2), r: 42, b: 54 }), L = 15.5, B = 11.5, D = 2.15; tisch(s); const p = new THREE.Group(), k = rund(L, B, 1.2, .8, 0x4b2f8f, { roughness: .5 }); k.rotation.x = -Math.PI / 2; p.add(k); for (let i = 0; i < 4; i++) p.add(zyl(V(-3.81 + i * 2.54, -.64, B / 2 - 1.9), V(-3.81 + i * 2.54, .66, B / 2 - 1.9), 1.9, 0xd9b04a, STAHL), zyl(V(-3.81 + i * 2.54, -.7, B / 2 - 1.9), V(-3.81 + i * 2.54, .72, B / 2 - 1.9), 1, 0x1a1c20));
    p.add(box(-1.3, .6, -3.6, 1.2, 1.55, -1.1, 0xc9ced4, STAHL), zyl(V(.6, 1.5, -1.7), V(.6, 1.6, -1.7), .4, 0x222222), box(3, .6, -3.4, 4.6, 1.1, -2.6, 0x24262b), box(-4.6, .6, -3.4, -3.2, 1.1, -2.6, 0xc8a56a)); p.add(schrift('VIN GND SCL SDA', 10.4, 1.5, V(0, .64, 1.3), {})); const q = grp(p); s.g.add(q);
    s.u.push(t => { p.rotation.set(0, 0, 0); const a = r(t, 3.8, 4.8), b = r(t, 7.8, 8.8); q.rotation.set(0, -Math.PI / 2 * a, 0); p.rotation.x = -Math.PI / 2 * b; q.position.set(-.475 * b, 4 + 3.4 * b, 0); });
    const w0 = t => t < 4.2 ? L : t < 8.2 ? B : D, w = t => w0(t) + 9 * Math.max(1 - r(t, .8, 2), t < 4.2 ? r(t, 3.2, 3.8) : 0, t >= 4.2 && t < 8.2 ? Math.max(1 - r(t, 5, 6), r(t, 7.2, 7.8)) : 0, t >= 8.2 ? 1 - r(t, 9, 10) : 0), g = schieber(s, w, (v, t) => v - w0(t) < .05 ? 'dein Wert' : zahl(v)); s.g.add(g); s.u.push(t => { liegt(g, w(t), -30); g.position.y = 5; });
    PF(s, V(-22, 10, 16), 'nur die Platine, keine Stifte', .2, 2); PF(s, V(0, 12, 20), 'Länge', 2, 3.6); PF(s, V(0, 12, 20), 'Breite', 6, 7.6); PF(s, V(0, 14, 20), 'Dicke mit dem Chip', 10); LEISTE(s, unten(s), ['1. Lange Seite', .3, 3.9], ['2. Kurze Seite', 3.92, 7.9], ['3. Dicke, dort wo der Chip sitzt', 7.92, 11], ['4. Von beiden Seiten ein Foto machen', 11.02]); return s;
  }
  return { hRahmen: rahmen, hLaenge: laenge, hTiefe: tiefe, hOben: oben, hFuge: fuge, hUsb: usb, hKabel: kabel, hFoto: foto, hStab: stab, hBme: bme };
};
