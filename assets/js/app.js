/* Messbox Baubegleiter – läuft komplett im Browser; Fortschritt liegt in localStorage (nur auf diesem Gerät). */
(function () {
  'use strict';
  const D = window.DATEN;
  const SCHLUESSEL = 'mb-bb-v1';
  const $ = (q, el) => (el || document).querySelector(q);
  const $$ = (q, el) => [...(el || document).querySelectorAll(q)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const zahlDe = x => (x == null || x === '' || isNaN(x)) ? '' : String(Math.round(x * 100) / 100).replace('.', ',');
  const TEIL = Object.fromEntries(D.teile.map(t => [t.nr, t]));
  const MASS = Object.fromEntries(D.masse.map(m => [m.id, m]));
  const GRUPPE = Object.fromEntries(D.gruppen.map(g => [g.k, g.name]));
  const GRUPPEN_TEXT = {
    A: 'Vor dem Druck des Lichtkopfs und dem Fräsen des Deckels', B: 'Sensorclip, BME280-Halter und Kabelweg',
    C: 'Erst nach dem Kauf der Teile', D: 'Schon gemessen am 22.09. – nur prüfen',
    T: 'Gerätetiefe und Schachtlage – genauer, mit Lineal (05.12.)', KK: 'Kühlkörper SK577 – Rippenform für den Sensorclip (05.12.)',
    U: 'USB-B-Buchse am SpectroVis (05.12.)'
  };
  const natur = (a, b) => a.localeCompare(b, 'de', { numeric: true });
  const BEWEGT = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ein = m => (m.einheit === '0/1' || m.einheit === 'wahl') ? '' : ' ' + m.einheit;
  const wahlText = m => { const o = (m.optionen || []).find(x => x.k === Z.masse[m.key || m.id]); return o ? o.t : ''; };          // 0/1-Fragen ohne Einheit

  // ---------------------------------------------------------------- Speicher
  const leer = () => ({ vorhanden: {}, fertig: {}, hg: {}, masse: {}, loet: {}, ft: {}, notizen: '', bestueckt: false, letzter: 1 });
  const istObj = o => o && typeof o === 'object' && !Array.isArray(o);
  function bereinigen(s) {
    const z = leer();
    if (!istObj(s)) return z;
    for (const k of ['vorhanden', 'fertig', 'hg', 'masse', 'loet', 'ft']) if (istObj(s[k])) z[k] = s[k];
    if (typeof s.notizen === 'string') z.notizen = s.notizen;
    z.bestueckt = s.bestueckt === true;
    if (Number.isInteger(s.letzter)) z.letzter = s.letzter;
    return z;
  }
  let Z = leer();
  try { Z = bereinigen(JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null')); } catch (e) { /* ohne Speicher weiter */ }
  const IM_ARTIFACT = !!(window.claude && typeof window.claude.use === 'function');
  const GH = 'https://joshuaherdt.github.io/messbox-baubegleiter/';
  const TECHNIK = (IM_ARTIFACT ? GH : '') + 'technik.html';   // 3D-Viewer (ganze Messbox + Steuerplatine), eigene Seite
  const team = (art, key, wert) => { try { if (window.MBTEAM) window.MBTEAM.schreibe(art, key, wert); } catch (e) { } };
  const teamAktiv = () => !!(window.MBTEAM && window.MBTEAM.aktiv());
  window.MBAPP = {
    zustand: () => Z,
    anmelden: () => anmeldung(true),
    uebernehmen(g) {
      for (const k of ['vorhanden', 'fertig', 'hg', 'loet', 'ft', 'masse']) Z[k] = g[k];
      META = g.meta || {};
      Z.notizen = g.notizen; Z.bestueckt = g.bestueckt;
      try { localStorage.setItem(SCHLUESSEL, JSON.stringify(Z)); } catch (e) { }
      navZahlen(); try { feiern(true); } catch (e) { }
      Object.assign(Z.masse, heWartet);
      if (ansicht === 'platine' || ansicht === 'wofuer') return;      // Antworten zur Platine liegen nur im Browser (platine.js)
      if (PSEITEN.includes(ansicht)) { planStand(); return; }
      if (ansicht === 'helena') { heStand(); return; }
      if (ansicht === 'abhaken') { heuteStand(); return; }
      if (ansicht === 'anleitung') { bauStand(); return; }
      const fokus = document.activeElement;
      if (fokus && (fokus.matches('input[data-mass], textarea#notiz, input#suche'))) { offenRender = true; return; }
      const y = window.scrollY; zeige(); window.scrollTo(0, y);
    }
  };
  let offenRender = false, heWartet = {};      // heWartet: Maße, die vor dem Anmelden eingetippt wurden
  let META = {};
  const FARBE = window.MBNAMEN, NAMEN = Object.keys(FARBE), FT = window.MBFERTIG;
  const ICH = () => { try { const n = localStorage.getItem('mb-bb-ich'); return NAMEN.includes(n) ? n : null; } catch (e) { return null; } };
  const uhrzeit = z => { const d = new Date(z); if (isNaN(d)) return ''; const heute = new Date().toDateString() === d.toDateString(); return (heute ? '' : d.toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' }) + ' ') + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
  // Wer hat es abgehakt? (nur im gemeinsamen Modus)
  function vonWem(art, key, auchAus) {
    const m = META[art + '|' + key];
    if (!m || (!m.an && !auchAus)) return '';
    return `<span class="wer-badge ${FARBE[m.wer] || ''}" title="${m.an ? 'erledigt' : 'zurückgenommen'} von ${esc(m.wer)}">${m.an ? '✓' : '↺'} ${esc(m.wer)} · ${esc(uhrzeit(m.zeit))}</span>`;
  }
  function anmeldung(zwingen) {
    if (!window.MBTEAM && !zwingen) return;
    if (document.getElementById('anmeldung')) return;
    const el = document.createElement('div'); el.id = 'anmeldung'; el.className = 'anmeldung'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'anm-titel');
    el.innerHTML = `<div class="anm-karte"><h2 id="anm-titel">Wer bist du?</h2><p class="detail">Dann sehen alle, wer was abgehakt hat. Ein Passwort gibt es nicht.</p>
      <div class="anm-namen">${NAMEN.map(n => `<button type="button" class="anm-name p-${FARBE[n]}" data-ich="${n}">${n}</button>`).join('')}</div>
      <button type="button" class="knopf-leise" data-ich="">Nur ansehen</button></div>`;
    document.body.append(el); el.querySelector('.anm-name').focus();
  }
  function ichChip() {
    const n = ICH(); const el = document.getElementById('ich-chip'); if (!el) return;
    el.hidden = !window.MBTEAM; el.innerHTML = n ? `<span class="pille ${FARBE[n]}">${n}</span> wechseln` : 'Anmelden';
  }
  document.addEventListener('focusout', () => { if (offenRender) { offenRender = false; setTimeout(() => { if (!document.activeElement || !document.activeElement.matches('input[data-mass], textarea#notiz, input#suche')) { const y = window.scrollY; zeige(); window.scrollTo(0, y); } }, 50); } });
  let zeitGesp;
  function speichern() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(Z)); } catch (e) { navZahlen(); return; }
    try { feiern(); } catch (e) { }
    const el = $('#gespeichert'); el.classList.add('zeigen');
    clearTimeout(zeitGesp); zeitGesp = setTimeout(() => el.classList.remove('zeigen'), 1200);
    navZahlen();
  }

  // ---------------------------------------------------------------- Maße
  function lies(text) {
    if (text == null) return null;
    const t = String(text).trim().replace(',', '.');
    if (t === '') return null;
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)) return NaN;
    return Number(t);
  }
  const hat = k => Z.masse[k] != null && String(Z.masse[k]).trim() !== '';
  const halbOeffnung = m => { const h = MASS[m.halb], w = h && hat(h.id) ? lies(Z.masse[h.id]) : null; return (w != null && !isNaN(w)) ? { v: w / 2, gemessen: true } : { v: h.modell / 2, gemessen: false }; };
  // Rohwert-Karten (A2–A5, A4U): eingetragen wird Kante → Schachtinnenseite, die Seite rechnet + halbe Öffnung = Schachtmitte.
  // Alte Einträge (bis 04.12.) stehen unter dem alten Schlüssel (A2 …) – so, wie sie damals gemeint waren (m.alt_ist).
  function rohInfo(m) {
    const halb = halbOeffnung(m);
    if (hat(m.key)) { const r = lies(Z.masse[m.key]); return { roh: r, v: isNaN(r) ? NaN : r + halb.v, halb, quelle: 'eingetragen' }; }
    if (m.alt_ist && hat(m.id)) {
      const a = lies(Z.masse[m.id]); if (isNaN(a)) return { roh: NaN, v: NaN, halb, quelle: 'alt' };
      const roh = m.alt_ist === 'mitte' ? a - halb.v : a;
      return { roh, v: roh + halb.v, halb, quelle: 'alt', alt: a };
    }
    return { roh: null, v: null, halb, quelle: '' };
  }
  function wert(m) {                      // eingetragener Wert, sonst Wert vom 22.09.
    if (m.einheit === 'wahl') { const k = m.key || m.id; if (!hat(k)) return { v: null, quelle: '' }; const i = m.optionen.findIndex(o => o.k === Z.masse[k]); return { v: i >= 0 ? i + 1 : NaN, quelle: 'eingetragen' }; }
    if (m.roh) { const r = rohInfo(m); return { v: r.v, quelle: r.quelle === 'alt' ? 'alter Eintrag 04.12.' : r.quelle }; }
    const e = Z.masse[m.id];
    if (e != null && String(e).trim() !== '') return { v: lies(e), quelle: 'eingetragen' };
    if (m.vorbelegt != null) return { v: m.vorbelegt, quelle: 'gemessen ' + m.vorbelegt_am };
    return { v: null, quelle: '' };
  }
  // gleiche Regel wie messblatt.py: leer = offen, |gemessen − Modell| ≤ Toleranz = wie angenommen, sonst weicht ab
  function status(m, v) {
    if (v == null) return 'offen';
    if (isNaN(v)) return 'fehler';
    if (m.modell == null) return 'erfasst';
    return Math.round(Math.abs(v - m.modell) * 100) / 100 <= m.tol ? 'wie' : 'ab';
  }
  const STATUS_TEXT = { offen: 'offen', wie: 'wie im Modell', ab: 'weicht ab – Claude passt an', fehler: 'keine gültige Zahl', erfasst: 'eingetragen – geht an Claude' };
  const STATUS_KL = { offen: '', wie: 'gut', ab: 'warn', fehler: 'stopp', erfasst: 'gut' };
  const hatWert = m => { const w = wert(m).v; return w != null && !isNaN(w); };
  window.__mbStatus = status; window.__mbLies = lies;

  // ---------------------------------------------------------------- Schritte
  function zustand(s) {
    if (s.abschnitt === 'loeten' && Z.bestueckt) return 'uebersprungen';
    if (Z.fertig[s.nr]) return 'fertig';
    if (s.masse.length) return s.masse.some(id => !hatWert(MASS[id])) ? 'gesperrt' : 'neu';
    if (s.vorher && !Z.fertig[s.vorher]) return 'wartet';
    if (s.wartet) return 'wartet';
    return 'offen';
  }
  const erledigt = s => ['fertig', 'uebersprungen'].includes(zustand(s));
  function fortschritt(liste) { const n = liste.length, f = liste.filter(erledigt).length; return { n, f, p: n ? Math.round(100 * f / n) : 0 }; }
  function naechster() { return D.schritte.find(s => !erledigt(s) && ['offen', 'wartet'].includes(zustand(s))) || D.schritte.find(s => !erledigt(s)); }
  const PUNKT = { fertig: ['fertig', '✓'], uebersprungen: ['fertig', '✓'], gesperrt: ['gesperrt', ''], neu: ['neu', ''], wartet: ['wartet', ''], offen: ['', ''] };
  const ZUSTAND_PILLE = {
    gesperrt: '<span class="pille stopp">gesperrt</span>', neu: '<span class="pille warn">neu berechnen</span>',
    wartet: '<span class="pille warn">wartet</span>', uebersprungen: '<span class="pille">übersprungen</span>', fertig: '', offen: ''
  };

  // ---------------------------------------------------------------- Bausteine
  const grKurz = t => t.gruppe === 'GDE' ? t.nr[0] : t.gruppe;
  const gr = t => `<span class="marke-gr g-${t.gruppe}" title="${esc(GRUPPE[t.gruppe])}">${grKurz(t)}</span>`;
  const teilLink = nr => { const t = TEIL[nr]; return t ? `<a class="teilchip" href="#teil-${encodeURIComponent(nr)}">${gr(t)}<span><b class="mono">${esc(nr)}</b> ${esc(t.name)}</span></a>` : ''; };
  const bild = (k, alt) => { const b = D.bilder[k]; return b ? `<img src="bilder/${k}.webp" width="${b.w}" height="${b.h}" alt="${esc(alt || '')}" loading="lazy" decoding="async">` : ''; };
  const balken = (p, klein) => `<div class="balken${klein ? ' klein' : ''}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;
  const punkt = (s, z) => { const [k, t] = PUNKT[z]; return `<span class="punkt ${k}" aria-hidden="true">${t || s.nr}</span>`; };
  const fehlendeMasseVon = nr => D.masse.filter(m => m.teile.includes(nr) && !hatWert(m));
  function navZahlen() { $('#nav-masse').textContent = D.masse.filter(m => m.blockiert && !hatWert(m)).length || ''; }
  const NEUBAU = (() => { const m = new Map(); D.schritte.forEach(s => s.neubau.forEach(t => { if (!m.has(t)) m.set(t, []); m.get(t).push(s.nr); })); return [...m]; })();

  // ---------------------------------------------------------------- Ansichten
  const V = {};

  V.uebersicht = () => {
    const g = fortschritt(D.schritte), n = naechster();
    const offen = D.masse.filter(m => !hatWert(m)), offenBlk = offen.filter(m => m.blockiert);
    const gesperrt = D.schritte.filter(s => zustand(s) === 'gesperrt'), neu = D.schritte.filter(s => zustand(s) === 'neu');
    const r = 62, u = 2 * Math.PI * r;
    return `
      <header class="seitenkopf"><p class="oberzeile">Testreihe · Stand ${esc(D.stand)}</p><h1>Messbox 13.10.26 bauen</h1>
        <p class="unter">Schritt für Schritt von den Einzelteilen bis zum Endtest. Offiziell bleibt die Messbox v4.1.</p></header>
      <section class="karte held">
        <div class="ring" role="img" aria-label="Gesamtfortschritt ${g.p} Prozent">
          <svg viewBox="0 0 150 150" width="140" height="140"><circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--flaeche-2)" stroke-width="11"/>
          <circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--akzent)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${u}" stroke-dashoffset="${u * (1 - g.p / 100)}"/></svg>
          <div class="ring-wert"><span>${g.p}<small>%</small></span><em>${g.f} / ${g.n} Schritte</em></div>
        </div>
        <div class="held-text">
          ${n ? `<p class="klein-titel">Als Nächstes</p><h2><span class="mono akz">${n.nr}</span> ${esc(n.titel)}</h2>
            <p class="detail">${esc(D.abschnitte.find(a => a.id === n.abschnitt).titel)}</p>
            <a class="knopf gross" href="#schritt-${n.nr}">Weiter bei Schritt ${n.nr} →</a>` : '<h2>Alles erledigt</h2>'}
        </div>
      </section>
      <section class="karte"><h2>Meilensteine der Messbox</h2>${meilensteinLeiste(meilensteine())}</section>
      <div class="kennzahlen">
        <a class="kennkarte" href="#masse"><b>${offen.length}</b><span>Maße offen</span><em>${offenBlk.length} blockieren einen Schritt</em></a>
        <a class="kennkarte" href="#bauen"><b>${gesperrt.length + neu.length}</b><span>Schritte warten</span><em>${gesperrt.length} auf Maße · ${neu.length} auf Neuberechnung</em></a>
        <a class="kennkarte" href="#teile"><b>${Object.keys(Z.vorhanden).filter(k => !k.startsWith('heute-')).length}<small> / ${D.teile.length}</small></b><span>Teile vorhanden</span><em>abgehakt in der Teileliste</em></a>
      </div>
      <div class="schnell-links"><a class="knopf zweit" href="${TECHNIK}">3D-Technik &amp; Platine</a><a class="knopf zweit" href="#druck">Druckdateien</a><a class="knopf zweit" href="#loeten">Lötanleitung</a><a class="knopf zweit" href="#kabel">Kabel anschließen</a><a class="knopf zweit" href="#schritt-${(D.schritte.find(x => x.abschnitt === 'betrieb') || {}).nr}">Probe / LED wechseln</a><a class="knopf zweit" href="#werkzeug">Werkzeug</a><a class="knopf zweit" href="#notizen">Notizen</a></div>
      <div class="zwei-spalten">
        <section class="karte"><h2>Bauabschnitte</h2><ol class="phasen">
          ${D.abschnitte.map((a, i) => { const l = D.schritte.filter(s => s.abschnitt === a.id), f = fortschritt(l), erst = l.find(s => !erledigt(s)) || l[0];
            const sperr = l.filter(s => ['gesperrt', 'neu'].includes(zustand(s))).length;
            return `<li><a href="#schritt-${erst.nr}"><span class="phase-nr${f.p === 100 ? ' fertig' : ''}">${f.p === 100 ? '✓' : i + 1}</span>
              <span class="phase-text"><b>${esc(a.titel)}</b><span class="detail">${f.f} von ${f.n}${sperr ? ` · ${sperr} warten` : ''}</span>${balken(f.p, true)}</span></a></li>`; }).join('')}
        </ol></section>
        <div>
          ${NEUBAU.length ? `<details class="karte rand-akz klapp"><summary><h2>Kommt mit dem Neubau (${NEUBAU.length} Punkte)</h2></summary>
            <p class="detail" style="margin-top:-4px">Konstruktionspunkte aus der Prüfung vom 18.10. Die betroffenen Teile werden erst nach dem Messblatt neu berechnet – nicht nach den alten Dateien bauen.</p>
            <ul class="liste-einfach">${NEUBAU.map(([t, nrs]) => `<li><span>${esc(t)}<span class="detail"> → Schritt ${nrs.map(x => `<a href="#schritt-${x}">${x}</a>`).join(', ')}</span></span></li>`).join('')}</ul></details>` : ''}
          ${gesperrt.length ? `<section class="karte"><h2>Gesperrt</h2><ul class="liste-einfach">
            ${gesperrt.map(s => `<li>${punkt(s, 'gesperrt')}<a href="#schritt-${s.nr}">${esc(s.titel)}</a><a class="pille stopp" href="#mass-${s.masse.find(id => !hatWert(MASS[id]))}">Maß ${esc(s.masse.find(id => !hatWert(MASS[id])))}</a></li>`).join('')}</ul></section>` : ''}
        </div>
      </div>`;
  };

  let teilFilter = { q: '', g: 'alle', fehlt: false, hervor: null };
  const ORDNUNG = D.gruppen.map(g => g.k);
  V.teile = () => {
    const chips = [['alle', 'Alle']].concat(D.gruppen.map(g => [g.k, g.name]));
    return `
      <header class="seitenkopf"><h1>Teileliste</h1><p class="unter">${D.teile.length} Teile aus Fusion-Modell, Stückliste, Kabelplan und Platinen-Stückliste. Haken = vorhanden.</p></header>
      ${D.bestellung ? `<div class="pruefen"><b>Bestellung (Stand ${esc(D.bestellung.datum)})</b> ${esc(D.bestellung.text)}</div>` : ''}
      <div class="werkzeugleiste">
        <input class="suche" id="suche" type="search" placeholder="Suchen: Nummer, Name, Maß …" value="${esc(teilFilter.q)}" aria-label="Teile suchen">
        <label class="haken schalter"><input type="checkbox" id="nur-fehlt" ${teilFilter.fehlt ? 'checked' : ''}><span>nur fehlende</span></label>
      </div>
      <div class="chips" role="group" aria-label="Gruppe">${chips.map(([k, n]) => `<button class="chip" type="button" data-g="${k}" aria-pressed="${teilFilter.g === k}">${k !== 'alle' ? `<span class="marke-gr g-${k}">${k === 'GDE' ? 'G/D/E' : k}</span>` : ''}${esc(n)} <span class="mono zahl-leise">${k === 'alle' ? D.teile.length : D.teile.filter(t => t.gruppe === k).length}</span></button>`).join('')}</div>
      <div id="teile-liste"></div>`;
  };
  function teilZeile(t) {
    const fehlt = fehlendeMasseVon(t.nr);
    return `<div class="teil${teilFilter.hervor === t.nr ? ' hervor' : ''}" id="t-${esc(t.nr)}">
      <div class="t-nr">${gr(t)}<span class="mono">${esc(t.nr)}</span></div>
      <div class="t-bild">${teilBild(t)}</div>
      <div class="t-name"><b>${esc(t.name)}</b>${t.mass ? `<span class="mono detail">${esc(t.mass)}</span>` : ''}
        ${t.hinweis ? `<span class="detail warnfarbe">${esc(t.hinweis)}</span>` : ''}
        <span class="t-quelle">Quelle: ${esc(t.quelle)}</span>${vonWem('vorhanden', t.nr)}</div>
      <div class="t-menge mono">${t.menge}×</div>
      <div class="t-status">${t.druck ? `<span class="pille ${t.druck.startsWith('sicher') ? 'gut' : 'warn'}">${esc(t.druck)}</span>` : ''}
        ${t.status ? `<span class="pille akz">${esc(t.status)}</span>` : ''}
        ${fehlt.map(m => `<a class="pille stopp" href="#mass-${m.id}">Maß fehlt: ${esc(m.id)}</a>`).join('')}</div>
      <div class="t-schritte">${t.schritte.map(n => `<a href="#schritt-${n}">${n}</a>`).join(' ')}</div>
      <label class="haken t-haken"><input type="checkbox" data-teil="${esc(t.nr)}" ${Z.vorhanden[t.nr] ? 'checked' : ''} aria-label="${esc(t.nr)} vorhanden"></label>
    </div>`;
  }
  function teilBild(t) {
    if (t.bild) return `<img src="${esc(t.bild)}" alt="" loading="lazy" decoding="async">`;
    if (t.karte && window.MBX) { const k = D.loeten.karten.find(x => x.id === t.karte); if (k) return MBX.BAUTEIL[k.art](k); }
    return '';
  }
  function teileListe() {
    const q = teilFilter.q.trim().toLowerCase();
    const liste = D.teile.filter(t => (teilFilter.g === 'alle' || t.gruppe === teilFilter.g) && (!teilFilter.fehlt || !Z.vorhanden[t.nr]) &&
      (!q || [t.nr, t.name, t.mass, t.quelle, t.druck, t.status].join(' ').toLowerCase().includes(q)));
    const el = $('#teile-liste');
    if (!liste.length) { el.innerHTML = '<p class="leer karte">Kein Teil gefunden.</p>'; return; }
    el.innerHTML = ORDNUNG.map(k => {
      const l = liste.filter(t => t.gruppe === k).sort((a, b) => natur(a.nr, b.nr)); if (!l.length) return '';
      const da = l.filter(t => Z.vorhanden[t.nr]).length;
      return `<section class="teilgruppe"><h2 class="gruppen-kopf"><span class="marke-gr g-${k}">${k === 'GDE' ? 'G/D/E' : k}</span>${esc(GRUPPE[k])}<span class="detail">${da} / ${l.length} vorhanden</span></h2>
        <div class="teile-tabelle"><div class="teil kopfzeile" aria-hidden="true"><div>Nr.</div><div>Bild</div><div>Teil · Maß</div><div>Menge</div><div>Status</div><div>Schritt</div><div>da</div></div>
        ${l.map(teilZeile).join('')}</div></section>`;
    }).join('');
  }

  let massFilter = 'alle';
  V.masse = () => {
    const alle = D.masse, mit = alle.filter(hatWert).length, ab = alle.filter(m => status(m, wert(m).v) === 'ab').length;
    return `
      <header class="seitenkopf"><h1>Maße eintragen</h1>
        <p class="unter">Millimeter, Komma oder Punkt. Status nach der Regel aus dem Messblatt: leer = offen, Abweichung ≤ Toleranz = wie angenommen, sonst passt Claude das Teil an. Die Werte bleiben in diesem Browser – in die Konstruktion übernimmt sie erst Claude.</p></header>
      <section class="karte masse-kopf">
        <div><b class="kennzahl" id="masse-zaehler">${mit} / ${alle.length}</b><span class="detail">gemessen</span>${balken(Math.round(100 * mit / alle.length))}</div>
        <div class="gegenprobe" id="gegenproben"></div>
        <a class="knopf zweit" href="#sichern">Maße für Claude kopieren</a>
      </section>
      <div class="chips" role="group" aria-label="Filter">${[['alle', 'Alle'], ['offen', 'Offen'], ['ab', 'Weicht ab'], ['blk', 'Blockiert einen Schritt']].map(([k, n]) =>
        `<button class="chip" type="button" data-mf="${k}" aria-pressed="${massFilter === k}">${n}${k === 'ab' ? ` <span class="mono zahl-leise">${ab}</span>` : ''}</button>`).join('')}</div>
      <div id="mass-liste">${massListe()}</div>`;
  };
  function massListe() {
    const pass = m => massFilter === 'alle' || (massFilter === 'offen' && !hatWert(m)) || (massFilter === 'ab' && status(m, wert(m).v) === 'ab') || (massFilter === 'blk' && m.blockiert);
    return ['T', 'KK', 'U', 'A', 'B', 'C', 'D'].map(g => {
      const l = D.masse.filter(m => m.gruppe === g && pass(m)); if (!l.length) return '';
      return `<section><h2 class="gruppen-kopf"><span class="mono akz">${g}</span>${esc(GRUPPEN_TEXT[g])}<span class="detail">${l.filter(hatWert).length} / ${l.length}</span></h2>${l.map(massKarte).join('')}</section>`;
    }).join('') || '<p class="leer karte">Keine Maße in diesem Filter.</p>';
  }
  function massKarte(m) {
    const e = Z.masse[m.key || m.id];
    return `<article class="karte mass" id="mass-${m.id}">
      <div class="mass-text">
        <div class="kennung"><b class="mono">${esc(m.id)}</b>${m.param ? `<span class="pille mono">${esc(m.param)}</span>` : ''}${m.blockiert ? '<span class="pille stopp">blockiert</span>' : ''}</div>
        <h3>${esc(m.titel)}</h3>
        <p class="wie">${esc(m.wie)}</p>
        ${m.wofuer ? `<p class="wofuer"><b>Wofür:</b> ${esc(m.wofuer)}</p>` : ''}
        ${m.teile.length ? `<div class="teilchips">${m.teile.filter(n => TEIL[n]).map(teilLink).join('')}</div>` : ''}
        ${m.schritte.length ? `<p class="detail" style="margin:8px 0 0">sperrt Schritt ${m.schritte.map(n => `<a href="#schritt-${n}">${n}</a>`).join(', ')}</p>` : ''}
        ${m.skizze ? `<details class="skizze"><summary>Skizze zeigen (${m.skizze === 'seite' ? 'Seitenansicht' : 'Draufsicht'})</summary>${bild('messskizze', 'Skizze: wo die Maße A1–A8 und B5 liegen')}</details>` : (window.MBX && MBX.skizze(m.id)) ? `<details class="skizze" open><summary>Skizze: so wird gemessen</summary>${MBX.skizze(m.id)}</details>` : ''}
      </div>
      <div class="eingabe-feld">
        <dl class="modellwert"><dt>Messmittel</dt><dd class="sans">${esc(m.messmittel)}</dd>
          ${m.einheit === 'wahl' ? '' : m.einheit === '0/1' ? `<dt>Modell</dt><dd class="sans">${m.modell ? '1 = ja' : '0 = nein'}</dd>` : m.modell == null ? `<dt>Erwartung</dt><dd class="sans">${esc(m.erwartung_text || 'kein Wert – neu')}</dd>` : `<dt>${esc(m.modell_text || 'Modell')}</dt><dd>${zahlDe(m.modell)} ${esc(m.einheit)}</dd>${m.roh ? `<dt>Rohwert im Modell</dt><dd>≈ ${zahlDe(m.modell - MASS[m.halb].modell / 2)} ${esc(m.einheit)}</dd>` : ''}<dt>Toleranz</dt><dd>± ${zahlDe(m.tol)} ${esc(m.einheit)}</dd>`}</dl>
        ${m.einheit === 'wahl' ? `<div class="wahl" role="group" aria-label="${esc(m.titel)}">${m.optionen.map(o => `<button type="button" class="chip" data-wahl="${m.id}" data-wert="${esc(o.k)}" aria-pressed="${Z.masse[m.key || m.id] === o.k}">${esc(o.t)}</button>`).join('')}${hat(m.key || m.id) ? `<button type="button" class="knopf-leise" data-wahl="${m.id}" data-wert="">Auswahl zurücknehmen</button>` : ''}</div>` : `
        <label for="e-${m.id}">${m.einheit === '0/1' ? 'Deine Antwort (0 = nein, 1 = ja)' : m.roh ? 'Rohwert: Kante → Schachtinnenseite (mm)' : 'Dein Wert (' + esc(m.einheit) + ')'}</label>
        <input class="mass-eingabe" id="e-${m.id}" data-mass="${m.id}" inputmode="decimal" autocomplete="off" enterkeyhint="next" placeholder="${m.vorbelegt != null ? zahlDe(m.vorbelegt) : '–'}" value="${esc(e == null ? '' : e)}">`}
        <div class="status" id="s-${m.id}" aria-live="polite">${statusHtml(m)}</div>
        ${m.roh ? altHinweis(m) : ''}
      </div>
    </article>`;
  }
  function altHinweis(m) {
    if (!m.alt_ist || !hat(m.id) || hat(m.key)) return '';
    const r = rohInfo(m); if (isNaN(r.roh)) return '';
    const hinweis = m.alt_ist === 'mitte'
      ? `Alter Eintrag vom 04.12.: <b>${esc(Z.masse[m.id])}</b> – damals schon als Schachtmitte eingetragen (Rohwert + ${zahlDe(r.halb.v)}). Rohwert also ${zahlDe(r.roh)}.`
      : `Alter Eintrag vom 04.12.: <b>${esc(Z.masse[m.id])}</b> – laut Helenas Notiz war das schon der Rohwert (Kante → Schachtinnenseite), ohne die halbe Öffnung.`;
    return `<div class="alt-hinweis">${hinweis} Bis du neu misst, rechnet die Seite damit. <button type="button" class="knopf-leise" data-roh-uebernehmen="${m.id}">Rohwert ${zahlDe(r.roh)} übernehmen</button></div>`;
  }
  function statusHtml(m) {
    const w = wert(m), st = status(m, w.v);
    let h = `<span class="pille ${STATUS_KL[st]}">${STATUS_TEXT[st]}</span>`;
    if (m.roh && w.v != null && !isNaN(w.v)) { const r = rohInfo(m); h = `<div class="mitte-rechnung">Schachtmitte = ${zahlDe(r.roh)} + ${m.halb}/2 (${zahlDe(r.halb.v)}${r.halb.gemessen ? '' : ', Modell'}) = <b>${zahlDe(w.v)} mm</b></div>` + h; }
    if (m.einheit === 'wahl' && st === 'erfasst') h = `<span class="pille gut">✓ ${esc(wahlText(m))}</span>`;
    if (st === 'fehler') h += `<div class="vorbelegt">„${esc(Z.masse[m.key || m.id])}“ ist keine Zahl – die Erklärung steht jetzt in der Karte. Bitte nur die Zahl eintragen.</div>`;
    if (m.summe && st === 'erfasst') { const b = wert(MASS[m.summe.mit]).v; if (b != null && !isNaN(b)) h += `<div class="mitte-rechnung">${esc(m.summe.text)}: ${zahlDe(b)} + ${zahlDe(w.v)} = <b>${zahlDe(b + w.v)} mm</b></div>`; }
    const dif = (st === 'wie' || st === 'ab') ? Math.round((w.v - m.modell) * 100) / 100 : 0;
    if (dif !== 0 && m.einheit !== '0/1') h += ` <span class="mono detail">${dif > 0 ? '+' : '−'}${zahlDe(Math.abs(dif))}</span>`;
    if (Z.masse[m.key || m.id] && META['masse|' + (m.key || m.id)]) h += `<div class="vorbelegt">${vonWem('masse', m.key || m.id)}</div>`;
    if (w.quelle.startsWith('gemessen')) h += `<div class="vorbelegt">${zahlDe(w.v)}${esc(ein(m))} · ${esc(w.quelle)}</div>`;
    return h;
  }
  function gpWerte(g) {
    const vs = g.terme.map(([id, art]) => { const m = MASS[id]; if (art === 'roh') { const r = rohInfo(m); return r.roh; } return wert(m).v; });
    const soll = g.soll_von ? wert(MASS[g.soll_von]).v : g.soll;
    const ok = vs.every(v => v != null && !isNaN(v)) && soll != null && !isNaN(soll);
    return { ok, summe: ok ? vs.reduce((a, b) => a + b, 0) : null, soll };
  }
  function gegenproben() {
    const el = $('#gegenproben'); if (!el) return;
    el.innerHTML = D.gegenproben.map(g => {
      const w = gpWerte(g);
      if (!w.ok) return `<span class="pille">Gegenprobe ${esc(g.text)} ≈ ${g.soll_von ? esc(g.soll_von) : zahlDe(g.soll)} – offen</span>`;
      const gut = Math.abs(w.summe - w.soll) <= g.tol;
      return `<span class="pille ${gut ? 'gut' : 'stopp'}">${esc(g.text)} = ${zahlDe(w.summe)} ${gut ? '– passt' : `– soll ${zahlDe(w.soll)}${g.soll_von ? ' (' + g.soll_von + ')' : ''} ± ${zahlDe(g.tol)}`}</span>${!gut && g.hinweis ? `<span class="detail">${esc(g.hinweis)}</span>` : ''}`;
    }).join('');
  }

  V.bauen = () => {
    const g = fortschritt(D.schritte), n = naechster();
    return `<header class="seitenkopf kopf-zeile"><div><h1>Bauabschnitte</h1><p class="unter">${g.f} von ${g.n} Schritten erledigt · ${D.abschnitte.length} Abschnitte</p></div>
      ${n ? `<a class="knopf" href="#schritt-${n.nr}">Weiter bei Schritt ${n.nr} →</a>` : ''}</header>
      ${D.abschnitte.map((a, i) => { const l = D.schritte.filter(s => s.abschnitt === a.id), f = fortschritt(l);
        return `<section class="karte abschnitt"><div class="abschnitt-kopf"><span class="phase-nr${f.p === 100 ? ' fertig' : ''}">${f.p === 100 ? '✓' : i + 1}</span>
          <div><h2>${esc(a.titel)}</h2><p class="detail">${esc(a.kurz)}</p></div><span class="mono detail">${f.f}/${f.n}</span></div>${balken(f.p, true)}
          <ul class="schritt-liste">${l.map(s => { const z = zustand(s);
            return `<li><a href="#schritt-${s.nr}">${punkt(s, z)}<span class="titel">${esc(s.titel)}</span>${s.neubau.length && !erledigt(s) ? '<span class="pille akz">Neubau</span>' : ''}${ZUSTAND_PILLE[z]}</a></li>`; }).join('')}</ul>
          ${a.id === 'loeten' ? `<label class="haken" style="margin-top:6px"><input type="checkbox" id="bestueckt" ${Z.bestueckt ? 'checked' : ''}><span>Platine ist schon bestückt – Löten überspringen</span></label>` : ''}
        </section>`; }).join('')}`;
  };

  V.schritt = nr => {
    const s = D.schritte[nr - 1]; if (!s) return V.bauen();
    Z.letzter = nr; try { localStorage.setItem(SCHLUESSEL, JSON.stringify(Z)); } catch (e) { }
    const a = D.abschnitte.find(x => x.id === s.abschnitt), z = zustand(s), ai = D.abschnitte.indexOf(a);
    const l = D.schritte.filter(x => x.abschnitt === a.id), f = fortschritt(l);
    const fehlt = s.masse.filter(id => !hatWert(MASS[id]));
    return `
      <nav class="krume" aria-label="Pfad"><a href="#bauen">Bauabschnitte</a><span>›</span><span>${ai + 1}. ${esc(a.titel)}</span></nav>
      <div class="schritt-raster">
        <aside class="schritt-seite" aria-label="Schritte in diesem Abschnitt">
          <p class="klein-titel">${ai + 1}. ${esc(a.titel)}</p>${balken(f.p, true)}
          <ul class="schritt-liste kompakt">${l.map(x => `<li><a href="#schritt-${x.nr}" ${x.nr === s.nr ? 'aria-current="step"' : ''}>${punkt(x, zustand(x))}<span class="titel">${esc(x.titel)}</span></a></li>`).join('')}</ul>
        </aside>
        <article class="karte aktiv schritt">
          ${s.d3.length ? `<div class="medien"><div class="medien-tabs" role="tablist"><button type="button" role="tab" data-medium="3d" aria-selected="true">3D-Animation</button>${s.bild ? '<button type="button" role="tab" data-medium="foto" aria-selected="false">Foto</button>' : ''}</div>
            <div class="d3" id="d3"></div>${s.bild ? `<div class="schritt-bild" id="foto" hidden>${bild(s.bild, s.titel)}</div>` : ''}
            <p class="d3-legende"><span class="d3-farbe"></span>leuchtet = in diesem Schritt neu${s.anim ? ' · die Animation zeigt die Handgriffe der Reihe nach' : ''}</p></div>`
            : s.bild ? `<div class="schritt-bild">${bild(s.bild, s.titel)}</div>` : ''}
          <div class="schritt-kopf"><span class="schritt-nr">Schritt ${s.nr} / ${D.schritte.length}</span>${ZUSTAND_PILLE[z]}${z === 'fertig' ? '<span class="pille gut">erledigt</span>' : ''}</div>
          <h1>${esc(s.titel)}</h1>
          ${z === 'gesperrt' ? `<div class="sperre"><b>Gesperrt – erst ${fehlt.length === 1 ? 'dieses Maß' : 'diese Maße'} eintragen</b><div class="chips">${fehlt.map(id => `<a class="pille stopp" href="#mass-${id}">${esc(id)}</a>`).join('')}</div></div>` : ''}
          ${z === 'neu' ? `<div class="sperre neu"><b>Maße da – Claude muss das Teil neu berechnen</b>Unter „Sichern“ die Maße kopieren und Claude schicken. Danach gibt es neue Dateien.<div class="chips">${s.masse.map(id => `<a class="pille warn" href="#mass-${id}">${esc(id)}</a>`).join('')}</div></div>` : ''}
          ${z === 'uebersprungen' ? '<div class="sperre neu"><b>Übersprungen</b>Die Platine ist als „schon bestückt“ markiert.</div>' : ''}
          ${s.stopp ? `<div class="sperre"><b>Achtung – zuerst lesen</b>${esc(s.stopp)}</div>` : ''}
          ${s.wartet ? `<div class="warnung"><b>Wartet:</b> ${esc(s.wartet)}</div>` : ''}
          ${s.vorher ? (Z.fertig[s.vorher] ? `<div class="pruefen"><b>Freigegeben</b>Die Adapterplatte P7 passt (Schritt ${s.vorher} erledigt) – du kannst drucken.</div>` : `<div class="sperre neu"><b>Erst Schritt ${s.vorher}: Adapterplatte P7 drucken und auflegen</b>Wenn sie passt, dort „Schritt erledigt“ drücken – dann ist dieser Druck frei. <a href="#schritt-${s.vorher}">Zu Schritt ${s.vorher} →</a></div>`) : ''}
          ${s.neubau.length ? `<div class="neubau"><b>Kommt mit dem Neubau (Prüfung 18.10.)</b><ul>${s.neubau.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
          <div class="zweispaltig">
            <div><p class="klein-titel">Teile</p><div class="teilchips">${s.teile.map(teilLink).join('')}</div></div>
            <div><p class="klein-titel">Werkzeug und Material</p><p class="werkzeug-text">${esc(s.werkzeug)}</p></div>
          </div>
          <p class="klein-titel">Handgriffe</p>
          <ol class="handgriffe">${s.handgriffe.map((h, i) => { const k = s.nr + '-' + i; return `<li class="${Z.hg[k] ? 'erledigt' : ''}"><span>${esc(h)} ${vonWem('hg', k)}</span><label class="haken" ><input type="checkbox" data-hg="${k}" ${Z.hg[k] ? 'checked' : ''} aria-label="Handgriff ${i + 1} erledigt"></label></li>`; }).join('')}</ol>
          ${s.abschnitt === 'kabel' ? `<a class="knopf zweit" style="width:100%;margin-top:14px" href="#kabel">Pinbelegung mit Bild (Kabel anschließen) →</a>` : ''}
          ${s.link ? `<a class="knopf gross" style="width:100%;margin-top:14px" href="${esc(s.link)}">Zur Lötanleitung (${D.loeten.karten.length} Bauteil-Karten) →</a>` : ''}
          ${s.cmd ? `<p class="klein-titel">Befehl</p><pre class="cmd">${esc(s.cmd)}</pre>` : ''}
          ${s.pruefen ? `<div class="pruefen"><b>Prüfen</b>${esc(s.pruefen)}</div>` : ''}
          ${s.warn.map(w => `<div class="warnung"><b>Achtung</b>${esc(w)}</div>`).join('')}
          <button class="knopf gross erledigt-knopf ${Z.fertig[s.nr] ? 'ist' : ''}" type="button" id="erledigt" data-nr="${s.nr}" ${z === 'gesperrt' || z === 'neu' ? 'disabled' : ''}>${Z.fertig[s.nr] ? '✓ Erledigt – zurücknehmen' : z === 'gesperrt' || z === 'neu' ? 'Erst Maße / neue Dateien' : 'Schritt erledigt'}</button>
          ${vonWem('fertig', s.nr, true) ? `<p class="detail" style="margin:8px 0 0">${vonWem('fertig', s.nr, true)}</p>` : ''}
          <div class="blaettern">
            ${s.nr > 1 ? `<a class="knopf zweit gross" href="#schritt-${s.nr - 1}">← Zurück</a>` : '<span></span>'}
            ${s.nr < D.schritte.length ? `<a class="knopf gross" href="#schritt-${s.nr + 1}">Weiter →</a>` : '<span></span>'}
          </div>
          <p class="quelle">Quelle: ${esc(s.quelle)}</p>
        </article>
      </div>`;
  };

  V.druck = () => {
    const P = D.druck, jetzt = P.teile.filter(t => t.status === 'jetzt'), nachP7 = P.teile.filter(t => t.status === 'nach_p7'),
      masse = P.teile.filter(t => t.status === 'masse'), wartet = P.teile.filter(t => t.status === 'wartet');
    const p7ok = !!Z.fertig[P.p7_schritt];
    const dl = (pfad, text, kb, zweit) => IM_ARTIFACT ? `<a class="knopf${zweit ? ' zweit' : ''}" href="${esc(GH + pfad)}" target="_blank" rel="noopener">${text}<span class="mono zahl-leise">${kb} KB ↗</span></a>` : `<a class="knopf${zweit ? ' zweit' : ''}" href="${esc(pfad)}" download>${text}<span class="mono zahl-leise">${kb} KB</span></a>`;
    const teilZ = t => {
      const offen = t.masse.filter(id => !hatWert(MASS[id])).sort(natur);
      const z = t.status === 'masse' ? (offen.length ? 'gesperrt' : 'neu') : t.status;
      return `<div class="druckteil">
        <div class="t-nr">${gr(TEIL[t.nr])}<a class="mono" href="#teil-${encodeURIComponent(t.nr)}">${esc(t.nr)}</a></div>
        <div class="dt-name"><b>${esc(t.name)}</b><span class="detail mono">${esc(t.groesse)}</span>
          ${t.platte ? `<span class="detail">auf <a href="#platte-${t.platte}">Platte ${t.platte}</a></span>` : ''}${''}</div>
        <div class="dt-aktion">
          ${t.datei ? dl(t.datei, 'STL', t.kb, true) : ''}${t.hinweis ? `<span class="detail">${esc(t.hinweis)}</span>` : ''}
          ${z === 'nach_p7' && !p7ok ? `<span class="pille warn">erst wenn P7 passt</span>` : ''}
          ${z === 'gesperrt' ? `<span class="detail">Maße eintragen:</span><div class="chips">${offen.map(id => `<a class="pille stopp" href="#mass-${id}">${esc(id)}</a>`).join('')}</div>` : ''}
          ${z === 'neu' ? `<span class="pille warn">Maße da – Claude rechnet neu, Datei folgt</span>` : ''}
          ${t.gedruckt != null ? `<span class="pille gut">gedruckt (Foto ${esc(P.stand_foto.datum.slice(0, 6))})</span>${t.gedruckt ? `<span class="detail">${esc(t.gedruckt)}</span>` : ''}` : ''}
          ${t.schritt ? `<a class="detail" href="#schritt-${t.schritt}">Schritt ${t.schritt} →</a>` : ''}
        </div></div>`;
    };
    const masseOffen = [...new Set(masse.flatMap(t => t.masse))].filter(id => !hatWert(MASS[id])).sort(natur);
    return `
      <header class="seitenkopf kopf-zeile"><div><p class="oberzeile">Stand 28.12.2026</p><h1>3D-Druck</h1>
        <p class="unter">Oben hakt ihr jedes Teil einzeln ab. Sag Claude, welcher Drucker frei ist, dann öffnet er die passende Datei. Darunter liegen die älteren Platten, falls ein Teil kaputtgeht.</p></div></header>
      <div id="d-liste">${bDruckHtml()}</div>
      <h2 class="gruppen-kopf" id="druck-jetzt"><span class="pille gut">X1C</span>Ältere Platten als Ersatz</h2>
      <p class="detail" style="margin-top:-4px">Nur falls ein Teil kaputtgeht. Platte 2 (alte LED-Module) und Platte 5 (altes Modulfach P2) sind entfernt, weil sie nicht mehr passen. Habt ihr sie oder das ZIP vom 04.12. noch auf einem Rechner: bitte nicht drucken. In Bambu Studio öffnen („als ein Objekt laden?“ → Nein) und NICHT auf „Anordnen“ drücken. Profil 0.20mm Standard @BBL X1C, PLA Basic.</p>
      <div class="platten">${P.platten.map(p => `<article class="karte platte" id="platte-${p.nr}">
        <div class="platte-bild">${bild('platte_' + p.nr, 'Vorschau Platte ' + p.nr)}</div>
        <div class="platte-text">
          <div class="kennung"><span class="phase-nr">${p.nr}</span><h3>${esc(p.titel)}</h3></div>
          <p class="detail">${esc(p.material)} · ca. ${p.gramm} g · höchstes Teil ${p.hoehe} mm</p>
          <div class="teilchips">${p.teile.map(teilLink).join('')}</div>
          <div class="pruefen klein"><b>Einstellung</b>${esc(p.einstellung)}</div>
          <div class="knopfreihe">${dl(p.datei, 'Platte ' + p.nr + ' (3MF)', p.kb)}${p.schritt ? `<a class="knopf zweit" href="#schritt-${p.schritt}">Schritt ${p.schritt}</a>` : ''}</div>
        </div></article>`).join('')}</div>
      <h2 class="gruppen-kopf" id="druck-teile"><span class="pille gut">STL</span>Einzelne Teile als STL<span class="detail">${jetzt.length + nachP7.length}</span></h2>
      <p class="detail" style="margin-top:-4px">Falls du selbst anordnen willst. P7, Deckel, Klappe und Fußplatte sind auf dem Stand vom 25.12.2026.</p>
      <div class="karte liste-druck">${jetzt.concat(nachP7).map(teilZ).join('')}</div>
      ${masse.length ? `<h2 class="gruppen-kopf" id="druck-masse"><span class="pille stopp">Maße</span>Braucht erst noch Maße<span class="detail">${masse.length}</span></h2>
      <div class="sperre"><b>Noch nicht drucken – die alten Dateien passen nicht sicher</b>Trag die Maße ein. Danach rechnet Claude die Teile neu.
        ${masseOffen.length ? `<div class="chips">${masseOffen.map(id => `<a class="pille stopp" href="#mass-${id}">${esc(id)}</a>`).join('')}</div>` : ''}</div>
      <div class="karte liste-druck">${masse.map(teilZ).join('')}</div>` : ''}
      ${wartet.length ? `<h2 class="gruppen-kopf" id="druck-wartet"><span class="pille warn">wartet</span>Wird noch angepasst</h2>
        <div class="warnung"><b>Pumpenhalter wird angepasst</b>Die Pumpe ist entschieden (370-Mini-Membranpumpe, 58 mm lang). Der Halter P30 im Modell ist für 38 mm – Claude passt ihn an, dann kommt hier die Datei. Die alte Datei nicht drucken.</div>
        <div class="karte liste-druck">${wartet.map(teilZ).join('')}</div>` : ''}`;
  };

  const fehltTeil = k => k.zusatz_d && !k.foto_geloetet && !k.teile.every(nr => Z.vorhanden[nr]);
  const fehltHtml = k => `<div class="fehlt-hinweis"><span class="pille stopp">fehlt – bestellt?</span> ${esc(k.refs.join(', '))} ${esc(k.ohm_text || k.wert)} war nicht im Bestand (steht auf der Zusatz-Einkaufsliste D). Wenn es da ist: in der <a href="#loeten-teile">Teileliste</a> abhaken.${D.bestellung ? ' Bestellung ist vorbereitet, Joshi bestellt selbst.' : ''}</div>`;
  V.loeten = () => {
    const Lt = D.loeten, K = Lt.karten, X = window.MBX;
    const fertigRefs = K.filter(k => Z.loet[k.id] && k.art !== 'leer').flatMap(k => k.refs);
    const n = K.filter(k => Z.loet[k.id]).length, p = Math.round(100 * n / K.length), weiter = K.find(k => !Z.loet[k.id]);
    const karte = (k, i) => {
      const fertigVorher = K.slice(0, i).filter(x => x.art !== 'leer').flatMap(x => x.refs);
      const ist = !!Z.loet[k.id];
      return `<article class="karte loetkarte${ist ? ' erledigt' : ''}" id="loeten-${k.id}">
        <div class="lk-kopf"><span class="phase-nr${ist ? ' fertig' : ''}">${ist ? '✓' : i + 1}</span><div><p class="klein-titel" style="margin:0">${esc(k.gruppe)}</p>
          <h2>${k.art === 'sicht' ? 'Sichtprüfung' : esc(k.refs.join(', '))}${k.wert ? ` <span class="mono akz">${esc(k.ohm_text || k.wert)}</span>` : ''}${k.anzahl > 1 ? ` <span class="pille">${k.anzahl} Stück</span>` : ''}</h2></div></div>
        ${fehltTeil(k) ? fehltHtml(k) : ''}
        ${k.foto_geloetet && !ist ? `<div class="pruefen klein"><b>Laut Foto vom ${esc(Lt.stand_foto.datum)} schon eingelötet</b>Wenn das stimmt: unten abhaken.</div>` : ''}
        ${k.stopp ? `<div class="sperre"><b>Achtung</b>${esc(k.stopp)}</div>` : ''}
        ${k.warn_foto ? `<div class="warnung"><b>Achtung (Fotos ${esc(Lt.stand_foto.datum)})</b>${esc(k.warn_foto)}</div>` : ''}
        ${k.art === 'leer' && !k.foto_geloetet ? '<div class="sperre"><b>Erst NICHT einlöten</b>Die BME280-Platinen haben eigene Pull-up-Widerstände. R7 und R8 nur einlöten, wenn der BME280 beim Test nicht erkannt wird.</div>' : ''}
        <div class="lk-bilder">
          <figure class="lk-platine">${X.platineSvg(k.refs, fertigVorher)}<figcaption>${k.refs.length ? 'Hier kommt es hin (leuchtet). Grau = schon gelötet.' + (k.art !== 'widerstand' && k.art !== 'keramik' && k.art !== 'leer' ? ' Der Kreis markiert Pin 1 / das eckige Pad.' : '') : 'Ganze Platine prüfen.'}</figcaption></figure>
          <figure class="lk-teil">${X.BAUTEIL[k.art](k)}<figcaption>${k.art === 'widerstand' || k.art === 'leer' ? `Farbringe ${esc(k.ohm_text)}: ${k.ringe4.slice(0, 3).map(r => r[0]).join(' – ')} – gold. Bei 5 Ringen: ${k.ringe5.slice(0, 4).map(r => r[0]).join(' – ')} (+ braun).` : esc(k.beachten || '')}</figcaption></figure>
        </div>
        ${k.aufgabe ? `<p class="detail"><b>Wofür:</b> ${esc(k.aufgabe)}</p>` : ''}
        <ol class="handgriffe">
          ${k.art === 'sicht' ? `<li><span>${esc(k.info)}</span></li>` : `
          ${k.messen ? `<li><span>Vorher messen – ${esc(k.messen)}. Farbringe verwechselt man leicht.</span></li>` : ''}
          <li><span>Von oben (Seite mit der Schrift) in die leuchtenden Löcher stecken${k.beachten && k.art !== 'widerstand' ? ' – ' + esc(k.beachten) : ''}.</span></li>
          ${k.info && !k.messen ? `<li><span>${esc(k.info)}</span></li>` : ''}
          <li><span>Platine umdrehen, Beine leicht spreizen, jedes Bein löten (siehe Animation „Lötstelle“).</span></li>
          <li><span>Beine direkt über der Lötstelle abknipsen.</span></li>`}
        </ol>
        ${k.warn ? `<div class="warnung"><b>Achtung</b>${esc(k.warn)}</div>` : ''}
        ${vonWem('loet', k.id, true) ? `<p class="detail" style="margin:10px 0 0">${vonWem('loet', k.id, true)}</p>` : ''}
        <button type="button" class="knopf gross erledigt-knopf ${ist ? 'ist' : ''}" data-loet="${k.id}">${ist ? '✓ Gelötet – zurücknehmen' : k.art === 'leer' ? (k.foto_geloetet ? 'Abhaken – ist schon drin' : 'Verstanden – frei gelassen') : k.art === 'sicht' ? 'Sichtprüfung fertig' : 'Gelötet'}</button>
      </article>`;
    };
    return `
      <header class="seitenkopf kopf-zeile"><div><p class="oberzeile">Steuerplatine 100 × 90 mm · ${K.length} Karten</p><h1>Lötanleitung</h1>
        <p class="unter">Jedes Bauteil mit Bild: wo es hinkommt, wie herum es gehört und was du prüfst. Reihenfolge von flach nach hoch – so liegt die Platine immer plan. Lötkolben auf 350 °C (bleifreies Lot).</p></div>
        ${weiter ? `<a class="knopf" href="#loeten-${weiter.id}">Weiter bei Karte ${K.indexOf(weiter) + 1} →</a>` : ''}</header>
      <section class="karte masse-kopf"><div><b class="kennzahl">${n} / ${K.length}</b><span class="detail">Karten erledigt</span>${balken(p)}</div>
        <div class="detail">${K.filter(fehltTeil).length ? `<span class="pille stopp">${K.filter(fehltTeil).length} Karten: Teil fehlt</span> ` : ''}Platine noch nicht da oder schon bestückt? Im Bauabschnitt „Platine löten“ kannst du den Abschnitt überspringen.</div>
        <div class="knopfreihe"><a class="knopf zweit" href="${TECHNIK}#platine">Platine in 3D (was fehlt noch?)</a><a class="knopf zweit" href="#schritt-${(D.schritte.find(x => x.abschnitt === 'loeten') || {}).nr}">Zum Bauschritt</a></div></section>
      ${Lt.stand_foto ? `<section class="karte rand-akz"><h2>Stand laut Fotos vom ${esc(Lt.stand_foto.datum)}</h2>
        <p><b>Gelötet:</b> ${esc(Lt.stand_foto.geloetet)}</p><p><b>Noch leer:</b> ${esc(Lt.stand_foto.leer)}</p>
        <div class="sperre"><b>Vor dem Weiterlöten</b>ESP32 aus J7/J8 herausziehen – Hitze und Lötspritzer können ihn beschädigen. Erst in Schritt ${Lt.esp_schritt} wieder einstecken.</div>
        <div class="warnung"><b>Zuerst</b>MOSFETs Q1/Q2/Q4 senkrecht aufrichten (<a href="#loeten-${(K.find(k => k.art === 'mosfet') || {}).id}">Karte</a>) und kurz die Spannung auf C1 ansehen – 16 V ist ok (<a href="#loeten-${(K.find(k => k.refs[0] === 'C1') || {}).id}">Karte</a>).</div>
        <p class="detail">${esc(Lt.stand_foto.bme)}</p>
        <p class="detail">Die Haken auf den Karten setzt ihr selbst – die Seite hakt nichts automatisch ab.</p></section>` : ''}
      <div class="zwei-spalten">
        <section class="karte"><h2>Die Platine</h2>${bild('platine_oben', 'Steuerplatine von oben')}<p class="detail">Bestückt wird nur von oben (Seite mit der Schrift), gelötet unten.</p></section>
        <section class="karte"><h2>Werkzeug und Schutz</h2>${(Lt.werkzeug || []).map(w => `<p class="klein-titel">${esc(w.gruppe)}</p><ul class="liste-einfach">${w.teile.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</section>
      </div>
      <h2 class="gruppen-kopf" id="loeten-teile">Teileliste – alles, was auf die Platine kommt</h2>
      <p class="detail" style="margin-top:-4px">Erst alles suchen und abhaken, dann in der Reihenfolge der Karten in Becher sortieren. Der Haken ist derselbe wie in der Teileliste.</p>
      <div class="karte loet-teile">${K.filter(k => k.art !== 'sicht').map((k, i) => { const nr = (D.teile.find(t => t.karte === k.id) || {}).nr;
        return `<div class="lt-zeile"><div class="lt-bild">${X.BAUTEIL[k.art](k)}</div><div class="lt-text"><b class="mono">${esc(k.refs.join(', '))}</b> <span class="akz mono">${esc(k.ohm_text || k.wert)}</span> <span class="pille">${k.anzahl}×</span>
          <span class="detail">${esc(k.art === 'widerstand' || k.art === 'leer' ? 'Ringe: ' + k.ringe4.slice(0, 3).map(r => r[0]).join(' – ') + ' – gold' : k.beachten || k.aufgabe)}</span>${k.art === 'leer' ? (k.foto_geloetet ? '<span class="pille">laut Foto drin – ok</span>' : '<span class="pille stopp">erst nicht einlöten</span>') : ''}${fehltTeil(k) ? '<span class="pille stopp">fehlt – bestellt?</span>' : ''}</div>
          ${nr ? `<label class="haken"><input type="checkbox" data-teil="${esc(nr)}" ${Z.vorhanden[nr] ? 'checked' : ''} aria-label="vorhanden"></label>` : ''}</div>`; }).join('')}
        ${['K32', 'E04'].map(nr => { const t = TEIL[nr]; return t ? `<div class="lt-zeile"><div class="lt-bild">${teilBild(t)}</div><div class="lt-text"><b class="mono">${esc(nr)}</b> ${esc(t.name)}</div><label class="haken"><input type="checkbox" data-teil="${esc(nr)}" ${Z.vorhanden[nr] ? 'checked' : ''} aria-label="vorhanden"></label></div>` : ''; }).join('')}</div>
      <h2 class="gruppen-kopf" id="loeten-technik">So lötest du – 4 kurze Animationen</h2>
      <div class="technik">${window.MBX.TECHNIK.map(t => `<figure class="karte">${t.svg}<figcaption><b>${esc(t.titel)}</b>${esc(t.text)}</figcaption></figure>`).join('')}</div>
      <h2 class="gruppen-kopf">Bauteil für Bauteil</h2>
      ${K.map(karte).join('')}
      <section class="karte rand-akz" style="margin-top:12px"><h2>Danach: zwei Prüfungen ohne ESP32</h2>
        ${Lt.pruefen.map(([t, info, soll]) => `<p><b>${esc(t)}</b><br>${esc(info)}</p><div class="pruefen klein"><b>Soll</b>${esc(soll)}</div>`).join('')}
        <a class="knopf" style="margin-top:12px" href="#schritt-${(D.schritte.find(x => x.abschnitt === 'test') || {}).nr}">Weiter mit „Test ohne Last“ →</a></section>`;
  };

  // ---------------------------------------------------------------- Meilensteine und Erfolge
  const PLATINE_TEILE = () => D.teile.filter(t => t.gruppe === 'P' || t.nr === 'K32');
  const schritteVon = ab => D.schritte.filter(s => s.abschnitt === ab);
  const ftAufgaben = () => D.freitag.bloecke.flatMap((b, bi) => b.aufgaben.map((a, ai) => ({ id: bi + '-' + ai, wer: a[0], text: a[1], link: a[2], erfolg: a[3], fertig: a[4] || '', block: b, bi, karten: (D.freitag.karten || {})[bi + '-' + ai] })));
  // Aufgaben, die nur aus Lötkarten bestehen, ergeben sich aus den Karten – ein eigener Haken zählt dort nicht.
  const ftFertig = a => a.karten ? a.karten.every(id => Z.loet[id]) : !!Z.ft[a.id];
  const ftErfolg = id => ftAufgaben().some(a => a.erfolg === id && ftFertig(a));
  function meilensteine() {
    const fertigAlle = l => l.length && l.every(erledigt);
    const test = schritteVon('test');
    return [
      { id: 'teile', titel: 'Platinenteile da', ok: PLATINE_TEILE().every(t => Z.vorhanden[t.nr]) || ftErfolg('teile'), link: '#loeten-teile' },
      { id: 'gelötet', titel: 'Platine gelötet', ok: D.loeten.karten.every(k => Z.loet[k.id]) || ftErfolg('gelötet') || Z.bestueckt, link: '#loeten' },
      { id: 'lebt', titel: 'Platine lebt', ok: fertigAlle(test) || ftErfolg('lebt'), link: '#schritt-' + (test[test.length - 1] || {}).nr },
      { id: 'masse', titel: 'Maße komplett', ok: D.masse.filter(m => m.blockiert).every(hatWert) || ftErfolg('masse'), link: '#masse' },
      { id: 'druck', titel: 'Erste Druckteile', ok: schritteVon('druck').slice(0, 7).every(erledigt) || ftErfolg('druck'), link: '#druck' },
      { id: 'kammer', titel: 'Kammer steht', ok: fertigAlle(schritteVon('kammer')), link: '#schritt-' + schritteVon('kammer')[0].nr },
      { id: 'elektronik', titel: 'Elektronik drin', ok: fertigAlle(schritteVon('elektronik')), link: '#schritt-' + schritteVon('elektronik')[0].nr },
      { id: 'fertig', titel: 'Messbox fertig', ok: fertigAlle(schritteVon('ende')), link: '#schritt-' + schritteVon('ende')[0].nr }];
  }
  const meilensteinLeiste = (liste) => `<ol class="meilensteine">${liste.map((m, i) => `<li class="${m.ok ? 'ok' : ''}"><a href="${m.link}"><span class="m-punkt">${m.ok ? '✓' : i + 1}</span><span class="m-text">${esc(m.titel)}</span></a></li>`).join('')}</ol>`;
  let vorherOk = null;
  function feiern(still) {      // still: kam vom Team, nicht von einem Tipp hier
    const jetzt = meilensteine().filter(m => m.ok).map(m => m.id);
    if (vorherOk && !still) jetzt.filter(id => !vorherOk.includes(id)).forEach(id => toast('Meilenstein geschafft: ' + meilensteine().find(m => m.id === id).titel));
    vorherOk = jetzt;
  }
  function toast(text) {
    $$('.toast').forEach(x => x.remove()); const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status');
    el.innerHTML = `<span class="konfetti" aria-hidden="true">${'<i></i>'.repeat(14)}</span><b>🎉 ${esc(text)}</b>`;
    document.body.append(el); setTimeout(() => el.classList.add('weg'), 3200); setTimeout(() => el.remove(), 3800);
  }

  // ---------------------------------------------------------------- Heute: alle Teile einmal abhaken
  const H = D.heute, HT = H.bereiche.flatMap(b => b.teile.map(t => ({ ...t, b: b.id }))), HTEIL = Object.fromEntries(HT.map(t => [t.id, t]));
  // Z.vorhanden['heute-<id>']: true = da, 'fehlt' = hab ich nicht, kein Eintrag = noch nicht geschaut
  const hKey = id => 'heute-' + id, hStand = t => { const w = Z.vorhanden[hKey(t.id)]; return w === 'fehlt' ? 'fehlt' : w ? 'da' : ''; };
  const hDa = t => hStand(t) === 'da', hFehlt = t => hStand(t) === 'fehlt', hOk = t => hStand(t) !== '';
  let hOffen = null, hNurOffene = false;
  const hHaken = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17.5 19.5 7"/></svg>';
  const hKreuz = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const hKnopf = t => `<button type="button" class="h-knopf" data-heute="${t.id}" data-w="da" aria-pressed="${hDa(t)}" aria-label="${esc(t.n)}: Hab ich">${hDa(t) ? hHaken : ''}Hab ich</button><button type="button" class="h-knopf nein" data-heute="${t.id}" data-w="fehlt" aria-pressed="${hFehlt(t)}" aria-label="${esc(t.n)}: Hab ich nicht">${hFehlt(t) ? hKreuz : ''}Hab ich nicht</button>`;
  const hPille = t => ['druck', 'haus'].includes(t.s) && !hDa(t) ? `<span class="h-status ${H.status[t.s][1]}">${esc(H.status[t.s][0])}</span>` : '';
  const hQuelle = t => `${t.notiz ? `<p class="h-notiz"><b>Merken:</b> ${esc(t.notiz)}</p>` : ''}<p class="h-quelle${t.s === 'offen' ? ' offen' : ''}">${esc(t.q)}</p>`;
  const hKarte = t => `<li class="h-teil ${hStand(t)}" data-st="${hStand(t)}" data-h="${t.id}">
      <button type="button" class="h-bild" data-drei="${t.id}" aria-label="${esc(t.n)} in 3D ansehen"><img src="heute/${t.id}.webp?v=${H.v}" alt="" width="800" height="600" loading="lazy" decoding="async"><span class="h-3d" aria-hidden="true">3D</span></button>
      <div class="h-text"><b>${t.m > 1 ? `<span class="h-menge">${t.m} ×</span> ` : ''}${esc(t.n)}</b><span>${esc(t.w)}</span><span class="h-st">${hPille(t)}</span></div>
      <div class="h-fuss">${hKnopf(t)}</div>${hQuelle(t)}</li>`;
  V.abhaken = () => {
    if (hOffen === null) { const e = H.bereiche.find(b => b.teile.some(t => !hOk(t))); hOffen = e ? e.id : ''; }
    return `${bWeiche('abhaken')}${bUnter('abhaken')}<header class="seitenkopf h-kopf"><h1>Teile abhaken</h1>
        <p class="unter">Liegt das Teil vor dir? Tippe auf <b>Hab ich</b> oder <b>Hab ich nicht</b>. Tippe auf das Bild, um es in 3D zu drehen.</p></header>
      <div class="h-stand"><div class="h-stand-zeile"><b><span id="h-zahl"></span></b><label class="haken"><input type="checkbox" id="h-offene" ${hNurOffene ? 'checked' : ''}><span>nur offene zeigen</span></label></div>
        <div class="balken h-balken"><i id="h-balken"></i><i id="h-balken-f"></i></div></div>
      <div id="h-fertig" class="h-fertig" hidden><b>Alles abgehakt!</b><span id="h-fehlliste"></span><a class="knopf gross" href="#anleitung">Zur Anleitung</a></div>
      <div class="h-bereiche${hNurOffene ? ' nur-offen' : ''}">${H.bereiche.map(b => `<section class="h-bereich" id="h-${b.id}"><h2><button type="button" class="h-auf" data-auf="${b.id}" aria-expanded="${hOffen === b.id}" aria-controls="hl-${b.id}">
          <span class="h-titel">${esc(b.titel)}</span><span class="h-zaehler" data-hz="${b.id}"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></h2>
          <ul class="h-liste" id="hl-${b.id}" ${hOffen === b.id ? '' : 'hidden'}>${b.teile.map(hKarte).join('')}</ul></section>`).join('')}</div>
      <p class="team-status h-team" data-team-status data-art="${esc((window.MBTEAM_STATUS || {}).art || 'laden')}">${esc((window.MBTEAM_STATUS || {}).text || 'Verbinde …')}</p>`;
  };
  // Haken und Zähler auffrischen, ohne die Seite neu zu zeichnen (sonst springen die Bilder)
  function heuteStand() {
    if (!$('#h-zahl')) return;
    const da = HT.filter(hDa).length, fl = HT.filter(hFehlt), ok = da + fl.length;
    $('#h-zahl').innerHTML = `${da} da${fl.length ? ` · <span class="h-rot">${fl.length} ${fl.length === 1 ? 'fehlt' : 'fehlen'}</span>` : ''} · ${HT.length - ok} offen`;
    $('#h-balken').style.width = (100 * da / HT.length) + '%'; $('#h-balken-f').style.width = (100 * fl.length / HT.length) + '%';
    $('#h-fertig').hidden = ok < HT.length; $('#h-fehlliste').textContent = fl.length ? 'Das fehlt noch: ' + fl.map(t => t.n).join(', ') + '.' : '';
    H.bereiche.forEach(b => {
      const n = b.teile.filter(hOk).length, f = b.teile.filter(hFehlt).length, alle = n === b.teile.length, z = $(`[data-hz="${b.id}"]`);
      z.innerHTML = (alle ? (f ? '' : hHaken + 'alles da') : `${n} von ${b.teile.length}`) + (f ? `${alle ? '' : ' · '}<span class="h-rot">${f} ${f === 1 ? 'fehlt' : 'fehlen'}</span>` : '');
      z.classList.toggle('fertig', alle && !f); $('#h-' + b.id).classList.toggle('alles-da', alle);
    });
    $$('.h-teil').forEach(el => { const t = HTEIL[el.dataset.h], st = hStand(t); if (el.dataset.st === st) return; el.dataset.st = st; el.classList.toggle('da', st === 'da'); el.classList.toggle('fehlt', st === 'fehlt'); el.querySelector('.h-fuss').innerHTML = hKnopf(t); el.querySelector('.h-st').innerHTML = hPille(t); });
    bZahl();
    const dk = $('#drei .h-fuss'); if (dk && dreiId) dk.innerHTML = hKnopf(HTEIL[dreiId]);
  }
  let hWartet = null;
  function heuteSetzen(id, w) {   // w = 'da' oder 'fehlt'; nochmal tippen nimmt es zurück
    if (teamAktiv() && !ICH()) { hWartet = [id, w]; const d = $('#drei'); if (d && d.open) d.close(); anmeldung(true); return; }
    const t = HTEIL[id], neu = hStand(t) === w ? false : w === 'fehlt' ? 'fehlt' : true, b = H.bereiche.find(x => x.id === t.b), vorher = b.teile.every(hDa);
    if (neu) Z.vorhanden[hKey(id)] = neu; else delete Z.vorhanden[hKey(id)];
    team('vorhanden', hKey(id), neu); speichern();
    const imFokus = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.heute === id, inDrei = document.activeElement && document.activeElement.closest && document.activeElement.closest('#drei');
    if (ansicht === 'anleitung') bauStand(); else heuteStand();
    if (imFokus) { const k = $(`${inDrei ? '#drei' : '.h-teil[data-h="' + id + '"]'} [data-w="${w}"]`); if (k) k.focus({ preventScroll: true }); }
    if (neu === true && !vorher && b.teile.every(hDa)) toast(HT.every(hDa) ? 'Alle Teile sind da!' : b.titel + ': alles da');
  }
  function heuteAuf(id) {
    hOffen = hOffen === id ? '' : id;
    H.bereiche.forEach(b => { const an = hOffen === b.id; $(`[data-auf="${b.id}"]`).setAttribute('aria-expanded', an); $('#hl-' + b.id).hidden = !an; });
    if (hOffen) $('#h-' + id).scrollIntoView({ block: 'start', behavior: 'auto' });
  }
  // 3D-Ansicht (model-viewer lädt erst beim ersten Öffnen)
  let dreiId = null, mvLaden = null;
  const modelViewer = () => mvLaden = mvLaden || import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.1.0/dist/model-viewer.min.js').catch(e => { mvLaden = null; throw e; });
  function dreiZeigen(id) {
    const t = HTEIL[id]; let d = $('#drei');
    if (!d) { d = document.createElement('dialog'); d.id = 'drei'; d.className = 'drei'; d.setAttribute('aria-labelledby', 'drei-name'); document.body.append(d); d.addEventListener('close', () => { const z = dreiId; dreiId = null; d.innerHTML = ''; const k = $(`[data-drei="${z}"]`); if (k) k.focus({ preventScroll: true }); }); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }
    dreiId = id; const bild = `heute/${id}.webp?v=${H.v}`;
    d.innerHTML = `<div class="drei-kopf"><h2 id="drei-name">${t.m > 1 ? t.m + ' × ' : ''}${esc(t.n)}</h2><button type="button" class="drei-zu" data-drei-zu aria-label="Schließen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
      <div class="drei-buehne"><img src="${bild}" alt="${esc(t.n)}"><span class="drei-hinweis">3D lädt …</span></div>
      <div class="drei-fuss"><button type="button" class="knopf zweit" data-drei-weiter="-1" aria-label="Vorheriges Teil">‹</button><div class="h-fuss">${hKnopf(t)}</div><button type="button" class="knopf zweit" data-drei-weiter="1" aria-label="Nächstes Teil">›</button></div>${hQuelle(t)}`;
    if (!d.open) d.showModal();
    modelViewer().then(() => {
      if (dreiId !== id) return;
      const m = document.createElement('model-viewer'); m.src = `heute/${id}.glb?v=${H.v}`; m.alt = t.n + ' als drehbares 3D-Modell';
      for (const [k, v] of Object.entries({ 'camera-controls': '', 'touch-action': 'none', 'shadow-intensity': '0.9', 'shadow-softness': '0.8', exposure: '1.05', 'tone-mapping': 'neutral', 'camera-orbit': t.orbit || '-32deg 60deg auto', 'interaction-prompt': 'none', 'min-camera-orbit': 'auto 0deg auto', 'max-camera-orbit': 'auto 180deg auto' })) m.setAttribute(k, v);
      if (BEWEGT) { m.setAttribute('auto-rotate', ''); m.setAttribute('auto-rotate-delay', '1200'); m.setAttribute('rotation-per-second', '24deg'); }
      const b = d.querySelector('.drei-buehne'); b.append(m);
      m.addEventListener('load', () => { b.classList.add('bereit'); b.querySelector('.drei-hinweis').textContent = 'ziehen = drehen · zwei Finger = zoomen'; });
      m.addEventListener('error', () => { m.remove(); const x = b.querySelector('.drei-hinweis'); if (x) x.textContent = 'Die 3D-Ansicht konnte nicht laden. Hier siehst du das Bild.'; });
    }).catch(() => { const x = $('#drei .drei-hinweis'); if (x) x.textContent = 'Die 3D-Ansicht braucht Internet. Hier siehst du das Bild.'; });
  }
  function dreiWeiter(n) { const i = HT.findIndex(t => t.id === dreiId); dreiZeigen(HT[(i + n + HT.length) % HT.length].id); }
  document.addEventListener('keydown', e => { if (dreiId && !e.target.closest('model-viewer') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) dreiWeiter(e.key === 'ArrowRight' ? 1 : -1); });

  // ---------------------------------------------------------------- Anleitung: Karten sortieren sich nach den Haken von „Heute“
  // Fertig = Z.ft['bau-<id>']; Teile = Z.vorhanden['heute-<id>']
  const B = D.anleitung, BK = B.karten, BID = Object.fromEntries(BK.map(k => [k.id, k]));
  const bKey = id => 'bau-' + id, bDa = k => !!(Z.ft[bKey(k.id)] || k.tt && k.tt.length && k.tt.every(t => FT.schritt(Z.ft, k.id, t))), hName = id => HTEIL[id].n;
  const bFehlt = k => k.br.filter(i => hFehlt(HTEIL[i])), bOffen = k => k.br.filter(i => !hOk(HTEIL[i])), bVor = k => k.nach.filter(i => !bDa(BID[i]));
  const bDruckOffen = () => B.druck.filter(d => !d.sp).flatMap(d => d.t).filter(i => !FT.druck(Z, i)).length;
  const bLage = k => bDa(k) ? 'fertig' : bFehlt(k).length ? 'fehlt' : k.halt || bVor(k).length ? 'wartet' : bOffen(k).length || k.dr && bDruckOffen() ? 'offen' : 'geht';
  const bDauer = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '');
  const bListe = a => a.length > 3 ? a.slice(0, 3).join(', ') + ' und ' + (a.length - 3) + ' weitere' : a.join(', ');
  let bKarte = null;
  const MENUE = [['heute', 'Jetzt'], ['fehler.html', 'Fehler finden'], ['test.html', 'Testen'], ['anleitung', 'Bauanleitung'], ['haus.html', 'Modellhaus'], ['mehr', 'Mehr']];
  const bWeiche = an => `<nav class="b-weiche" aria-label="Seiten">${MENUE.map(([z, n]) => `<a href="${z.endsWith('.html') ? z : '#' + z}"${z === (an === 'abhaken' ? 'anleitung' : an === 'heute' || an === 'anleitung' ? an : 'mehr') ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
  const bUnter = an => `<nav class="b-unter" aria-label="Bauanleitung"><a href="#anleitung"${an === 'anleitung' ? ' aria-current="page"' : ''}><b>Bauplan</b><small id="b-z2"></small></a><a href="#abhaken"${an === 'abhaken' ? ' aria-current="page"' : ''}><b>Teile abhaken</b><small id="b-z1"></small></a></nav>`;
  function bZahl() {
    const a = $('#b-z1'), b = $('#b-z2'); if (!a) return;
    const ok = HT.filter(hOk).length, f = BK.filter(bDa).length, g = BK.filter(k => bLage(k) === 'geht' && !k.m).length;
    a.textContent = ok === HT.length ? 'alle abgehakt' : `${ok} von ${HT.length} abgehakt`; b.textContent = `${f} von ${BK.length} fertig` + (g ? `, ${g} ${g === 1 ? 'geht' : 'gehen'} jetzt` : '');
  }
  // „Erst: …“ nur, wenn die Karte davor in einem anderen Abschnitt steht, sonst sagt es schon die Reihenfolge
  const bGrund = k => { if (k.halt && !bDa(k)) return k.halt; const l = bLage(k), fe = bFehlt(k), v = bVor(k), o = bOffen(k);
    if (l === 'fehlt') return fe.every(i => HTEIL[i].b === 'druck') ? 'Wartet auf den Drucker: ' + bListe(fe.map(hName)) : 'Fehlt: ' + bListe(fe.map(hName));
    if (l === 'wartet') { const x = v.filter(i => BID[i].p !== k.p); return x.length ? 'Erst: ' + bListe(x.map(i => BID[i].t)) : ''; }
    return l === 'offen' ? (k.dr ? `Noch abhaken: ${bDruckOffen()} 3D-Druck-Teile` : `Noch abhaken: ${bListe(o.map(hName))}`) : ''; };
  function bZeile(k, nr, jetzt) {
    const l = bLage(k), grund = bGrund(k);
    return `<li class="b-zeile ${l}${jetzt ? ' jetzt' : ''}${k.te ? ' test' : ''}"><a href="#bau-${k.id}"><img src="anleitung/${k.id}.webp?v=${B.v}" alt="" width="1200" height="900" loading="lazy" decoding="async"><span class="b-zt">${k.te ? `<i class="b-test">${esc(k.te)}</i>` : ''}<b>${l === 'fertig' ? hHaken : ''}${nr}. ${esc(k.t)}</b><span>${jetzt ? '<em>Jetzt</em> ' : l === 'geht' ? '<em>Geht auch schon</em> ' : ''}etwa ${bDauer(k.z)}${k.w ? ', ' + esc(k.w) : ''}</span>${grund ? `<span class="b-grund">${esc(grund)}</span>` : ''}</span></a></li>`;
  }
  // ein Weg in Baureihenfolge (karten.py WEG), auch mit dem, was schon fertig ist
  function bListeHtml() {
    const jetzt = BK.find(k => bLage(k) === 'geht'), f = BK.filter(bDa).length, rest = BK.filter(k => !bDa(k)).reduce((s, k) => s + k.z, 0);
    const dr = B.dplan.map(([d, t]) => [d, t.filter(x => x[0].startsWith('karte:') ? !bDa(x[0].slice(6)) : !hDa(HTEIL[x[0]]))]).filter(x => x[1].length);
    return `<p class="b-rest">${f === BK.length ? 'Alles geschafft, die Box ist fertig!' : `${f} von ${BK.length} Karten fertig, noch etwa ${bDauer(rest)}`}</p>${jetzt ? `<p><a class="knopf gross b-weiter" href="#bau-${jetzt.id}">Weiter mit ${BK.indexOf(jetzt) + 1}. ${esc(jetzt.t)}</a></p>` : ''}`
      + `<nav class="b-tests" aria-label="Tests"><h2>Tests</h2>${BK.filter(k => k.te).map(k => `<a href="#bau-${k.id}"><i class="b-test">${esc(k.te)}</i><b>${bDa(k) ? hHaken : ''}${esc(k.t)}</b><small>${bDa(k) ? 'fertig' : bLage(k) === 'geht' ? 'geht jetzt' : esc(bGrund(k) || 'kommt später')}</small></a>`).join('')}</nav>`
      + B.plaetze.map((p, n) => { const L = BK.filter(k => k.p === p.id), d = L.filter(bDa).length; return `<section class="b-spalte"><h2>${n + 1}. ${esc(p.n)}<small>${d === L.length ? 'fertig' : `${d} von ${L.length} fertig`}</small></h2><ol>${L.map(k => bZeile(k, BK.indexOf(k) + 1, k === jetzt)).join('')}</ol></section>`; }).join('')
      + (dr.length ? `<section class="b-gruppe b-drucker"><h2>Noch zu drucken</h2><p>Das läuft nebenher. Alle Dateien: <a href="#bau-d2">Fehlende Druckteile drucken</a></p>${dr.map(([d, t]) => `<div><b>${esc(d)}</b><ol>${t.map(x => `<li>${esc(x[1])}</li>`).join('')}</ol></div>`).join('')}</section>` : '');
  }
  V.anleitung = () => {
    bKarte = null;
    return `${bWeiche('anleitung')}${bUnter('anleitung')}<header class="seitenkopf h-kopf"><h1>Bauplan</h1><p class="unter">Die Karten stehen in der Reihenfolge, in der gebaut wird. Was schon fertig ist, hat einen Haken. Seid ihr zu zweit, könnt ihr alles gleichzeitig machen, wo „Jetzt“ oder „Geht auch schon“ steht.</p><p><a class="knopf zweit" href="bau3d.html">Bauanleitung in 3D</a></p></header>
      <div id="b-liste" class="b-weg">${bListeHtml()}</div><div id="b-fotos"></div>${bTeam()}`;
  };
  const bTeam = () => `<p class="team-status h-team" data-team-status data-art="${esc((window.MBTEAM_STATUS || {}).art || 'laden')}">${esc((window.MBTEAM_STATUS || {}).text || 'Verbinde …')}</p>`;
  function bTeileHtml(k) {
    const z = (i, gut) => { const t = HTEIL[i], s = hStand(t); return `<li class="${s || 'frei'}"><button type="button" data-drei="${i}"><img src="heute/${i}.webp?v=${H.v}" alt="" width="800" height="600" loading="lazy"><span>${esc(t.n)}<small>${s === 'da' ? 'da' : s === 'fehlt' ? 'fehlt' : 'noch nicht abgehakt'}${gut ? ', geht auch ohne' : ''}</small></span></button></li>`; };
    const o = bOffen(k), fe = bFehlt(k);
    return (k.br.length || k.gut.length ? `<h2>Hinlegen</h2><ul class="b-teile">${k.br.map(i => z(i)).join('')}${k.gut.map(i => z(i, true)).join('')}</ul>` : '')
      + (o.length ? `<button type="button" class="knopf zweit b-alle" data-balle="${k.id}">${o.length === 1 ? 'Das offene Teil liegt da' : `Alle ${o.length} offenen Teile liegen da`}</button>` : '')
      + (fe.length ? `<div class="sperre"><b>Es fehlt: ${esc(fe.map(hName).join(', '))}</b>Mach solange eine andere Karte. Ist es da, tippe oben auf das Teil und drück Da.</div>` : '')
      + (bVor(k).length ? `<div class="warnung"><b>Vorher fertig machen</b>${bVor(k).map(i => `<a href="#bau-${i}">${esc(BID[i].t)}</a>`).join('<br>')}</div>` : '');
  }
  const DNAME = i => i === 'p32_rahmen' ? 'Rahmen P32 für das SpectroVis' : hName(i), DBILD = i => i === 'p32_rahmen' ? 'wofuer/p32.webp' : `heute/${i}.webp?v=${H.v}`, dDa = i => FT.druck(Z, i);
  const dZeile = i => `<li class="${dDa(i) ? 'ok' : ''}"><img src="${DBILD(i)}" alt="" width="800" height="600" loading="lazy"><b>${esc(DNAME(i))}</b><button type="button" class="f-haken" data-dfertig="${i}" aria-pressed="${dDa(i)}">${dDa(i) ? hHaken : ''}Fertig</button></li>`;
  function bDruckHtml() {
    const X = B.druck.map(d => ({ ...d, n: d.t.filter(dDa).length })), offen = X.filter(d => d.n < d.t.length), zu = X.filter(d => d.n === d.t.length), alle = X.reduce((q, d) => q + d.t.length, 0);
    const platte = d => `<section class="d-platte"><p>${esc(d.x)}.</p><ul>${d.t.map(dZeile).join('')}</ul>${d.d ? `<a class="knopf zweit" href="${esc(d.d)}" download>Druckdatei laden</a>` : ''}</section>`;
    return `<h2>Druckteile einzeln abhaken</h2><p class="b-grund">${X.reduce((q, d) => q + d.n, 0)} von ${alle} Teilen sind gedruckt. Teile auf derselben Platte stehen zusammen.</p>${offen.map(platte).join('')}${zu.length ? `<details class="d-zu"><summary>Schon gedruckt</summary>${zu.map(platte).join('')}</details>` : ''}`;
  }
  function druckSetzen(i) { if (ohneNamen(() => druckSetzen(i))) return; const an = !dDa(i); FT.setzeDruck(Z, i, an, team); speichern(); allesNeu(); if (an) toast(DNAME(i) + ' ist gedruckt'); }
  function fotoSetzen(n) { if (ohneNamen(() => fotoSetzen(n))) return; const an = FO.setze(Z.ft, n, team); speichern(); allesNeu(); const b = $(`[data-foto="${n}"]`); if (b && document.activeElement === document.body) b.focus({ preventScroll: true }); if (an) toast(`Foto ${n} ist gemacht`); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-foto]'); if (b) fotoSetzen(+b.dataset.foto); });
  const ohneNamen = nochmal => { if (teamAktiv() && !ICH()) { pWartet = nochmal; anmeldung(true); return true; } return false; };
  const allesNeu = () => { if (PSEITEN.includes(ansicht)) planStand(); else if (ansicht === 'druck') setzeD(); else bauStand(); };
  const setzeD = () => { const el = $('#d-liste'); if (!el) return; const z = el.querySelector('details'), auf = z && z.open; el.innerHTML = bDruckHtml(); if (auf && el.querySelector('details')) el.querySelector('details').open = true; };
  // ein einzelner Schritt der Karte
  function schrittSetzen(k, n) {
    if (ohneNamen(() => schrittSetzen(k, n))) return; const K = BID[k], an = !FT.schritt(Z.ft, k, K.tt[n]), alle = FT.setze(Z.ft, k, K.tt, n, an, (q, w) => team('ft', q, w)); speichern(); allesNeu(); if (an && alle) toast('Karte fertig: ' + K.t);
  }
  const bFuss = k => { const L = BK, i = L.indexOf(k), frei = x => !bDa(x) && !x.m && !x.halt && !bFehlt(x).length && bVor(x).every(v => v === k.id), n = L.slice(i + 1).find(frei) || L.slice(0, i).find(frei);
    return `<button type="button" class="knopf gross b-fertig${bDa(k) ? ' an' : ''}" data-bfertig="${k.id}" aria-pressed="${bDa(k)}">${bDa(k) ? hHaken + 'Fertig' : 'Karte ist fertig'}</button>${n ? `<a class="b-naechste" href="#bau-${n.id}"><small>Danach</small><b>${esc(n.t)}</b></a>` : ''}`; };
  V.baukarte = id => {
    const k = BID[id]; bKarte = id;
    return `<a class="zurueck" href="#anleitung">← Alle Karten</a><header class="seitenkopf b-kopf">${k.te ? `<i class="b-test">${esc(k.te)}</i>` : ''}<h1>${esc(k.t)}</h1><p class="unter">Karte ${BK.indexOf(k) + 1} von ${BK.length}, ${esc(B.plaetze.find(p => p.id === k.p).n)}, etwa ${bDauer(k.z)}${k.w ? ', ' + esc(k.w) : ''}</p></header>
      <div class="b-karte"><div class="b-sicht">${k.d3 ? `<a class="b-buehne b-weg3" href="bau3d.html#${id}-1" aria-label="Schritt für Schritt in 3D ansehen">` : '<div class="b-buehne" id="b-buehne">'}<img src="anleitung/${id}.webp?v=${B.v}" alt="Bild zu: ${esc(k.t)}" width="1200" height="900">${k.d3 ? '<span>In 3D ansehen</span></a>' : '</div>'}
        ${k.leg.length ? `<ul class="b-leg">${k.leg.map(l => `<li><i class="${l[1]}"></i>${esc(l[0])}</li>`).join('')}</ul>` : ''}
        ${k.d3 ? `<a class="knopf gross b-start3" href="bau3d.html#${id}-1">Schritt für Schritt in 3D</a>` : k.o ? `<button type="button" class="knopf zweit" id="b-drei" aria-pressed="false">${k.leg.some(l => l[2]) ? 'Einbau in 3D abspielen' : 'In 3D drehen'}</button>` : ''}</div>
      <div class="b-text"><div id="b-teile">${bTeileHtml(k)}</div><h2>So geht es</h2>${k.st ? `<ol class="b-schritte">${k.st.map((s, i) => `<li><a href="bau3d.html#${id}-${i + 1}" aria-label="Schritt ${i + 1} in 3D ansehen"><img src="anleitung/${id}-${i + 1}.webp?v=${B.v}" alt="Bild zu: ${esc(s[0])}" width="960" height="680" loading="lazy"><span>3D</span></a><h3><i>${i + 1}</i>${esc(s[0])}</h3><p>${esc(s[1])}</p><button type="button" class="f-haken" data-sfertig="${id}|${i}" aria-pressed="false">Fertig</button><div data-fotipp="${id}|${i + 1}"></div></li>`).join('')}</ol>` : `<ol class="b-so">${k.so.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${(k.tt || []).map((t, i) => `<div data-fotipp="${id}|${i + 1}"></div>`).join('')}${k.tt ? `<h3>Schritte einzeln abhaken</h3><ul class="p-einzeln">${k.tt.map((t, i) => `<li><a href="bau3d.html#${id}-${i + 1}">${esc(t)}</a><button type="button" class="f-haken" data-sfertig="${id}|${i}" aria-pressed="false">Fertig</button></li>`).join('')}</ul>` : ''}`}
        ${k.datei ? `<p><a class="knopf zweit" href="${esc(k.datei)}" download>Druckdatei laden</a></p>` : ''}
        ${k.a ? `<div class="warnung"><b>Achtung</b>${esc(k.a)}</div>` : ''}${k.tab ? `<div class="b-tab">${k.tab}</div>` : ''}${k.dr ? `<div id="b-druck">${bDruckHtml()}</div>` : ''}
        <div class="pruefen"><b>Fertig, wenn</b>${esc(k.f)}</div>
        <div class="b-fuss" id="b-fuss">${bFuss(k)}</div>${k.s ? `<p class="detail"><a href="#${k.s}">Ausführliche Anleitung mit mehr Details</a></p>` : ''}</div></div>${bTeam()}`;
  };
  // nur Teile auffrischen, die sich ändern: das 3D-Modell läuft weiter
  function bauStand() {
    const setze = (el, html) => { if (el && el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; } };
    if (bKarte) { const k = BID[bKarte]; setze($('#b-teile'), bTeileHtml(k)); setze($('#b-fuss'), bFuss(k)); $$('[data-sfertig]').forEach(b => { const an = FT.schritt(Z.ft, k.id, k.tt[+b.dataset.sfertig.split('|')[1]]); b.setAttribute('aria-pressed', an); b.innerHTML = (an ? hHaken : '') + 'Fertig'; }); if (k.dr) { const auf = $('#b-druck details'), war = auf && auf.open; setze($('#b-druck'), bDruckHtml()); if (war) $('#b-druck details').open = true; } }
    else { setze($('#b-liste'), bListeHtml()); setze($('#b-fotos'), FO.ende(Z.ft)); bZahl(); }
    $$('[data-fotipp]').forEach(e => { const [k, s] = e.dataset.fotipp.split('|'); setze(e, FO.hinweis(Z.ft, k, +s)); });
    const dk = $('#drei .h-fuss'); if (dk && dreiId) dk.innerHTML = hKnopf(HTEIL[dreiId]);
  }
  function bauFertig(id) {
    if (ohneNamen(() => bauFertig(id))) return;
    const an = !bDa(BID[id]); if (an) Z.ft[bKey(id)] = true; else { delete Z.ft[bKey(id)]; (BID[id].tt || []).forEach(t => { const q = FT.key(id, t); if (Z.ft[q]) { delete Z.ft[q]; team('ft', q, false); } }); }
    team('ft', bKey(id), an); speichern(); if (PSEITEN.includes(ansicht)) { planStand(); if (an) toast('Fertig: ' + BID[id].t); return; } bauStand(); const b = $('[data-bfertig]'); if (b) b.focus({ preventScroll: true });
    if (an) toast('Karte fertig: ' + BID[id].t);
  }
  function bauAlleDa(id) {
    if (teamAktiv() && !ICH()) { anmeldung(true); return; }
    bOffen(BID[id]).forEach(i => { Z.vorhanden[hKey(i)] = true; team('vorhanden', hKey(i), true); }); speichern(); bauStand();
  }
  function bauDrei(btn) {
    const u = $('#b-buehne'), k = BID[bKarte], alt = u.querySelector('model-viewer'), text = k.leg.some(l => l[2]) ? 'Einbau in 3D abspielen' : 'In 3D drehen';
    if (alt) { alt.remove(); u.classList.remove('bereit'); btn.textContent = text; btn.setAttribute('aria-pressed', 'false'); return; }
    btn.textContent = '3D lädt …'; btn.disabled = true;
    const weg = () => { btn.disabled = false; btn.textContent = '3D konnte nicht laden. Nochmal versuchen'; };
    modelViewer().then(() => {
      if (!btn.isConnected) return;
      const m = document.createElement('model-viewer'); m.src = `anleitung/${k.id}.glb?v=${B.v}`; m.alt = k.t + ' als drehbares 3D-Modell';
      for (const [a, v] of Object.entries({ 'camera-controls': '', 'touch-action': 'pan-y', 'shadow-intensity': '0.6', 'tone-mapping': 'neutral', 'camera-orbit': k.o, 'interaction-prompt': 'none' })) m.setAttribute(a, v);
      if (BEWEGT) m.setAttribute('autoplay', '');
      u.append(m);
      m.addEventListener('load', () => { u.classList.add('bereit'); btn.disabled = false; btn.textContent = 'Wieder das Bild zeigen'; btn.setAttribute('aria-pressed', 'true'); });
      m.addEventListener('error', () => { m.remove(); weg(); });
    }).catch(weg);
  }

  // ---------------------------------------------------------------- Heute: ein Plan je Person (plan.js)
  const FO = window.MBFOTOS, PL = window.MBPLAN, PSEITEN = ['heute', 'max', 'joshi', 'christian'], HAUPT = [...PSEITEN, 'anleitung', 'abhaken', 'helena', 'platine', 'wofuer', 'mehr'], PNAME = { max: 'Max', joshi: 'Joshi', christian: 'Christian' };
  const PA = Object.fromEntries(Object.entries(PL.wer).flatMap(([w, p]) => p.liste.map(a => [a.id, { ...a, wer: w }])));
  let pWartet = null, pAuf = {}, pTipp = null;
  document.addEventListener('click', e => { const d = e.target.closest && e.target.closest('#p-plan details[data-pa]'); if (d) pTipp = { id: d.dataset.pa, zeit: Date.now() }; }, true);
  const pTeile = a => [...(a.k || []).map(k => bDa(BID[k])), ...(a.s || []).map(([k, n]) => FT.schritt(Z.ft, k, BID[k].tt[n - 1])), ...(a.d || []).map(dDa), ...(a.fo || []).map(n => FO.da(Z.ft, n))];
  const pDa = a => { const q = pTeile(a); return q.length ? q.every(Boolean) : !!Z.ft['h28-' + a.id]; }, pVor = a => (a.v || []).map(i => PA[i]).filter(x => !pDa(x));
  const pJetzt = w => { const L = PL.wer[w].liste; return L.find(a => !pDa(a) && !pVor(a).length) || L.find(a => !pDa(a)); }, pRest = w => PL.wer[w].liste.filter(a => !pDa(a)).reduce((q, a) => q + a.z, 0);
  const pBild = a => a.bild || `anleitung/${a.b}?v=${B.v}`, pZahl = w => { const L = PL.wer[w].liste, f = L.filter(pDa).length; return f === L.length ? 'Alles fertig' : `${f} von ${L.length} fertig, noch etwa ${bDauer(pRest(w))}`; };
  function pInnen(a) {
    const vor = pVor(a), da = pDa(a), links = [...(a.l || []), ...(a.k || []).map(k => [a.k.length > 1 ? BID[k].t : 'Schritt für Schritt in 3D', `bau3d.html#${k}-1`]), ...(a.s || []).slice(0, 1).map(([k, n]) => ['Schritt in 3D ansehen', `bau3d.html#${k}-${n}`])];
    const einzeln = (a.k || []).length > 1 ? `<ul class="p-einzeln">${a.k.map(k => `<li class="${bDa(BID[k]) ? 'ok' : ''}"><b>${esc(BID[k].t)}</b><button type="button" class="f-haken" data-bfertig="${k}" aria-pressed="${bDa(BID[k])}">${bDa(BID[k]) ? hHaken : ''}Fertig</button></li>`).join('')}</ul>` : '';
    return `<div class="p-innen"><img src="${pBild(a)}" alt="" width="1200" height="900" loading="lazy"><div>${vor.length && !da ? `<p class="p-warten">Warte noch auf: ${vor.map(x => `${esc(x.t)}${x.wer !== PA[a.id].wer ? ` (${x.wer})` : ''}`).join(', ')}</p>` : ''}<p>${esc(a.x)}</p>
      ${a.tab ? `<table class="p-tab"><tbody>${a.tab.map(z => `<tr><th scope="row">${esc(z[0])}</th><td>${esc(z[1])}</td></tr>`).join('')}</tbody></table>` : ''}${a.fuss ? `<p class="detail">${esc(a.fuss)}</p>` : ''}${a.d ? `<ul class="d-reihe">${a.d.map(dZeile).join('')}</ul>` : ''}${a.fo ? FO.liste(Z.ft) : ''}${einzeln}
      <div class="p-knopf">${links.map(([t, u], i) => `<a class="knopf${i ? ' zweit' : ''}" href="${u}">${esc(t)}</a>`).join('')}${a.d || a.fo || einzeln ? '' : `<button type="button" class="f-haken gross" data-pfertig="${a.id}" aria-pressed="${da}">${da ? hHaken : ''}Fertig</button>`}</div></div></div>`;
  }
  const pAufgabe = (a, i, j) => { const da = pDa(a), vor = pVor(a), q = pTeile(a), n = q.filter(Boolean).length; return `<li class="${da ? 'ok' : a === j ? 'jetzt' : vor.length ? 'wartet' : ''}"><details data-pa="${a.id}"${(pAuf[a.id] ?? a === j) ? ' open' : ''}><summary><i>${da ? hHaken : i + 1}</i><span><b>${esc(a.t)}</b><small>${da ? 'Fertig' : `${a === j ? '<em>Jetzt</em> ' : ''}etwa ${bDauer(a.z)}${q.length > 1 && n ? `, ${n} von ${q.length} fertig` : ''}${vor.length && a !== j ? ', danach dran' : ''}`}</small></span></summary>${pInnen(a)}</details></li>`; };
  function pHtml(h) {
    const w = PNAME[h];
    if (w) { const L = PL.wer[w].liste, j = pJetzt(w), m = L.filter(a => !a.gut), g = L.filter(a => a.gut), ol = (X, ab) => `<ol class="p-liste" start="${ab + 1}">${X.map((a, i) => pAufgabe(a, ab + i, j)).join('')}</ol>`; return `<p class="p-zahl">${pZahl(w)}</p>${ol(m, 0)}${g.length ? `<h2>Wenn noch Zeit ist</h2>${ol(g, m.length)}` : ''}`; }
    if (h === 'heute') return jHtml();
  }
  // ---------------------------------------------------------------- Jetzt (02.01.2027): was zuerst dran ist, offene Karten, Werkzeuge, Dateien
  const JALLE = BK.filter(k => k.tt && k.d3).reduce((q, k) => q + k.tt.length, 0);
  function jHtml() {
    const st = k => k.tt.map(t => bDa(k) || FT.schritt(Z.ft, k.id, t)), O = BK.filter(k => k.tt && k.d3 && !st(k).every(Boolean)).map(k => { const s = st(k), i = s.indexOf(false); return { k, i, n: s.filter(x => !x).length }; }).sort((a, b) => (a.k.id === 'k9') - (b.k.id === 'k9')), fertig = JALLE - O.reduce((q, o) => q + o.n, 0);
    const karte = (o, e) => `<li${e ? ' class="jetzt"' : ''}><a href="bau3d.html#${o.k.id}-${o.i + 1}"><img src="anleitung/${o.k.id}.webp?v=${B.v}" alt="" width="1200" height="900" loading="lazy"><span><b>${esc(o.k.t)}</b><small>${o.n === o.k.tt.length ? `${o.n} ${o.n === 1 ? 'Schritt' : 'Schritte'}` : `noch ${o.n} von ${o.k.tt.length}`}. Weiter mit: ${esc(o.k.tt[o.i])}</small></span></a></li>`;
    return `<section class="j-eil"><h2>Zuerst: Die LED bleibt dunkel</h2><p>Zwei LED-Module werden erkannt und der Reed-Kontakt ist zu, trotzdem kommt kein Licht. LED-Modul und Kabel W2 sind gemessen und gut. Jetzt fehlt eine Messung an der Platine, am Stecker J2.</p><p><b>Das kann jeder machen, der an der Box ist.</b> Ihr braucht einen Laptop mit Chrome oder Edge, das USB-Kabel, das Netzteil, das Multimeter und einen Magneten. Es dauert etwa 15 Minuten. Am Ende schickt ihr Joshi das Ergebnis mit einem Knopf.</p><div class="p-knopf"><a class="knopf gross" href="fehler.html#jetzt-1">Schritt für Schritt messen</a><a class="knopf zweit" href="fehler.html#bruecke">Reed-Kontakt umgehen</a></div>
      <ul class="j-klein"><li><a href="fehler.html#bme-2">BME280 Nr. 1 fehlt</a></li><li><a href="fehler.html#sd">Speicherkarte fehlt</a></li><li><a href="fehler.html#pumpe">Pumpe prüfen</a></li><li><a href="fehler.html#summer">Summer prüfen</a></li></ul></section>
      <section class="p-mehr j-vier"><a href="fehler.html"><b>Fehler finden</b><span>Alles, was nicht gehen kann, mit Messen in 3D.</span></a><a href="test.html"><b>Testprogramm</b><span>Die Box prüft sich selbst. Für Windows, Mac, iPhone, iPad und Android.</span></a><a href="fehler.html#mm"><b>Multimeter einstellen</b><span>Piepen, Ohm, Diodentest und Volt am VC-23.</span></a><a href="bau3d.html"><b>Bauanleitung in 3D</b><span>Alle ${JALLE} Schritte zum Drehen und Abhaken.</span></a></section>
      <section class="j-offen"><h2>Danach weiterbauen</h2><p>${O.length ? `${fertig} von ${JALLE} Schritten sind fertig. Diese Karten sind noch offen:` : 'Alle Schritte sind fertig.'}</p><progress max="${JALLE}" value="${fertig}" aria-label="Fortschritt"></progress><ol>${O.map((o, i) => karte(o, !i)).join('')}</ol></section>
      <section class="j-datei"><h2>Herunterladen</h2><ul><li><a href="test/Messbox-Test_Windows.zip" download><b>Testprogramm für Windows</b><small>ZIP, 1,8 MB. Entpacken und „Messbox-Test (Windows)“ doppelklicken.</small></a></li><li><a href="test/Messbox-Test_Mac.zip" download><b>Testprogramm für Mac</b><small>ZIP, 1,8 MB. Entpacken und „Messbox-Test.html“ auf das Symbol von Chrome ziehen.</small></a></li><li><a href="fehler.html#test-2"><b>iPhone, iPad und Android</b><small>Nichts laden: mit dem WLAN „Messbox-Test“ verbinden und 192.168.4.1 öffnen.</small></a></li><li><a href="wissen/Messbox_Wissen_fuer_Claude.zip" download><b>Wissen für ein anderes Claude-Konto</b><small>ZIP mit Stand, Regeln, Wissen, Anleitung, Fehlersuche, Verlauf und Programm.</small></a></li><li><a href="wissen/Messbox_Wissen_kurz.md" download><b>Wissen, Kurzfassung</b><small>Eine einzige Datei, gut vom Handy aus.</small></a></li></ul></section>`;
  }
  V.heute = () => `${bWeiche('heute')}<header class="seitenkopf h-kopf"><h1>Das ist jetzt dran</h1><p class="unter">Oben steht, was zuerst repariert werden muss. Darunter kommt alles, was noch gebaut wird.</p></header><div id="p-plan"></div>${bTeam()}`;
  const MEHR = [['Nachschlagen', [['#kabel', 'Kabel und Stecker', 'Welche Ader wohin gehört'], ['#teile', 'Teile', 'Alle Teile mit Nummer'], ['technik.html', '3D-Technik und Platine', 'Jedes Bauteil zum Anklicken'], ['#masse', 'Maße', 'Gemessene Werte'], ['#druck', 'Druckdateien', 'Alle 3D-Druckteile'], ['#abhaken', 'Teile abhaken', 'Was da ist und was fehlt']]], ['Einzelne Anleitungen', [['luftweg.html', 'Luftweg am Lichtkopf', 'Umbau vom Kopfflansch P9 in 13 Schritten'], ['haus.html', 'Modellhaus', 'Haus mit Solarmodulen'], ['#wofuer', 'Wofür das alles?', 'Kurze Animationen zum Projekt']]], ['Ältere Pläne', [['#max', 'Plan für Max', '28. Dezember'], ['#joshi', 'Plan für Joshi', '28. Dezember'], ['#christian', 'Plan für Christian', '28. Dezember'], ['#helena', 'Für Helena', 'Messungen mit Bild'], ['#platine', 'Alte Fehlersuche', '12 Volt an J4, gelöst am 28. Dezember'], ['#uebersicht', 'Alte Übersicht', 'Zählt nur die alten Bauschritte'], ['#bauen', 'Alte Bauschritte', 'Fassung vor der 3D-Anleitung'], ['#loeten', 'Löten', 'Reihenfolge für die Platine']]], ['Seite', [['#werkzeug', 'Werkzeug', ''], ['#notizen', 'Notizen', ''], ['#sichern', 'Sichern', '']]]];
  V.mehr = () => `${bWeiche('mehr')}<header class="seitenkopf h-kopf"><h1>Alle anderen Seiten</h1></header>${MEHR.map(([g, L]) => `<section class="j-datei"><h2>${g}</h2><ul>${L.map(([u, t, x]) => `<li><a href="${u}"><b>${esc(t)}</b>${x ? `<small>${esc(x)}</small>` : ''}</a></li>`).join('')}</ul></section>`).join('')}`;
  V.person = h => `${bWeiche(h)}<header class="seitenkopf h-kopf"><h1>Für ${PNAME[h]}</h1><p class="unter">${esc(PL.wer[PNAME[h]].kopf)}</p></header><div class="warnung"><b>Das ist der Plan vom 28. Dezember</b>Was jetzt dran ist, steht auf der <a href="#heute">Startseite</a>.</div><div id="p-plan"></div>${bTeam()}`;
  function planStand() {      // nur neu zeichnen, wenn sich etwas geändert hat; was aufgeklappt ist, bleibt offen
    const el = $('#p-plan'), html = el && pHtml(ansicht); if (!el || el._h === html) return;
    const f = document.activeElement, d = f && el.contains(f) ? Object.entries(f.dataset)[0] : null; 
    // was man gerade sieht, bleibt an seiner Stelle
    const li = i => { const x = i && el.querySelector(`details[data-pa="${i}"]`); return x && x.parentNode; }, auf = pTipp && Date.now() - pTipp.zeit < 1500 && li(pTipp.id) && li(pTipp.id).firstElementChild || $$('details[data-pa]', el).find(x => x.getBoundingClientRect().bottom > 0), aid = auf && auf.dataset.pa, vorher = auf ? auf.getBoundingClientRect().top : 0;
    el.innerHTML = html; el._h = html;
    if (aid && li(aid) && scrollY > 0) scrollBy({ top: li(aid).getBoundingClientRect().top - Math.max(12, vorher), behavior: 'instant' });
    $$('details[data-pa] > summary', el).forEach(x => x.addEventListener('click', () => { pAuf[x.parentNode.dataset.pa] = !x.parentNode.open; }));
    if (d) { const x = [...el.querySelectorAll('button,summary')].find(b => b.dataset[d[0]] === d[1]); if (x) x.focus({ preventScroll: true }); }
  }
  function planSetzen(id) {
    if (ohneNamen(() => planSetzen(id))) return; const a = PA[id], an = !pDa(a), schreibe = (q, w) => team('ft', q, w);
    if (a.k) { bauFertig(a.k[0]); if (an) delete pAuf[id]; planStand(); return; }
    if (a.s) a.s.forEach(([k, n]) => FT.setze(Z.ft, k, BID[k].tt, n - 1, an, schreibe)); else { if (an) Z.ft['h28-' + id] = true; else delete Z.ft['h28-' + id]; schreibe('h28-' + id, an); }
    pAuf = {}; speichern(); planStand(); if (an) toast('Fertig: ' + a.t);
  }

  V.kabel = () => `<header class="seitenkopf"><h1>Kabel anschließen</h1>
      <p class="unter">Für jedes Kabel: welche Farbe an welchen Pin. Pin 1 ist am Platinenstecker mit einem kleinen Dreieck bzw. dem eckigen Lötpad markiert (im Bild rot). Die Belegung stammt direkt aus der KiCad-Platine.</p></header>
    <div class="karte rand-akz"><b>So geht's mit vorgecrimpten JST-XH-Kabeln:</b> fertiges Kabel mit passendem Stecker nehmen, auf Länge kürzen, mit der Litze verlängern (löten, Schrumpfschlauch drüber). Eine Crimpzange ist nicht nötig.</div>
    ${D.kabel.map(k => `<article class="karte kabel" id="kabel-${esc(k.stecker)}">
      <div class="kabel-kopf"><h2>${esc(k.name)} <span class="detail">→ ${esc(k.ziel)}</span></h2><span class="pille">${esc(k.typ)}</span>${k.laenge ? `<span class="pille akz mono">${esc(String(k.laenge))} mm</span>` : ''}</div>
      <div class="kabel-bild">${window.MBX ? MBX.kabelSvg(k) : ''}</div>
      <table class="pin-tabelle"><thead><tr><th>Pin</th><th>Farbe</th><th>Signal</th><th>anderes Ende</th></tr></thead><tbody>
        ${k.pins.map(p => `<tr><td class="mono">${p.pin}</td><td><span class="farbpunkt" style="background:${p.hex}"></span>${esc(p.farbe)}</td><td>${esc(p.signal)}</td><td>${esc(p.ende)}</td></tr>`).join('')}</tbody></table>
      <div class="warnung"><b>Achtung</b>${esc(k.hinweis)}</div>
      <p class="detail"><a href="#teil-${encodeURIComponent(k.teil)}">Teil ${esc(k.teil)}</a></p></article>`).join('')}`;

  V.werkzeug = () => `<header class="seitenkopf"><h1>Werkzeug</h1><p class="unter">Alles, was in den Schritten vorkommt.</p></header>
    <div class="raster">${D.werkzeug.map(w => `<section class="karte"><h3>${esc(w.gruppe)}</h3><ul class="liste-einfach">${w.teile.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="quelle">Quelle: ${esc(w.quelle)}</p></section>`).join('')}</div>`;

  V.notizen = () => `<header class="seitenkopf"><h1>Notizen</h1><p class="unter">Speichert sich beim Tippen.</p></header>
    <textarea class="notiz" id="notiz" aria-label="Notizen" placeholder="z. B. Bodenplatte gemessen: 226,1 × 171,0 …">${esc(Z.notizen)}</textarea>`;

  V.sichern = () => `<header class="seitenkopf"><h1>Sichern</h1><p class="unter">Dein Fortschritt (Haken, Maße, Notizen) liegt nur im Browser <b>dieses Geräts</b>. Mit Export und Import überträgst du ihn z. B. vom iPad aufs Handy.</p></header>
    <div class="raster">
    <section class="karte rand-akz"><h2>Gemeinsamer Fortschritt</h2><p class="team-status" data-team-status data-art="${esc((window.MBTEAM_STATUS || {}).art || 'laden')}">${esc((window.MBTEAM_STATUS || {}).text || 'Verbinde …')}</p>
      <p class="detail">Alle, die diesen Link öffnen, sehen denselben Stand. Bei jedem Haken steht, wer ihn wann gesetzt hat. Angemeldet als: <b>${esc(ICH() || 'niemand')}</b> <button type="button" class="knopf-leise" id="ich-chip2" data-ich-wechsel>wechseln</button></p></section>
    <section class="karte"><h2>Fortschritt übertragen</h2>
      <div class="knopfreihe"><button class="knopf" type="button" id="export">Exportieren</button>
      <label class="knopf zweit" for="import-datei" style="cursor:pointer">Importieren</label><input type="file" id="import-datei" accept="application/json,.json" hidden></div>
      <p class="detail" id="import-meldung" aria-live="polite"></p></section>
    <section class="karte"><h2>Zurücksetzen</h2><p class="detail">Löscht alle Haken, Maße und Notizen auf diesem Gerät.</p>
      <button class="knopf zweit stoppfarbe" type="button" id="reset">Alles zurücksetzen</button></section>
    </div>
    <section class="karte" style="margin-top:12px"><h2>Maße für Claude</h2><p class="detail">Alle Maße mit Wert als Text – im Chat einfügen.</p>
      <textarea class="notiz" id="masse-text" style="min-height:200px" readonly aria-label="Maße als Text"></textarea>
      <div class="knopfreihe"><button class="knopf" type="button" id="kopieren">Maße für Claude kopieren</button></div></section>`;

  function masseText() {
    const zeilen = D.masse.filter(hatWert).map(m => {
      const w = wert(m), st = status(m, w.v);
      if (m.roh) { const r = rohInfo(m); return `${m.id} = Rohwert ${zahlDe(r.roh)} mm (Kante → Schachtinnenseite${r.quelle === 'alt' ? ', aus altem Eintrag ' + Z.masse[m.id] : ''}) → Schachtmitte ${zahlDe(w.v)} mm (+ ${m.halb}/2 = ${zahlDe(r.halb.v)}; Modell 04.12. ${zahlDe(m.modell)}, ${st === 'wie' ? 'wie im Modell' : 'weicht ab'})`; }
      if (m.einheit === 'wahl') return `${m.id} = ${wahlText(m)} (${m.titel})`;
      if (m.modell == null) return `${m.id} = ${zahlDe(w.v)}${ein(m)} (${m.titel}, neu)` + (m.summe && hatWert(MASS[m.summe.mit]) ? ` → ${m.summe.text} = ${zahlDe(wert(MASS[m.summe.mit]).v + w.v)} mm` : '');
      return `${m.id} = ${zahlDe(w.v)}${ein(m)} (${m.modell_text || 'Modell'} ${zahlDe(m.modell)}, ${st === 'wie' ? 'wie im Modell' : 'weicht ab'}${w.quelle.startsWith('gemessen') ? ', ' + w.quelle : ''})`;
    });
    const gp = D.gegenproben.map(g => { const w = gpWerte(g); return w.ok ? `Gegenprobe ${g.text} = ${zahlDe(w.summe)} (soll ${zahlDe(w.soll)}${g.soll_von ? ' = ' + g.soll_von : ''} ± ${zahlDe(g.tol)})` : null; }).filter(Boolean);
    const falsch = D.masse.filter(m => status(m, wert(m).v) === 'fehler').map(m => `${m.id}: „${Z.masse[m.key || m.id]}“ ist keine Zahl`);
    return ['Messbox 13.10.26 – Maße aus dem Baubegleiter (' + new Date().toLocaleDateString('de-DE') + ')'].concat(zeilen, gp, falsch).join('\n');
  }
  window.__mbMasseText = masseText;

  // ---------------------------------------------------------------- Für Helena: Maße nehmen (26.12.2026)
  const HE = D.helena, heFelder = q => q.f.map(f => f.k).concat(q.foto ? [q.foto] : []), heGut = k => { const w = Z.masse[k]; return w != null && w !== '' && (w === 'ja' || !isNaN(lies(w))); };
  const heFertig = q => heFelder(q).every(heGut), hePflicht = HE.s.filter(q => q.g < 3);
  let heNr = 0;
  const heOffen = ab => { const n = HE.s.length; for (let i = 0; i < n; i++) { const j = (ab + i) % n; if (!heFertig(HE.s[j]) && HE.s[j].g < 3) return j + 1; } return 0; };
  const heWerte = q => q.f.filter(f => heGut(f.k)).map(f => `${q.f.length > 1 ? f.n + ' ' : ''}${esc(String(Z.masse[f.k]).replace('.', ','))} mm`).concat(q.foto && heGut(q.foto) ? ['Foto geschickt'] : []).join(', ');
  const heListe = () => Object.entries(HE.gruppen).map(([g, [t, x]]) => `<section class="he-gruppe"><h2>${esc(t)}</h2>${x ? `<p class="detail">${esc(x)}</p>` : ''}<ol>${HE.s.map((q, i) => q.g == g ? `<li><a href="#helena-${i + 1}" data-hez="${i}"><i class="he-punkt">${i + 1}</i><b>${esc(q.t)}</b><span></span></a></li>` : '').join('')}</ol></section>`).join('');
  function heText(n) {
    if (!n) return `<h1>${esc(HE.start.t)}</h1><p>${esc(HE.start.x)}</p><p class="he-los"><a class="knopf gross" id="he-los" href="#helena-1">Los geht’s</a></p><h2>Leg dir das hin</h2><ul class="he-legen">${HE.legen.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="detail">Das SpectroVis ist geliehen. Nicht aufschrauben und nichts daran festkleben.</p>${heListe()}<p class="he-ende"><button type="button" class="knopf zweit" id="he-kopieren">Alle Werte kopieren</button></p>`;
    const q = HE.s[n - 1];
    return `<small class="he-zahl">Messung ${n} von ${HE.s.length}</small><h1>${esc(q.t)}</h1><p>${esc(q.x)}</p>
      ${q.f.map(f => `<div class="he-feld"><label for="he-${f.k}">${esc(f.n)}</label><span class="he-ein"><input id="he-${f.k}" data-he="${f.k}" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-describedby="hs-${f.k}"><b>mm</b></span><span class="he-st" id="hs-${f.k}" aria-live="polite"></span></div>`).join('')}
      ${q.foto ? `<button type="button" class="knopf zweit he-foto" data-hefoto="${q.foto}" aria-pressed="false"></button>` : ''}
      <p class="detail">Die Zahlen im Bild sind nur ein Beispiel. Trag ein, was du misst.</p>
      <div class="he-nav"><a class="knopf zweit" href="#helena${n > 1 ? '-' + (n - 1) : ''}">← Zurück</a><a class="knopf gross" href="#helena${n < HE.s.length ? '-' + (n + 1) : ''}">${n < HE.s.length ? 'Weiter →' : 'Zur Übersicht'}</a></div>`;
  }
  V.helena = n => { heNr = n; return `${bWeiche('helena')}<div class="he"><div class="he-buehne"><iframe id="he-rahmen" src="bau3d.html?nur=1#helena-${n + 1}" title="3D-Bild: so wird gemessen"></iframe></div><div class="he-text" id="he-text">${heText(n)}</div></div>
      <p class="team-status h-team" data-team-status data-art="${esc((window.MBTEAM_STATUS || {}).art || 'laden')}">${esc((window.MBTEAM_STATUS || {}).text || 'Verbinde …')}</p>`; };
  function heWechsel(n) { heNr = n; $('#he-text').innerHTML = heText(n); const w = $('#he-rahmen').contentWindow; try { w.location.replace(w.location.href.split('#')[0] + '#helena-' + (n + 1)); } catch (e) { $('#he-rahmen').src = 'bau3d.html?nur=1#helena-' + (n + 1); } heStand(); window.scrollTo(0, 0); }
  function heStand() {      // Werte und Haken auffrischen, ohne das 3D-Bild neu zu laden
    if (!$('#he-text')) return;
    $('.b-weiche').hidden = heNr > 0;
    $('.he').classList.toggle('he-start', !heNr);
    const da = hePflicht.filter(heFertig).length, kl = $('#b-z3'); if (kl) kl.textContent = da === hePflicht.length ? 'alles gemessen' : `${da} von ${hePflicht.length} gemessen`;
    if (!heNr) {
      $$('[data-hez]').forEach(a => { const q = HE.s[+a.dataset.hez], ok = heFertig(q), p = $('.he-punkt', a); a.classList.toggle('ok', ok); p.textContent = ok ? '✓' : +a.dataset.hez + 1; $('span', a).textContent = heWerte(q) || 'offen'; });
      const n = heOffen(0), l = $('#he-los'); l.href = '#helena-' + (n || 1); l.textContent = !n ? 'Alles gemessen, danke! Werte ansehen' : da ? 'Weitermessen' : 'Los geht’s'; return;
    }
    const q = HE.s[heNr - 1];
    for (const f of q.f) {
      const i = $('#he-' + f.k), w = Z.masse[f.k] || ''; if (document.activeElement !== i && i.value !== w) i.value = w;
      const v = lies(i.value), st = $('#hs-' + f.k), art = v == null ? '' : isNaN(v) ? 'falsch' : v < f.a || v > f.b ? 'pruef' : 'gut';
      const cm = art === 'pruef' && v * 10 >= f.a && v * 10 <= f.b;
      st.className = 'he-st ' + art; st.textContent = { '': '', falsch: 'Bitte nur die Zahl, zum Beispiel 12,3', pruef: cm ? 'Sind das Zentimeter? Bitte in Millimetern eintragen.' : 'Das ist ungewöhnlich. Miss bitte noch einmal. Stimmt es wieder, lass den Wert stehen.', gut: 'Eingetragen ✓' }[art];
    }
    const b = $('[data-hefoto]'); if (b) { const an = Z.masse[b.dataset.hefoto] === 'ja'; b.setAttribute('aria-pressed', an); b.textContent = an ? '✓ Foto ist bei Joshi' : (q.f.length ? 'Beide Fotos' : 'Foto') + ' an Joshi geschickt'; }
  }
  function heSetzen(k, w) { if (w) Z.masse[k] = w; else delete Z.masse[k]; if (!window.MBTEAM || ICH()) team('masse', k, w); else heWartet[k] = w; speichern(); heStand(); }
  function heKopieren(t) {
    const txt = ['Maße von Helena (' + new Date().toLocaleDateString('de-DE') + ')'].concat(HE.s.map((q, i) => `${i + 1}. ${q.t}: ${heWerte(q) || 'offen'}`)).join('\n').replace(/&amp;/g, '&');
    navigator.clipboard.writeText(txt).then(() => { t.textContent = 'Kopiert ✓'; }, () => { t.textContent = 'Kopieren ging nicht'; }).then(() => setTimeout(() => { t.textContent = 'Alle Werte kopieren'; }, 1800));
  }

  // ---------------------------------------------------------------- Router
  let ansicht = '';
  function mehrZeigen(an) { document.body.classList.toggle('alles', an); const k = $('#mehr'); k.setAttribute('aria-expanded', an); k.textContent = an ? 'Weitere Seiten ausblenden' : 'Weitere Seiten'; }
  function zeige() {
    let h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch (e) { }
    h = h || 'heute'; if (/^joshi-\d+$/.test(h)) h = 'platine-' + h.slice(6);
    let ziel = h, html, jNr = 0;
    if (/^schritt-\d+$/.test(h) && D.schritte[parseInt(h.slice(8), 10) - 1]) { ziel = 'bauen'; html = V.schritt(parseInt(h.slice(8), 10)); }
    else if (h.startsWith('teil-') && TEIL[h.slice(5)]) { ziel = 'teile'; teilFilter = { q: '', g: 'alle', fehlt: false, hervor: h.slice(5) }; html = V.teile(); }
    else if (h.startsWith('mass-') && MASS[h.slice(5)]) { ziel = 'masse'; massFilter = 'alle'; html = V.masse(); }
    else if (/^(druck-(jetzt|04|05|teile|masse|wartet)|platte-(\d+|X1C_\d|A1mini_\d)|kammer-[A-Za-z0-9_]+)$/.test(h)) { ziel = 'druck'; html = V.druck(); }
    else if (/^loeten-(l\d+|technik|teile)$/.test(h)) { ziel = 'loeten'; html = V.loeten(); }
    else if (/^helena(-\d+)?$/.test(h)) { const n = Math.min(HE.s.length, parseInt(h.slice(7), 10) || 0); ziel = 'helena'; if (ansicht === 'helena' && $('#he-text')) { heWechsel(n); document.title = $('#he-text h1').textContent + ' · Messbox Baubegleiter'; return; } html = V.helena(n); }
    else if (/^platine(-\d+)?$/.test(h)) { const n = Math.min(MBPLATINE.anzahl(), parseInt(h.slice(8), 10) || 0); ziel = 'platine'; if (ansicht === 'platine' && $('#jo-text')) { MBPLATINE.zeige(n); window.scrollTo(0, 0); document.title = $('#jo-text h1').textContent + ' · Messbox Baubegleiter'; return; } html = bWeiche('platine') + MBPLATINE.html(n); jNr = n; }
    else if (h === 'heute') html = V.heute(); else if (h === 'mehr') html = V.mehr();
    else if (PSEITEN.includes(h)) html = V.person(h);
    else if (h === 'wofuer') html = bWeiche('wofuer') + MBWOFUER.html();
    else if (h === 'anleitung') html = V.anleitung();
    else if (h.startsWith('bau-') && BID[h.slice(4)]) { ziel = 'anleitung'; html = V.baukarte(h.slice(4)); }
    else if (h.startsWith('freitag')) { ziel = 'abhaken'; html = V.abhaken(); }
    else if (/^kabel-J\d+$/.test(h)) { ziel = 'kabel'; html = V.kabel(); }
    else if (['abhaken', 'uebersicht', 'teile', 'druck', 'loeten', 'kabel', 'masse', 'bauen', 'werkzeug', 'notizen', 'sichern'].includes(h)) { if (h === 'teile') teilFilter.hervor = null; html = V[h](); }
    else { ziel = 'heute'; html = V.heute(); }
    const main = $('#inhalt');
    main.innerHTML = (HAUPT.includes(ziel) ? '' : '<a class="zurueck" href="#heute">← Zur Startseite</a>') + html;
    if (ansicht !== ziel && (HAUPT.includes(ziel) || window.innerWidth < 900)) mehrZeigen(false);
    document.body.dataset.ziel = ziel; ansicht = ziel;
    $$('.nav > a').forEach(a => { const an = a.dataset.ziel === ziel; a.classList.toggle('aktiv', an); if (an) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (ziel === 'abhaken') heuteStand();
    if (PSEITEN.includes(ziel)) planStand();
    if (ziel === 'wofuer') MBWOFUER.start();
    if (ziel === 'helena') heStand();
    if (ziel === 'platine') MBPLATINE.zeige(jNr);
    if (ziel === 'anleitung') bauStand();
    if (ziel === 'teile') teileListe();
    if (ziel === 'masse') gegenproben();
    if (ziel === 'sichern') $('#masse-text').value = masseText();
    const anker = (h.startsWith('mass-') || ['druck', 'loeten', 'kabel'].includes(ziel) && h !== ziel) ? document.getElementById(h) : h.startsWith('teil-') ? document.getElementById('t-' + h.slice(5)) : null;
    if (anker) {
      anker.scrollIntoView({ block: ['druck', 'loeten', 'kabel'].includes(ziel) ? 'start' : 'center' }); if (!['druck', 'loeten', 'kabel'].includes(ziel) || h.startsWith('platte-') || h.startsWith('loeten-l')) anker.classList.add('hervor');
      if (h.startsWith('mass-')) { const i = $('input', anker); if (i) setTimeout(() => i.focus({ preventScroll: true }), 60); }
    } else window.scrollTo(0, 0);
    if (ziel === 'bauen' && $('#d3') && window.MBX) MBX.zeigen3D($('#d3'), D.schritte[parseInt(h.slice(8), 10) - 1], getComputedStyle(document.documentElement).getPropertyValue('--akzent').trim() || '#2c5d8f');
    const t1 = $('h1', main);
    document.title = (ziel === 'heute' || !t1 ? '' : t1.textContent + ' · ') + 'Messbox Baubegleiter';
  }
  window.addEventListener('hashchange', zeige);

  // ---------------------------------------------------------------- Ereignisse
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'suche') { teilFilter.q = t.value; teilFilter.hervor = null; teileListe(); }
    if (t.dataset.he) heSetzen(t.dataset.he, t.value.trim().slice(0, 12));
    if (t.dataset.mass) {
      const m = MASS[t.dataset.mass], k = m.key || m.id;
      if (t.value.trim() === '') delete Z.masse[k]; else Z.masse[k] = t.value.trim();
      team('masse', k, Z.masse[k] || '');
      if (m.roh) { const a = $('#mass-' + m.id + ' .alt-hinweis'); if (a) a.remove(); }
      if (['A6', 'A7', 'B6'].includes(m.id)) D.masse.filter(x => x.halb === m.id || (x.summe && x.summe.mit === m.id)).forEach(x => { const el = $('#s-' + x.id); if (el) el.innerHTML = statusHtml(x); });
      speichern();
      $('#s-' + m.id).innerHTML = statusHtml(m);
      const mit = D.masse.filter(hatWert).length; $('#masse-zaehler').textContent = `${mit} / ${D.masse.length}`;
      gegenproben();
    }
    if (t.id === 'notiz') { Z.notizen = t.value; speichern(); team('notiz', 'text', t.value); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.mass) {
      const alle = $$('input[data-mass]'), i = alle.indexOf(e.target);
      if (alle[i + 1]) { e.preventDefault(); alle[i + 1].focus(); alle[i + 1].scrollIntoView({ block: 'center' }); }
    }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.he && t.value.trim() && window.MBTEAM && !ICH()) anmeldung(true);
    if (t.dataset.teil) { if (t.checked) Z.vorhanden[t.dataset.teil] = true; else delete Z.vorhanden[t.dataset.teil]; team('vorhanden', t.dataset.teil, t.checked); speichern(); if (teilFilter.fehlt) teileListe(); }
    if (t.id === 'nur-fehlt') { teilFilter.fehlt = t.checked; teileListe(); }
    if (t.id === 'h-offene') { hNurOffene = t.checked; $('.h-bereiche').classList.toggle('nur-offen', t.checked); }
    if (t.dataset.hg) { if (t.checked) Z.hg[t.dataset.hg] = true; else delete Z.hg[t.dataset.hg]; team('hg', t.dataset.hg, t.checked); t.closest('li').classList.toggle('erledigt', t.checked); speichern(); }
    if (t.id === 'bestueckt') { Z.bestueckt = t.checked; team('opt', 'bestueckt', t.checked); speichern(); zeige(); }
    if (t.id === 'import-datei' && t.files[0]) {
      const datei = t.files[0], r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(r.result);
          if (!istObj(d) || d.app !== 'messbox-baubegleiter' || !istObj(d.stand)) throw new Error('falsche Datei');
          Z = bereinigen(d.stand); speichern();
          $('#import-meldung').textContent = `Importiert ✓ – ${Object.keys(Z.masse).length} Maße, ${Object.keys(Z.fertig).length} Schritte, ${Object.keys(Z.vorhanden).length} Teile.`;
          $('#masse-text').value = masseText();
        } catch (err) { $('#import-meldung').textContent = 'Das ist keine Export-Datei des Baubegleiters – nichts geändert.'; }
        t.value = '';
      };
      r.readAsText(datei);
    }
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.ich !== undefined) {
      try { if (t.dataset.ich) localStorage.setItem('mb-bb-ich', t.dataset.ich); else localStorage.setItem('mb-bb-ich', 'gast'); } catch (err) { }
      const a = document.getElementById('anmeldung'); if (a) a.remove(); ichChip();
      if (ansicht === 'helena') { if (ICH()) { const w = heWartet; heWartet = {}; Object.entries(w).forEach(([k, v]) => team('masse', k, v)); } heStand(); return; }
      if (PSEITEN.includes(ansicht)) { const w = pWartet; pWartet = null; if (w && ICH()) w(); planStand(); return; }
      if (ansicht === 'abhaken') { if (hWartet && ICH()) { const w = hWartet; hWartet = null; heuteSetzen(...w); } hWartet = null; return; }
      if (pWartet) { const w = pWartet; pWartet = null; if (ICH()) { w(); return; } }
      zeige(); return;
    }
    if (t.id === 'ich-chip' || t.dataset.ichWechsel !== undefined) { anmeldung(true); return; }
    if (t.dataset.wahl) {
      const m = MASS[t.dataset.wahl], k = m.key || m.id;
      if (t.dataset.wert) Z.masse[k] = t.dataset.wert; else delete Z.masse[k];
      team('masse', k, Z.masse[k] || ''); speichern();
      const y = window.scrollY; zeige(); window.scrollTo(0, y); return;
    }
    if (t.dataset.rohUebernehmen) {
      const m = MASS[t.dataset.rohUebernehmen], r = rohInfo(m);
      if (r.roh != null && !isNaN(r.roh)) { Z.masse[m.key] = zahlDe(r.roh); team('masse', m.key, Z.masse[m.key]); speichern(); const y = window.scrollY; zeige(); window.scrollTo(0, y); }
      return;
    }
    if (t.dataset.hefoto) { heSetzen(t.dataset.hefoto, Z.masse[t.dataset.hefoto] === 'ja' ? '' : 'ja'); if (window.MBTEAM && !ICH()) anmeldung(true); return; }
    if (t.id === 'he-kopieren') { heKopieren(t); return; }
    if (t.dataset.dfertig) { druckSetzen(t.dataset.dfertig); return; }
    if (t.dataset.sfertig) { const [k, n] = t.dataset.sfertig.split('|'); schrittSetzen(k, +n); return; }
    if (t.dataset.pfertig) { planSetzen(t.dataset.pfertig); return; }
    if (t.dataset.bfertig) { bauFertig(t.dataset.bfertig); return; }
    if (t.dataset.balle) { bauAlleDa(t.dataset.balle); return; }
    if (t.id === 'b-drei') { bauDrei(t); return; }
    if (t.dataset.heute) { heuteSetzen(t.dataset.heute, t.dataset.w); return; }
    if (t.dataset.auf) { heuteAuf(t.dataset.auf); return; }
    if (t.dataset.drei) { dreiZeigen(t.dataset.drei); return; }
    if (t.dataset.dreiWeiter) { dreiWeiter(+t.dataset.dreiWeiter); return; }
    if (t.dataset.dreiZu !== undefined) { $('#drei').close(); return; }
    if (t.id === 'mehr') { mehrZeigen(!document.body.classList.contains('alles')); return; }
    if (t.dataset.medium) {
      $$('[data-medium]').forEach(b => b.setAttribute('aria-selected', b === t));
      $('#d3').hidden = t.dataset.medium !== '3d'; const f = $('#foto'); if (f) f.hidden = t.dataset.medium !== 'foto';
    }
    if (t.dataset.loet) {
      const id = t.dataset.loet; if (Z.loet[id]) delete Z.loet[id]; else Z.loet[id] = true; team('loet', id, !!Z.loet[id]); speichern();
      const y = window.scrollY; zeige(); window.scrollTo(0, y);
      if (Z.loet[id]) { const n = D.loeten.karten.findIndex(k => k.id === id) + 1; const nx = D.loeten.karten[n]; if (nx) setTimeout(() => document.getElementById('loeten-' + nx.id).scrollIntoView({ behavior: BEWEGT ? 'smooth' : 'auto', block: 'start' }), 60); }
    }
    if (t.dataset.g) { teilFilter.g = t.dataset.g; $$('.chip[data-g]').forEach(c => c.setAttribute('aria-pressed', c.dataset.g === teilFilter.g)); teileListe(); }
    if (t.dataset.mf) { massFilter = t.dataset.mf; $$('.chip[data-mf]').forEach(c => c.setAttribute('aria-pressed', c.dataset.mf === massFilter)); $('#mass-liste').innerHTML = massListe(); }
    if (t.id === 'erledigt') {
      const nr = parseInt(t.dataset.nr, 10);
      if (Z.fertig[nr]) delete Z.fertig[nr]; else Z.fertig[nr] = true;
      team('fertig', nr, !!Z.fertig[nr]);
      speichern();
      if (Z.fertig[nr] && nr < D.schritte.length) location.hash = '#schritt-' + (nr + 1); else zeige();
    }
    if (t.id === 'export') {
      const blob = new Blob([JSON.stringify({ app: 'messbox-baubegleiter', version: 1, exportiert: new Date().toISOString(), stand: Z }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'messbox-baubegleiter-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
    if (t.id === 'kopieren') {
      const txt = masseText(), ta = $('#masse-text'); ta.value = txt;
      const ok = () => { t.textContent = 'Kopiert ✓'; setTimeout(() => { t.textContent = 'Maße für Claude kopieren'; }, 1500); };
      const alt = () => { ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (err) { } ok(); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, alt); else alt();
    }
    if (t.id === 'reset') {
      if (teamAktiv()) { t.textContent = 'Im gemeinsamen Modus gesperrt'; return; }
      if (t.dataset.sicher !== '1') { t.dataset.sicher = '1'; t.textContent = 'Wirklich alles löschen? Nochmal tippen'; setTimeout(() => { t.dataset.sicher = ''; t.textContent = 'Alles zurücksetzen'; }, 4000); return; }
      Z = leer(); speichern(); zeige();
    }
    if (t.id === 'thema') {
      const html = document.documentElement;
      const dunkel = html.dataset.theme ? html.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      const neu = dunkel ? 'light' : 'dark'; html.dataset.theme = neu;
      try { localStorage.setItem('mb-bb-theme', neu); } catch (err) { }
    }
  });

  navZahlen();
  try { vorherOk = meilensteine().filter(m => m.ok).map(m => m.id); } catch (e) { }
  zeige();
  setTimeout(() => { ichChip(); let gast = false; try { gast = localStorage.getItem('mb-bb-ich') === 'gast'; } catch (e) { } if (window.MBTEAM && !ICH() && !gast) anmeldung(); }, 300);
})();
