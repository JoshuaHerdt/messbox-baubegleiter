/* Messbox Baubegleiter – 3D-Animationen der Bauschritte und Lötanleitung.
   Wird von app.js über window.MBX benutzt. three.js r147 kommt nur, wenn eine 3D-Ansicht geöffnet wird. */
(function () {
  'use strict';
  const D = window.DATEN;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BEWEGUNG = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ================================================================ 3D
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.147.0/';
  let laden = null, R = null;
  const skript = src => new Promise((ok, f) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = f; document.head.append(s); });
  function vorbereiten() {
    if (laden) return laden;
    laden = (async () => {
      if (!window.THREE) { await skript(CDN + 'build/three.min.js'); await skript(CDN + 'examples/js/controls/OrbitControls.js'); await skript(CDN + 'examples/js/utils/BufferGeometryUtils.js'); }
      const [man, bin] = await Promise.all([fetch('3d/manifest.json').then(r => r.json()), fetch('3d/geo.bin').then(r => r.arrayBuffer())]);
      const T = window.THREE, P16 = new Int16Array(bin, 0, man.pbytes / 2), I32 = new Uint32Array(bin, man.pbytes);
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding;
      const scene = new T.Scene();
      scene.add(new T.HemisphereLight(0xffffff, 0x7d828c, 0.75));
      const sonne = new T.DirectionalLight(0xffffff, 0.85); sonne.position.set(260, 420, 640); scene.add(sonne);
      const licht2 = new T.DirectionalLight(0xffffff, 0.35); licht2.position.set(-400, -200, 300); scene.add(licht2);
      const cam = new T.PerspectiveCamera(30, 1, 2, 9000); cam.up.set(0, 0, 1);
      const ctl = new T.OrbitControls(cam, renderer.domElement); ctl.enableDamping = true; ctl.dampingFactor = .08;
      const teile = {};
      man.teile.forEach(t => {
        const pos = new Float32Array(t.vn * 3);
        for (let i = 0; i < t.vn * 3; i++) pos[i] = P16[t.vo * 3 + i] * man.q;
        let g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(pos, 3));
        g.setIndex(new T.BufferAttribute(I32.slice(t.io, t.io + t.ino), 1));
        g.computeBoundingBox();
        const bb = g.boundingBox.clone();
        try { g = T.BufferGeometryUtils.toCreasedNormals(g, Math.PI / 6); } catch (e) { g = g.toNonIndexed(); g.computeVertexNormals(); }
        const c = t.c || [120, 120, 120];
        const farbe = new T.Color(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear();
        const mat = new T.MeshStandardMaterial({ color: farbe, roughness: t.k[0] === 'A' ? .4 : .62, metalness: t.k[0] === 'A' && !t.k.startsWith('A05') ? .45 : .05, side: T.DoubleSide });
        const m = new T.Mesh(g, mat); m.visible = false; scene.add(m);
        teile[t.k] = { mesh: m, bb, mitte: bb.getCenter(new T.Vector3()), farbe };
      });
      R = { T, renderer, scene, cam, ctl, teile, aktiv: null };
      (function schleife(zeit) { requestAnimationFrame(schleife); if (R.aktiv && document.body.contains(renderer.domElement)) R.aktiv(zeit || 0); })();
      return R;
    })();
    return laden;
  }

  const MONTAGE = ['kammer', 'elektronik', 'lichtweg', 'ende'];
  function kontextVon(s) {
    if (s.abschnitt === 'betrieb') return new Set(Object.keys(R.teile));
    if (!MONTAGE.includes(s.abschnitt)) return new Set();
    const k = new Set();
    for (const x of D.schritte) { if (x.nr >= s.nr) break; if (MONTAGE.includes(x.abschnitt)) x.d3.forEach(t => k.add(t)); }
    return k;
  }
  const IN_KAMMER = v => Math.abs(v.x) < 113 && Math.abs(v.y) < 86 && v.z > -3 && v.z < 146;
  const glatt = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

  async function zeigen(box, s, akzentHex) {
    box.innerHTML = '<div class="d3-laden">3D-Ansicht lädt …</div>';
    try { await vorbereiten(); } catch (e) { box.innerHTML = '<div class="d3-laden">3D-Ansicht konnte nicht geladen werden (Internet?). Das Bild darunter zeigt den Schritt.</div>'; return; }
    const { T, renderer, scene, cam, ctl, teile } = R;
    box.innerHTML = '';
    box.append(renderer.domElement);
    const leiste = document.createElement('div'); leiste.className = 'd3-leiste';
    leiste.innerHTML = '<button type="button" data-d3="pause" aria-label="Animation anhalten">⏸</button><button type="button" data-d3="neu" aria-label="Von vorne">↺</button><span>ziehen = drehen · zwei Finger = zoomen</span>';
    box.append(leiste);
    const kontext = kontextVon(s);
    let neu = s.d3.filter(t => !kontext.has(t));
    if (!neu.length) neu = s.d3.slice();
    const sichtbar = new Set([...kontext, ...s.d3]);
    if (s.anim) s.anim.phasen.forEach(p => p.teile.forEach(t => sichtbar.add(t)));
    const akzent = new T.Color(akzentHex).convertSRGBToLinear();
    const innen = neu.some(t => IN_KAMMER(teile[t].mitte));
    const DURCHSICHTIG = innen ? ['A02', 'A04a', 'A04b', 'A06', 'K50', 'K51', 'K52', 'K53'] : ['A06'];
    for (const [k, t] of Object.entries(teile)) {
      const m = t.mesh; m.visible = sichtbar.has(k); m.position.set(0, 0, 0);
      m.material.color.copy(t.farbe); m.material.emissive.setRGB(0, 0, 0);
      const durch = sichtbar.has(k) && !neu.includes(k) && DURCHSICHTIG.includes(k) && s.abschnitt !== 'betrieb';
      m.material.transparent = durch; m.material.opacity = durch ? .18 : 1; m.material.depthWrite = !durch;
    }
    // Bewegungen
    const phasen = [];
    if (s.anim) {
      for (const p of s.anim.phasen) {
        let v;
        if (p.zu) { const a = teile[p.zu].mitte, b = teile[p.teile[0]].mitte; v = new T.Vector3(a.x - b.x + (p.plus || [0, 0, 0])[0], a.y - b.y + (p.plus || [0, 0, 0])[1], a.z - b.z + (p.plus || [0, 0, 0])[2]); }
        else v = new T.Vector3(...p.weg);
        phasen.push({ teile: p.teile, v, rueck: false });
      }
    } else {
      const bb = new T.Box3(); neu.forEach(t => bb.union(teile[t].bb));
      const c = bb.getCenter(new T.Vector3());
      let v;
      if (s.abschnitt === 'druck' || s.abschnitt === 'eingang' || s.abschnitt === 'kabel' || s.abschnitt === 'test' || s.abschnitt === 'loeten') v = new T.Vector3(0, 0, 0);
      else if (IN_KAMMER(c)) v = new T.Vector3(0, 0, 170);
      else { v = new T.Vector3(c.x, c.y - 0, 0); if (v.length() < 1) v.set(0, -1, 0); v.normalize().multiplyScalar(110); v.z += 40; }
      phasen.push({ teile: neu, v, rueck: true });
    }
    // Kamera auf die gezeigten Teile
    const rahmen = new T.Box3();
    (s.abschnitt === 'betrieb' ? s.d3 : kontext.size ? [...neu] : [...sichtbar]).forEach(t => rahmen.union(teile[t].bb));
    if (s.anim) { // auch die bewegten Lagen
      const off = {}; phasen.forEach(p => p.teile.forEach(t => { off[t] = (off[t] || new T.Vector3()).clone().add(p.v); const b = teile[t].bb.clone(); b.translate(off[t]); rahmen.union(b); }));
    } else if (phasen[0].v.length() > 0) { const b = new T.Box3(); neu.forEach(t => b.union(teile[t].bb)); b.translate(phasen[0].v); rahmen.union(b); }
    if (kontext.size && s.abschnitt !== 'betrieb') { const kb = new T.Box3(); kontext.forEach(t => kb.union(teile[t].bb)); const kc = kb.getCenter(new T.Vector3()); rahmen.expandByPoint(kc); }
    const ziel = rahmen.getCenter(new T.Vector3()), r = Math.max(rahmen.getSize(new T.Vector3()).length() / 2, 25);
    const blick = new T.Vector3(.78, 1.25, .85).normalize();
    function kamera() { cam.position.copy(ziel).addScaledVector(blick, r / Math.sin(cam.fov * Math.PI / 360) * 1.05); ctl.target.copy(ziel); ctl.update(); }
    function groesse() { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'; cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const isoliert = !kontext.size && s.abschnitt !== 'betrieb';
    ctl.autoRotate = isoliert && BEWEGUNG; ctl.autoRotateSpeed = 1.6;
    groesse(); kamera();
    const ro = new ResizeObserver(groesse); ro.observe(box);
    let start = null, pause = !BEWEGUNG, tStand = 0;
    const DAUER = 1300, HALT = 700, ENDE = 1600;
    const gesamt = phasen.length * (DAUER + HALT) + ENDE;
    function setze(t) {
      const off = {};
      phasen.forEach((p, i) => {
        const a = glatt((t - i * (DAUER + HALT)) / DAUER);
        const f = p.rueck ? 1 - a : a;          // einbau: von außen nach innen; folge: von innen nach außen
        p.teile.forEach(k => { off[k] = (off[k] || new T.Vector3()).addScaledVector(p.v, f); });
      });
      for (const k of sichtbar) teile[k].mesh.position.copy(off[k] || new T.Vector3());
    }
    leiste.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d3 === 'pause') { pause = !pause; b.textContent = pause ? '▶' : '⏸'; b.setAttribute('aria-label', pause ? 'Animation abspielen' : 'Animation anhalten'); start = null; }
      if (b.dataset.d3 === 'neu') { tStand = 0; start = null; pause = false; leiste.querySelector('[data-d3=pause]').textContent = '⏸'; kamera(); }
    });
    if (pause) leiste.querySelector('[data-d3=pause]').textContent = '▶';
    R.aktiv = zeit => {
      if (!document.body.contains(box)) { ro.disconnect(); R.aktiv = null; return; }
      if (!pause) { if (start === null) start = zeit - tStand; tStand = (zeit - start) % gesamt; }
      setze(pause && !BEWEGUNG ? gesamt : tStand);
      const puls = .35 + .25 * Math.sin(zeit / 260);
      neu.forEach(k => teile[k].mesh.material.emissive.copy(akzent).multiplyScalar(puls));
      ctl.update(); renderer.render(scene, cam);
    };
  }

  // ================================================================ Lötanleitung: Bilder
  const L = D.loeten;
  function platineSvg(refs, fertig) {
    const P = L.platine, an = new Set(refs), ok = new Set(fertig);
    let s = `<svg class="pcb" viewBox="-2 -2 ${P.w + 4} ${P.h + 4}" role="img" aria-label="Platine von oben, ${refs.length ? 'Position von ' + esc(refs.join(', ')) : 'Übersicht'}">
      <rect x="0" y="0" width="${P.w}" height="${P.h}" rx="2" class="pcb-grund"/>`;
    for (const f of P.teile) {
      const h = f.ref.startsWith('H'), cur = an.has(f.ref), done = ok.has(f.ref);
      if (!h && (cur || done)) s += `<rect x="${f.box[0]}" y="${f.box[1]}" width="${f.box[2]}" height="${f.box[3]}" rx=".8" class="${cur ? 'pcb-an' : 'pcb-fertig'}"/>`;
      for (const p of f.pads) {
        const kl = h ? 'pcb-loch' : cur ? 'pcb-pad-an' : done ? 'pcb-pad-fertig' : 'pcb-pad';
        const r = Math.max(.45, Math.min(p.w, p.h) / 2);
        s += p.eckig && cur ? `<rect x="${p.x - r}" y="${p.y - r}" width="${2 * r}" height="${2 * r}" class="${kl}"/>` : `<circle cx="${p.x}" cy="${p.y}" r="${h ? 1.6 : r}" class="${kl}"/>`;
      }
      if (cur) {
        const e = f.pads.find(p => p.eckig);
        const lx = f.box[0] + f.box[2] / 2, ly = f.box[1] - 1.6 < 3 ? f.box[1] + f.box[3] + 3.6 : f.box[1] - 1.6;
        s += `<text x="${lx}" y="${ly}" class="pcb-text">${esc(f.ref)}</text>`;
        if (e) s += `<circle cx="${e.x}" cy="${e.y}" r="2.4" class="pcb-pin1"/>`;
      }
    }
    return s + '</svg>';
  }
  const BAUTEIL = {
    widerstand: k => { const b = k.ringe4; const x = [34, 44, 54, 70];
      return `<svg viewBox="0 0 120 50" class="teil-svg" aria-label="Widerstand mit Farbringen"><g class="einstecken"><path d="M4 25h22M94 25h22" class="draht"/>
        <rect x="26" y="13" width="68" height="24" rx="11" fill="#e8d6b0" stroke="#9c8a63"/>${b.map((r, i) => `<rect x="${x[i]}" y="13" width="5" height="24" fill="${r[1]}"/>`).join('')}</g></svg>`; },
    leer: k => BAUTEIL.widerstand(k),
    diode: k => `<svg viewBox="0 0 120 50" class="teil-svg" aria-label="Diode mit Ring auf der Kathode"><g class="einstecken"><path d="M4 25h28M88 25h28" class="draht"/>
        <rect x="32" y="15" width="56" height="20" rx="4" fill="${k.wert.includes('4148') ? '#d9774a' : '#2a2a2a'}"/><rect x="76" y="15" width="6" height="20" fill="#ddd"/></g>
        <text x="79" y="48" class="svg-label">Ring = K</text></svg>`,
    keramik: () => `<svg viewBox="0 0 120 60" class="teil-svg" aria-label="Keramikkondensator"><g class="einstecken"><path d="M50 40v18M70 40v18" class="draht"/><ellipse cx="60" cy="26" rx="20" ry="18" fill="#d38a2a"/><text x="60" y="30" class="svg-label">104</text></g></svg>`,
    elko: () => `<svg viewBox="0 0 120 80" class="teil-svg" aria-label="Elko mit Minus-Streifen"><g class="einstecken"><path d="M50 60v18M70 60v14" class="draht"/><rect x="38" y="6" width="44" height="54" rx="6" fill="#26405e"/>
        <rect x="68" y="6" width="9" height="54" fill="#a9b8c8"/><text x="72.5" y="38" class="svg-label dunkel">−</text></g><text x="44" y="78" class="svg-label">+ lang</text></svg>`,
    transistor: () => `<svg viewBox="0 0 120 70" class="teil-svg" aria-label="Transistor TO-92, flache Seite"><g class="einstecken"><path d="M46 48v20M60 48v20M74 48v20" class="draht"/><path d="M40 48V22a20 20 0 0 1 40 0v26z" fill="#2a2a2a"/></g><text x="60" y="16" class="svg-label">flache Seite wie im Druck</text></svg>`,
    mosfet: () => `<svg viewBox="0 0 120 90" class="teil-svg" aria-label="MOSFET TO-220 mit Metallfahne"><g class="einstecken"><rect x="38" y="4" width="44" height="22" fill="#b9bec6"/><circle cx="60" cy="15" r="5" fill="#fff"/><rect x="38" y="24" width="44" height="34" fill="#2a2a2a"/>
        <path d="M48 58v28M60 58v28M72 58v28" class="draht"/></g><text x="104" y="16" class="svg-label">Fahne</text></svg>`,
    jst: k => { const n = parseInt((k.refs[0] && ({ J2: 4, J3: 4, J5: 4, J4: 2, J6: 2, J9: 2, J11: 3, J12: 3, J10: 6 })[k.refs[0]]) || 4, 10); const w = n * 12 + 12;
      return `<svg viewBox="0 0 ${w + 20} 60" class="teil-svg" aria-label="JST-XH-Stecker mit Nase"><g class="einstecken"><rect x="10" y="10" width="${w}" height="30" rx="2" fill="#f2efe6" stroke="#b8b2a2"/><rect x="${10 + w / 2 - 10}" y="6" width="20" height="6" fill="#d9d4c5"/>
        ${Array.from({ length: n }, (_, i) => `<rect x="${18 + i * 12}" y="18" width="4" height="14" fill="#c9a64a"/>`).join('')}</g><text x="${10 + w / 2}" y="56" class="svg-label">Nase zur Beschriftung</text></svg>`; },
    klemme: () => `<svg viewBox="0 0 120 70" class="teil-svg" aria-label="Schraubklemme"><g class="einstecken"><rect x="30" y="10" width="60" height="40" rx="3" fill="#3b7ac8"/><circle cx="45" cy="22" r="6" fill="#ccc"/><circle cx="75" cy="22" r="6" fill="#ccc"/>
        <rect x="36" y="38" width="18" height="10" fill="#1d3b63"/><rect x="66" y="38" width="18" height="10" fill="#1d3b63"/></g><text x="60" y="66" class="svg-label">Öffnungen zur Platinenkante</text></svg>`,
    buchsenleiste: () => `<svg viewBox="0 0 240 50" class="teil-svg" aria-label="Buchsenleiste 1 × 19"><g class="einstecken"><rect x="6" y="12" width="228" height="20" fill="#1f1f1f"/>${Array.from({ length: 19 }, (_, i) => `<circle cx="${12 + i * 12}" cy="22" r="3" fill="#c9a64a"/>`).join('')}</g><text x="120" y="46" class="svg-label">20 Kontakte → einen abknipsen = 19</text></svg>`,
    summer: () => `<svg viewBox="0 0 120 70" class="teil-svg" aria-label="Summer mit Plus"><g class="einstecken"><circle cx="60" cy="32" r="26" fill="#222"/><circle cx="60" cy="32" r="4" fill="#555"/><text x="40" y="22" class="svg-label hell">+</text></g><text x="60" y="68" class="svg-label">+ zum eckigen Pad</text></svg>`,
    regler: () => `<svg viewBox="0 0 120 80" class="teil-svg" aria-label="Schaltregler mit Pin-1-Punkt"><g class="einstecken"><rect x="34" y="6" width="52" height="46" rx="2" fill="#222"/><circle cx="42" cy="14" r="3" fill="#ddd"/><path d="M44 52v24M60 52v24M76 52v24" class="draht"/></g><text x="22" y="14" class="svg-label">1</text></svg>`,
    ldd: () => `<svg viewBox="0 0 120 80" class="teil-svg" aria-label="LED-Treiber LDD"><g class="einstecken"><rect x="30" y="6" width="60" height="46" rx="2" fill="#1d1d1d"/><text x="60" y="34" class="svg-label hell">LDD-350L</text><path d="M38 52v24M50 52v24M60 52v24M70 52v24M82 52v24" class="draht"/></g></svg>`,
    sicht: () => `<svg viewBox="0 0 120 70" class="teil-svg" aria-label="Lupe"><circle cx="52" cy="30" r="20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M66 44l22 22" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>`
  };

  // Technik-Animationen (SVG + CSS)
  const TECHNIK = [
    { id: 'loetstelle', titel: 'So entsteht eine gute Lötstelle', text: '1. Lötspitze an Pad UND Bauteilbein halten (beides erwärmen, ca. 2 s). 2. Lot an die Stelle zwischen Bein und Pad führen – nicht an die Spitze. 3. Lot weg, dann Spitze weg. Fertig ist ein glänzender Kegel.',
      svg: `<svg viewBox="0 0 220 140" class="tech" aria-label="Animation: Lötstelle"><rect x="10" y="88" width="200" height="12" fill="#2f6b3c"/><rect x="88" y="84" width="44" height="4" fill="#c9a64a"/><rect x="88" y="100" width="44" height="4" fill="#c9a64a"/>
        <rect x="107" y="20" width="6" height="110" fill="#b8bcc4"/><path class="kegel" d="M92 84 Q110 60 110 50 Q110 60 128 84z" fill="#d8dde3"/>
        <g class="spitze"><path d="M150 20 L120 70 L126 74 L160 26z" fill="#6c7078"/><rect x="152" y="0" width="16" height="30" fill="#33363c" transform="rotate(30 160 15)"/></g>
        <g class="lot"><path d="M40 40 L100 72" stroke="#c7ccd3" stroke-width="4" stroke-linecap="round"/></g>
        <circle class="hitze" cx="110" cy="84" r="16" fill="#ff8a3d" opacity="0"/></svg>` },
    { id: 'einstecken', titel: 'Einstecken, Beine leicht spreizen', text: 'Bauteil von oben (Seite mit der Schrift) einstecken. Platine umdrehen, die Beine unten etwas zur Seite biegen – dann fällt nichts heraus.',
      svg: `<svg viewBox="0 0 220 140" class="tech" aria-label="Animation: Bauteil einstecken"><rect x="10" y="88" width="200" height="12" fill="#2f6b3c"/><rect x="58" y="84" width="10" height="4" fill="#c9a64a"/><rect x="152" y="84" width="10" height="4" fill="#c9a64a"/>
        <g class="rein"><path d="M63 60 V112 M157 60 V112" stroke="#b8bcc4" stroke-width="4"/><path d="M63 60 H90 M130 60 H157" stroke="#b8bcc4" stroke-width="4"/><rect x="88" y="48" width="44" height="24" rx="11" fill="#e8d6b0" stroke="#9c8a63"/></g>
        <g class="spreiz"><path d="M63 100 L56 122 M157 100 L164 122" stroke="#b8bcc4" stroke-width="4"/></g></svg>` },
    { id: 'abknipsen', titel: 'Beine abknipsen', text: 'Mit dem Seitenschneider direkt über der Lötstelle abknipsen. Schutzbrille – die Drahtstücke fliegen weg.',
      svg: `<svg viewBox="0 0 220 140" class="tech" aria-label="Animation: Beine abknipsen"><rect x="10" y="40" width="200" height="12" fill="#2f6b3c"/><path d="M95 52 Q110 66 110 70 Q110 66 125 52z" fill="#d8dde3"/>
        <rect class="bein" x="107" y="52" width="6" height="70" fill="#b8bcc4"/><g class="zange"><path d="M60 76 L106 72 L106 80z" fill="#c23b2e"/><path d="M160 76 L114 72 L114 80z" fill="#c23b2e"/></g></svg>` },
    { id: 'pruefbild', titel: 'Gut oder schlecht?', text: 'Links: gut – glänzend, kegelförmig. Mitte: kalte Lötstelle – kugelig, matt (nochmal erhitzen). Rechts: Brücke zwischen zwei Pads (mit Entlötlitze absaugen).',
      svg: `<svg viewBox="0 0 220 110" class="tech" aria-label="Gute und schlechte Lötstellen"><rect x="0" y="60" width="220" height="12" fill="#2f6b3c"/>
        <path d="M18 60 Q36 30 36 26 Q36 30 54 60z" fill="#d8dde3"/><rect x="34" y="10" width="4" height="70" fill="#b8bcc4"/><text x="36" y="98" class="svg-label">gut</text>
        <circle cx="110" cy="46" r="15" fill="#a9adb3"/><rect x="108" y="10" width="4" height="70" fill="#b8bcc4"/><text x="110" y="98" class="svg-label">kalt</text>
        <path d="M160 60 Q170 40 184 44 Q198 40 208 60z" fill="#d8dde3"/><rect x="168" y="20" width="4" height="60" fill="#b8bcc4"/><rect x="196" y="20" width="4" height="60" fill="#b8bcc4"/><text x="184" y="98" class="svg-label">Brücke</text></svg>` }
  ];


  // ================================================================ Kabelbilder (Pinbelegung)
  function kabelSvg(k) {
    const n = k.pins.length, h = 34 + n * 30, klemme = k.typ === 'Schraubklemme';
    let s = `<svg viewBox="0 0 560 ${h}" class="kabel-svg" role="img" aria-label="Kabel ${esc(k.name)}: ${k.pins.map(p => 'Pin ' + p.pin + ' ' + p.farbe + ' ' + p.signal).join(', ')}">`;
    s += `<rect x="20" y="10" width="${klemme ? 64 : 54}" height="${n * 30 + 14}" rx="4" fill="${klemme ? '#3b7ac8' : '#f2efe6'}" stroke="#9c957f"/>`;
    if (!klemme) s += `<path d="M20 ${17 + 15 - 6} l-8 6 l8 6 z" fill="#c23b2e"/>`;     // Dreieck = Pin 1
    s += `<text x="${klemme ? 52 : 47}" y="${n * 30 + 38}" class="svg-label" style="font-size:11px">${esc(k.stecker)} (Platine)</text>`;
    k.pins.forEach((p, i) => {
      const y = 32 + i * 30;
      s += klemme ? `<circle cx="52" cy="${y}" r="9" fill="#d9dde3" stroke="#7a8190"/><path d="M45 ${y} h14" stroke="#7a8190" stroke-width="2"/>` : `<rect x="38" y="${y - 7}" width="18" height="14" rx="2" fill="#c9a64a"/>`;
      s += `<text x="${klemme ? 30 : 30}" y="${y + 4}" class="svg-label" style="font-size:11px;fill:#333">${p.pin}</text>`;
      s += `<path d="M${klemme ? 84 : 74} ${y} C 170 ${y}, 200 ${y}, 300 ${y}" stroke="${p.hex}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      if (p.farbe === 'weiß') s += `<path d="M${klemme ? 84 : 74} ${y} C 170 ${y}, 200 ${y}, 300 ${y}" stroke="#9aa0aa" stroke-width="1" fill="none" stroke-dasharray="3 3"/>`;
      s += `<text x="${(klemme ? 84 : 74) + 10}" y="${y - 7}" style="font:600 10px var(--sans);fill:currentColor">${esc(p.farbe)} · ${esc(p.signal)}</text>`;
      s += `<circle cx="306" cy="${y}" r="4" fill="${p.hex}" stroke="#555"/><text x="316" y="${y + 4}" style="font:500 11.5px var(--sans);fill:currentColor">${esc(p.ende)}</text>`;
    });
    return s + '</svg>';
  }

  // ================================================================ Mess-Skizzen für B und C
  const pf = (x1, y1, x2, y2, t) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#c8321f" stroke-width="2" marker-start="url(#pa)" marker-end="url(#pe)"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 8}" class="svg-label" style="font-size:13px;fill:#c8321f">${t}</text>`;
  const kopfSvg = (w, h) => `<svg viewBox="0 0 ${w} ${h}" class="skizze-svg"><defs><marker id="pa" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M10 0 L0 5 L10 10z" fill="#c8321f"/></marker><marker id="pe" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#c8321f"/></marker></defs>`;
  const durchmesser = (t, rund) => kopfSvg(240, 140) + `<circle cx="120" cy="72" r="44" fill="${rund || '#555'}" stroke="#333"/><circle cx="120" cy="72" r="${rund ? 0 : 18}" fill="#ccc"/>` + pf(72, 72, 168, 72, t) + `<text x="120" y="134" class="svg-label" style="font-size:10px">Querschnitt – an der dicksten Stelle messen</text></svg>`;
  const SK = {
    B1: () => kopfSvg(260, 150) + Array.from({ length: 7 }, (_, i) => `<rect x="${30 + i * 30}" y="20" width="14" height="100" fill="#8d939c"/>`).join('') + pf(104, 70, 120, 70, 'B1') + `<text x="130" y="142" class="svg-label" style="font-size:10px">Kühlkörper von oben – Spalt zwischen zwei Rippen</text></svg>`,
    B2: () => kopfSvg(260, 150) + `<rect x="50" y="35" width="160" height="80" rx="4" fill="#7b2fa0"/>${Array.from({ length: 6 }, (_, i) => `<circle cx="${75 + i * 22}" cy="105" r="4" fill="#d6b45a"/>`).join('')}` + pf(50, 25, 210, 25, 'B2 (Seite mit den Pins)') + `</svg>`,
    B3: () => kopfSvg(260, 150) + `<rect x="50" y="35" width="160" height="80" rx="4" fill="#7b2fa0"/>${Array.from({ length: 6 }, (_, i) => `<circle cx="${75 + i * 22}" cy="105" r="4" fill="#d6b45a"/>`).join('')}` + pf(228, 35, 228, 115, '') + `<text x="236" y="80" style="font:600 13px var(--sans);fill:#c8321f">B3</text></svg>`,
    B4: () => kopfSvg(260, 110) + `<rect x="40" y="48" width="180" height="12" fill="#7b2fa0"/><rect x="90" y="36" width="30" height="12" fill="#444"/>` + pf(232, 48, 232, 60, '') + `<text x="236" y="58" style="font:600 13px var(--sans);fill:#c8321f">B4</text><text x="130" y="96" class="svg-label" style="font-size:10px">von der Seite – nur die Platine, nicht über Bauteile</text></svg>`,
    C1: () => kopfSvg(240, 150) + `<polygon points="120,25 165,50 165,100 120,125 75,100 75,50" fill="#b9bec6" stroke="#555"/><circle cx="120" cy="75" r="16" fill="#eee" stroke="#555"/>` + pf(75, 75, 165, 75, 'C1') + `<text x="120" y="145" class="svg-label" style="font-size:10px">über zwei gegenüberliegende Flächen</text></svg>`,
    C2: () => durchmesser('C2', '#9aa0aa'),
    C3: () => kopfSvg(240, 110) + `<rect x="70" y="45" width="100" height="20" fill="#9aa0aa" stroke="#555"/>` + pf(184, 45, 184, 65, '') + `<text x="190" y="60" style="font:600 13px var(--sans);fill:#c8321f">C3</text></svg>`,
    C4: () => kopfSvg(240, 110) + `<rect x="30" y="48" width="180" height="16" rx="3" fill="#2b2b2b"/>` + pf(222, 48, 222, 64, '') + `<text x="226" y="62" style="font:600 13px var(--sans);fill:#c8321f">C4</text><text x="120" y="96" class="svg-label" style="font-size:10px">ohne zu drücken</text></svg>`,
    C5: () => kopfSvg(260, 120) + `<rect x="60" y="40" width="140" height="44" rx="3" fill="#f2efe6" stroke="#9c957f"/><rect x="115" y="32" width="30" height="10" fill="#d9d4c5" stroke="#9c957f"/>` + pf(60, 100, 200, 100, 'C5 mit Rastnase') + `</svg>`,
    C6: () => durchmesser('C6'), C7: () => durchmesser('C7'), C8: () => durchmesser('C8'), C9: () => durchmesser('C9', null),
    C10: () => kopfSvg(260, 130) + `<rect x="60" y="45" width="140" height="40" rx="8" fill="#333"/><rect x="30" y="58" width="30" height="14" fill="#666"/><rect x="200" y="58" width="30" height="14" fill="#666"/><circle cx="130" cy="38" r="12" fill="#555"/>` + pf(214, 45, 214, 85, '') + `<text x="220" y="70" style="font:600 13px var(--sans);fill:#c8321f">C10</text></svg>`,
    C11: () => kopfSvg(260, 120) + `<rect x="80" y="45" width="100" height="30" rx="6" fill="#ddd" stroke="#888"/><rect x="45" y="54" width="35" height="12" fill="#bbb"/><rect x="180" y="54" width="35" height="12" fill="#bbb"/>` + pf(196, 45, 196, 75, '') + `<text x="202" y="65" style="font:600 13px var(--sans);fill:#c8321f">C11</text></svg>`
  };
  const skizze = id => SK[id] ? SK[id]() : '';

  window.MBX = { zeigen3D: zeigen, platineSvg, BAUTEIL, TECHNIK, kabelSvg, skizze };
})();
