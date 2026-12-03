/* Messbox Baubegleiter – alles läuft im Browser, gespeichert wird in localStorage (nur auf diesem Gerät). */
(function () {
  'use strict';
  const D = window.DATEN;
  const SCHLUESSEL = 'mb-bb-v1';
  const $ = (q, el) => (el || document).querySelector(q);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const zahlDe = x => (x == null || x === '') ? '' : String(Math.round(x * 100) / 100).replace('.', ',');
  const TEIL = Object.fromEntries(D.teile.map(t => [t.nr, t]));
  const MASS = Object.fromEntries(D.masse.map(m => [m.id, m]));
  const GRUPPE = Object.fromEntries(D.gruppen.map(g => [g.k, g.name]));

  // ---------------------------------------------------------------- Speicher
  const leer = () => ({ vorhanden: {}, fertig: {}, hg: {}, masse: {}, notizen: '', bestueckt: false, letzter: 1 });
  let Z = leer();
  try { const s = JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null'); if (s && typeof s === 'object') Z = Object.assign(leer(), s); } catch (e) { /* ohne Speicher weiter */ }
  let zeitGesp;
  function speichern() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(Z)); } catch (e) { return; }
    const el = $('#gespeichert'); el.classList.add('zeigen');
    clearTimeout(zeitGesp); zeitGesp = setTimeout(() => el.classList.remove('zeigen'), 1200);
    navZahlen();
  }

  // ---------------------------------------------------------------- Maße
  function lies(text) {
    if (text == null) return null;
    const t = String(text).trim().replace(',', '.');
    if (t === '') return null;
    const n = Number(t);
    return isFinite(n) ? n : NaN;
  }
  function wert(m) {                      // eingetragener Wert, sonst Wert vom 22.09.
    const e = Z.masse[m.id];
    if (e != null && String(e).trim() !== '') return { v: lies(e), quelle: 'eingetragen' };
    if (m.vorbelegt != null) return { v: m.vorbelegt, quelle: 'gemessen ' + m.vorbelegt_am };
    return { v: null, quelle: '' };
  }
  // gleiche Regel wie messblatt.py: leer = offen, |gemessen − Modell| ≤ Toleranz = wie angenommen, sonst weicht ab
  function status(m, v) {
    if (v == null) return 'offen';
    if (isNaN(v)) return 'fehler';
    return Math.round(Math.abs(v - m.modell) * 100) / 100 <= m.tol ? 'wie' : 'ab';
  }
  const STATUS_TEXT = { offen: 'offen', wie: 'wie angenommen', ab: 'weicht ab – Claude passt an', fehler: 'keine Zahl' };
  const STATUS_KL = { offen: '', wie: 'gut', ab: 'warn', fehler: 'stopp' };
  const hatWert = m => { const w = wert(m).v; return w != null && !isNaN(w); };
  window.__mbStatus = status;            // für die Prüfung

  // ---------------------------------------------------------------- Schritte
  function zustand(s) {
    if (s.abschnitt === 'loeten' && Z.bestueckt) return 'uebersprungen';
    if (Z.fertig[s.nr]) return 'fertig';
    if (s.masse.length) {
      const fehlt = s.masse.filter(id => !hatWert(MASS[id]));
      if (fehlt.length) return 'gesperrt';
      return 'neu';
    }
    if (s.wartet) return 'wartet';
    return 'offen';
  }
  const erledigt = s => ['fertig', 'uebersprungen'].includes(zustand(s));
  function fortschritt(liste) { const n = liste.length; const f = liste.filter(erledigt).length; return { n, f, p: n ? Math.round(100 * f / n) : 0 }; }
  function naechster() { return D.schritte.find(s => !erledigt(s) && zustand(s) !== 'gesperrt') || D.schritte.find(s => !erledigt(s)); }

  // ---------------------------------------------------------------- kleine Bausteine
  const gr = t => `<span class="marke-gr g-${t.gruppe}" title="${esc(GRUPPE[t.gruppe])}">${t.gruppe === 'GDE' ? t.nr[0] : t.gruppe}</span>`;
  const teilLink = nr => { const t = TEIL[nr]; return `<a class="teilchip" href="#teil-${encodeURIComponent(nr)}">${gr(t)}<span><b class="mono">${esc(nr)}</b> ${esc(t.name)}</span></a>`; };
  const bild = (k, alt) => { const b = D.bilder[k]; return b ? `<img src="bilder/${k}.webp" width="${b.w}" height="${b.h}" alt="${esc(alt || '')}" loading="lazy" decoding="async">` : ''; };
  const balken = p => `<div class="balken" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;
  function fehlendeMasseVon(nr) { return D.masse.filter(m => m.teile.includes(nr) && !hatWert(m)); }
  function navZahlen() {
    const offen = D.masse.filter(m => m.blockiert && !hatWert(m)).length;
    $('#nav-masse').textContent = offen || '';
  }

  // ---------------------------------------------------------------- Ansichten
  const V = {};

  V.uebersicht = () => {
    const g = fortschritt(D.schritte);
    const n = naechster();
    const offen = D.masse.filter(m => !hatWert(m));
    const offenBlk = offen.filter(m => m.blockiert);
    const gesperrt = D.schritte.filter(s => zustand(s) === 'gesperrt');
    const neu = D.schritte.filter(s => zustand(s) === 'neu');
    const r = 64, u = 2 * Math.PI * r;
    return `
      <div class="kopf"><div><h1>Messbox 13.10.26 bauen</h1><p>Testreihe von AI-Photoguard · Stand ${esc(D.stand)} · offiziell bleibt die Messbox v4.1</p></div></div>
      <section class="karte aktiv held">
        <div class="ring" aria-label="Gesamtfortschritt ${g.p} Prozent">
          <svg viewBox="0 0 150 150" width="150" height="150"><circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--flaeche-2)" stroke-width="12"/>
          <circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--akzent)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${u}" stroke-dashoffset="${u * (1 - g.p / 100)}" style="transition:stroke-dashoffset .2s"/></svg>
          <div class="ring-wert"><span>${g.p} %</span><small>${g.f} von ${g.n} Schritten</small></div>
        </div>
        <div>
          ${n ? `<p class="klein-titel">Als Nächstes</p><h2>Schritt ${n.nr}: ${esc(n.titel)}</h2>
          <a class="knopf gross" href="#schritt-${n.nr}">Weiter bei Schritt ${n.nr} →</a>` : '<h2>Alles erledigt</h2>'}
        </div>
      </section>
      <div class="raster" style="margin-top:12px">
        <a class="karte" href="#masse" style="text-decoration:none;color:inherit">
          <div class="kennzahl">${offen.length}</div><p>Maße offen – davon <b>${offenBlk.length}</b> blockieren einen Bauschritt</p></a>
        <a class="karte" href="#bauen" style="text-decoration:none;color:inherit">
          <div class="kennzahl">${gesperrt.length}</div><p>Schritte gesperrt (warten auf Maße)</p></a>
        <a class="karte" href="#teile" style="text-decoration:none;color:inherit">
          <div class="kennzahl">${Object.values(Z.vorhanden).filter(Boolean).length}<span style="font-size:1rem;color:var(--text-2)"> / ${D.teile.length}</span></div><p>Teile als „vorhanden“ abgehakt</p></a>
      </div>
      <section class="karte" style="margin-top:12px"><h2>Bauabschnitte</h2>
        ${D.abschnitte.map(a => { const l = D.schritte.filter(s => s.abschnitt === a.id); const f = fortschritt(l); const erst = l.find(s => !erledigt(s)) || l[0];
          return `<a class="abschnitt" href="#schritt-${erst.nr}" style="display:block;padding:10px 0;border-top:1px solid var(--linie)"><div class="abschnitt-kopf"><b>${esc(a.titel)}</b><span>${f.f}/${f.n}</span></div>${balken(f.p)}</a>`; }).join('')}
      </section>
      ${gesperrt.length || neu.length ? `<section class="karte"><h2>Gesperrt auf einen Blick</h2><ul class="liste-einfach">
        ${gesperrt.map(s => `<li><span class="punkt gesperrt">${s.nr}</span><a href="#schritt-${s.nr}">${esc(s.titel)}</a><span class="pille stopp">erst Maß ${esc(s.masse.filter(id => !hatWert(MASS[id]))[0])}</span></li>`).join('')}
        ${neu.map(s => `<li><span class="punkt neu">${s.nr}</span><a href="#schritt-${s.nr}">${esc(s.titel)}</a><span class="pille warn">Maße da – Claude rechnet neu</span></li>`).join('')}
      </ul></section>` : ''}`;
  };

  let teilFilter = { q: '', g: 'alle', hervor: null };
  V.teile = () => {
    const chips = [['alle', 'Alle']].concat(D.gruppen.map(g => [g.k, g.name]));
    return `
      <div class="kopf"><div><h1>Teileliste</h1><p>${D.teile.length} Teile · Haken = „vorhanden“</p></div></div>
      <div class="werkzeugleiste"><input class="suche" id="suche" type="search" placeholder="Suchen: Nummer, Name, Maß …" value="${esc(teilFilter.q)}" aria-label="Teile suchen"></div>
      <div class="chips" role="group" aria-label="Gruppe">${chips.map(([k, n]) => `<button class="chip" type="button" data-g="${k}" aria-pressed="${teilFilter.g === k}">${k !== 'alle' ? `<span class="marke-gr g-${k}">${k === 'GDE' ? 'G/D/E' : k}</span>` : ''}${esc(n)} <span class="mono" style="opacity:.7">${k === 'alle' ? D.teile.length : D.teile.filter(t => t.gruppe === k).length}</span></button>`).join('')}</div>
      <div class="teile-tabelle" id="teile-liste"></div>`;
  };
  function teileListe() {
    const q = teilFilter.q.trim().toLowerCase();
    const liste = D.teile.filter(t => (teilFilter.g === 'alle' || t.gruppe === teilFilter.g) &&
      (!q || [t.nr, t.name, t.mass, t.quelle, t.druck].join(' ').toLowerCase().includes(q)));
    const el = $('#teile-liste');
    if (!liste.length) { el.innerHTML = '<p class="leer">Kein Teil gefunden.</p>'; return; }
    el.innerHTML = liste.map(t => {
      const fehlt = fehlendeMasseVon(t.nr);
      return `<div class="teil${teilFilter.hervor === t.nr ? ' hervor' : ''}" id="t-${esc(t.nr)}">
        ${gr(t)}<div class="nr mono">${esc(t.nr)}</div>
        <div class="koerper"><div class="name">${esc(t.name)} <span class="menge">× ${t.menge}</span></div>
          ${t.mass ? `<div class="detail mono">${esc(t.mass)}</div>` : ''}
          ${t.hinweis ? `<div class="detail" style="color:var(--warn)">${esc(t.hinweis)}</div>` : ''}
          <div class="meta">
            ${t.druck ? `<span class="pille ${t.druck.startsWith('sicher') ? 'gut' : 'warn'}">${esc(t.druck)}</span>` : ''}
            ${t.status ? `<span class="pille akz">${esc(t.status)}</span>` : ''}
            ${fehlt.map(m => `<a class="pille stopp" href="#mass-${m.id}">Maß fehlt: ${esc(m.id)}</a>`).join('')}
            ${t.schritte.length ? `<span class="detail">gebraucht in Schritt ${t.schritte.map(n => `<a href="#schritt-${n}">${n}</a>`).join(', ')}</span>` : ''}
          </div>
          <div class="detail" style="font-size:.78rem">Quelle: ${esc(t.quelle)}</div>
        </div>
        <label class="haken"><input type="checkbox" data-teil="${esc(t.nr)}" ${Z.vorhanden[t.nr] ? 'checked' : ''}><span>da</span></label>
      </div>`;
    }).join('');
  }

  V.masse = () => {
    const alle = D.masse, mit = alle.filter(hatWert).length;
    const blk = alle.filter(m => m.blockiert), spaeter = alle.filter(m => !m.blockiert);
    return `
      <div class="kopf"><div><h1>Maße eintragen</h1><p><b id="masse-zaehler">${mit} von ${alle.length}</b> gemessen · Millimeter, Komma oder Punkt</p></div>
        <a class="knopf zweit" href="#sichern">Maße für Claude kopieren</a></div>
      ${balken(Math.round(100 * mit / alle.length))}
      <p class="unterzeile" style="margin-top:12px">Status sofort nach der Regel aus dem Messblatt: leer = offen, Abweichung ≤ Toleranz = wie angenommen, sonst passt Claude das Teil an. Die Werte bleiben hier im Browser – in die Konstruktion übernimmt sie erst Claude.</p>
      <section class="karte gegenprobe" id="gegenproben"></section>
      <div class="gruppen-titel"><h2>Blockiert einen Bauschritt</h2><span class="pille stopp">${blk.filter(m => !hatWert(m)).length} offen</span></div>
      ${blk.map(massKarte).join('')}
      <div class="gruppen-titel"><h2>Später</h2><span class="pille">${spaeter.filter(m => !hatWert(m)).length} offen</span></div>
      ${spaeter.map(massKarte).join('')}`;
  };
  function massKarte(m) {
    const e = Z.masse[m.id];
    return `<article class="karte mass" id="mass-${m.id}">
      <div>
        <div class="kennung"><b>${esc(m.id)}</b>${m.param ? `<span class="pille mono">${esc(m.param)}</span>` : ''}${m.blockiert ? '<span class="pille stopp">blockiert</span>' : ''}</div>
        <h3>${esc(m.titel)}</h3>
        <p class="wie">${esc(m.wie)}</p>
        ${m.teile.length ? `<p class="klein-titel">Betroffene Teile</p><div class="teilchips">${m.teile.filter(n => TEIL[n]).map(teilLink).join('')}</div>` : ''}
        ${m.schritte.length ? `<p class="detail" style="margin-top:8px">sperrt Schritt ${m.schritte.map(n => `<a href="#schritt-${n}">${n}</a>`).join(', ')}</p>` : ''}
        ${m.skizze ? `<figure>${bild('messskizze', 'Skizze: wo die Maße A1–A8 und B5 liegen')}<figcaption class="detail">Skizze aus dem Messblatt (${m.skizze === 'seite' ? 'Seitenansicht rechts' : 'Draufsicht links'})</figcaption></figure>` : ''}
      </div>
      <div class="eingabe-feld">
        <dl class="modellwert"><dt>Messmittel</dt><dd style="font-family:var(--sans)">${esc(m.messmittel)}</dd>
          <dt>Modell</dt><dd>${zahlDe(m.modell)} ${esc(m.einheit)}</dd><dt>Toleranz</dt><dd>± ${zahlDe(m.tol)} ${esc(m.einheit)}</dd></dl>
        <label for="e-${m.id}">Dein Wert (${esc(m.einheit)})</label>
        <div class="eingabe-zeile"><input class="mass-eingabe" id="e-${m.id}" data-mass="${m.id}" inputmode="decimal" autocomplete="off" placeholder="${m.vorbelegt != null ? zahlDe(m.vorbelegt) : '–'}" value="${esc(e == null ? '' : e)}"></div>
        <div class="status" id="s-${m.id}">${statusHtml(m)}</div>
      </div>
    </article>`;
  }
  function statusHtml(m) {
    const w = wert(m), st = status(m, w.v);
    let h = `<span class="pille ${STATUS_KL[st]}">${STATUS_TEXT[st]}</span>`;
    if (st === 'wie' || st === 'ab') h += ` <span class="mono detail">${w.v - m.modell >= 0 ? '+' : '−'}${zahlDe(Math.abs(w.v - m.modell))}</span>`;
    if (w.quelle.startsWith('gemessen')) h += `<div class="vorbelegt">${zahlDe(w.v)} ${esc(m.einheit)} · ${esc(w.quelle)} (Feld leer lassen oder neu messen)</div>`;
    return h;
  }
  function gegenproben() {
    const el = $('#gegenproben'); if (!el) return;
    el.innerHTML = '<b>Gegenproben</b>' + D.gegenproben.map(g => {
      const a = wert(MASS[g.a]).v, b = wert(MASS[g.b]).v;
      if (a == null || b == null || isNaN(a) || isNaN(b)) return `<span class="pille">${g.a} + ${g.b} ≈ ${zahlDe(g.soll)} (${g.name}) – noch offen</span>`;
      const s = a + b, ok = Math.abs(s - g.soll) <= g.tol;
      return `<span class="pille ${ok ? 'gut' : 'stopp'}">${g.a} + ${g.b} = ${zahlDe(s)} ${ok ? '– passt' : '– bitte nachmessen (soll ' + zahlDe(g.soll) + ' ± ' + g.tol + ')'}</span>`;
    }).join('');
  }

  V.bauen = () => {
    const g = fortschritt(D.schritte), n = naechster();
    return `<div class="kopf"><div><h1>Bauabschnitte</h1><p>${g.f} von ${g.n} Schritten erledigt</p></div>
      ${n ? `<a class="knopf" href="#schritt-${n.nr}">Weiter bei Schritt ${n.nr}</a>` : ''}</div>
      ${D.abschnitte.map(a => { const l = D.schritte.filter(s => s.abschnitt === a.id); const f = fortschritt(l);
        return `<section class="karte"><div class="abschnitt-kopf"><h2 style="margin:0">${esc(a.titel)}</h2><span>${f.f}/${f.n}</span></div>
          <p class="detail" style="margin:2px 0 10px">${esc(a.kurz)}</p>${balken(f.p)}
          <ul class="schritt-liste">${l.map(s => { const z = zustand(s), ok = z === 'fertig' || z === 'uebersprungen';
            return `<li><a href="#schritt-${s.nr}"><span class="punkt ${ok ? 'fertig' : z}">${ok ? '✓' : s.nr}</span><span class="titel">${esc(s.titel)}</span>
              ${z === 'gesperrt' ? '<span class="pille stopp">gesperrt</span>' : z === 'neu' ? '<span class="pille warn">neu berechnen</span>' : z === 'wartet' ? '<span class="pille warn">wartet</span>' : z === 'uebersprungen' ? '<span class="pille">übersprungen</span>' : ''}</a></li>`; }).join('')}</ul>
          ${a.id === 'loeten' ? `<label class="haken" style="margin-top:10px"><input type="checkbox" id="bestueckt" ${Z.bestueckt ? 'checked' : ''}><span>Platine ist schon bestückt – Löten überspringen</span></label>` : ''}
        </section>`; }).join('')}`;
  };

  V.schritt = nr => {
    const s = D.schritte[nr - 1]; if (!s) return V.bauen();
    Z.letzter = nr; try { localStorage.setItem(SCHLUESSEL, JSON.stringify(Z)); } catch (e) { }
    const a = D.abschnitte.find(x => x.id === s.abschnitt), z = zustand(s);
    const fehlt = s.masse.filter(id => !hatWert(MASS[id]));
    return `
      <p class="unterzeile" style="margin:0 0 10px"><a href="#bauen">Bauabschnitte</a> › ${esc(a.titel)}</p>
      <article class="karte aktiv">
        ${s.bild ? `<div class="schritt-bild">${bild(s.bild, s.titel)}</div>` : ''}
        <span class="schritt-nr">Schritt ${s.nr} von ${D.schritte.length}</span>
        <h1 style="margin-top:4px">${esc(s.titel)}</h1>
        ${z === 'gesperrt' ? `<div class="sperre"><b>Gesperrt – erst ${fehlt.length === 1 ? 'Maß' : 'die Maße'} eintragen</b>Dieses Teil hängt an Maßen, die noch fehlen.<div class="chips">${fehlt.map(id => `<a class="pille stopp" href="#mass-${id}">Maß ${esc(id)} eintragen</a>`).join('')}</div></div>` : ''}
        ${z === 'neu' ? `<div class="sperre neu"><b>Maße da – Claude muss das Teil neu berechnen</b>Kopiere die Maße unter „Sichern“ und schick sie Claude. Danach gibt es neue Dateien.<div class="chips">${s.masse.map(id => `<a class="pille warn" href="#mass-${id}">${esc(id)}</a>`).join('')}</div></div>` : ''}
        ${z === 'uebersprungen' ? '<div class="sperre neu"><b>Übersprungen</b>Die Platine ist als „schon bestückt“ markiert (Bauabschnitte).</div>' : ''}
        ${s.wartet ? `<div class="warnung"><b>Wartet:</b> ${esc(s.wartet)}</div>` : ''}
        <div class="zweispaltig">
          <div><p class="klein-titel">Teile</p><div class="teilchips">${s.teile.map(teilLink).join('')}</div></div>
          <div><p class="klein-titel">Werkzeug</p><p style="margin:0">${esc(s.werkzeug)}</p></div>
        </div>
        <p class="klein-titel">Handgriffe</p>
        <ol class="handgriffe">${s.handgriffe.map((h, i) => { const k = s.nr + '-' + i; return `<li class="${Z.hg[k] ? 'erledigt' : ''}"><span>${esc(h)}</span><label class="haken" aria-label="Handgriff ${i + 1} erledigt"><input type="checkbox" data-hg="${k}" ${Z.hg[k] ? 'checked' : ''}></label></li>`; }).join('')}</ol>
        ${s.cmd ? `<p class="klein-titel" style="margin-top:14px">Befehl</p><pre class="cmd">${esc(s.cmd)}</pre>` : ''}
        ${s.pruefen ? `<div class="pruefen"><b>Prüfen</b>${esc(s.pruefen)}</div>` : ''}
        ${s.warn.map(w => `<div class="warnung"><b>Achtung:</b> ${esc(w)}</div>`).join('')}
        <button class="knopf gross erledigt-knopf ${Z.fertig[s.nr] ? 'ist' : ''}" type="button" id="erledigt" ${z === 'gesperrt' ? 'disabled' : ''}>${Z.fertig[s.nr] ? '✓ Erledigt' : 'Schritt erledigt'}</button>
        <div class="blaettern">
          <a class="knopf zweit gross" href="#schritt-${Math.max(1, s.nr - 1)}" ${s.nr === 1 ? 'style="visibility:hidden"' : ''}>← Zurück</a>
          <a class="knopf gross" href="#schritt-${s.nr + 1}" ${s.nr === D.schritte.length ? 'style="visibility:hidden"' : ''}>Weiter →</a>
        </div>
        <p class="quelle">Quelle: ${esc(s.quelle)}</p>
      </article>`;
  };

  V.werkzeug = () => `<div class="kopf"><div><h1>Werkzeug</h1><p>Alles, was in den Schritten vorkommt</p></div></div>
    <div class="raster">${D.werkzeug.map(w => `<section class="karte"><h3>${esc(w.gruppe)}</h3><ul class="liste-einfach">${w.teile.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="quelle">Quelle: ${esc(w.quelle)}</p></section>`).join('')}</div>`;

  V.notizen = () => `<div class="kopf"><div><h1>Notizen</h1><p>Speichert sich beim Tippen</p></div></div>
    <textarea class="notiz" id="notiz" placeholder="z. B. Bodenplatte gemessen: 226,1 × 171,0 …">${esc(Z.notizen)}</textarea>`;

  V.sichern = () => `<div class="kopf"><div><h1>Sichern</h1></div></div>
    <section class="karte"><p style="margin-top:0">Dein Fortschritt (Haken, Maße, Notizen) liegt nur im Browser <b>dieses Geräts</b>. Mit Export und Import überträgst du ihn z. B. vom iPad aufs Handy.</p>
      <div class="knopfreihe"><button class="knopf" type="button" id="export">Fortschritt exportieren</button>
      <label class="knopf zweit" for="import-datei" style="cursor:pointer">Importieren</label><input type="file" id="import-datei" accept="application/json,.json" hidden></div>
      <p class="detail" id="import-meldung"></p></section>
    <section class="karte"><h2>Maße für Claude</h2><p style="margin-top:0">Kopiert alle Maße mit Wert als Text – einfach im Chat einfügen.</p>
      <textarea class="notiz" id="masse-text" style="min-height:180px" readonly></textarea>
      <div class="knopfreihe"><button class="knopf" type="button" id="kopieren">Maße für Claude kopieren</button></div></section>
    <section class="karte"><h2>Zurücksetzen</h2><p style="margin-top:0">Löscht alle Haken, Maße und Notizen auf diesem Gerät.</p>
      <button class="knopf zweit" type="button" id="reset" style="border-color:var(--stopp);color:var(--stopp)">Alles zurücksetzen</button></section>`;

  function masseText() {
    const zeilen = D.masse.filter(hatWert).map(m => {
      const w = wert(m), st = status(m, w.v);
      return `${m.id} = ${zahlDe(w.v)} ${m.einheit} (Modell ${zahlDe(m.modell)}, ${st === 'wie' ? 'wie angenommen' : 'weicht ab'}${w.quelle.startsWith('gemessen') ? ', ' + w.quelle : ''})`;
    });
    const gp = D.gegenproben.map(g => { const a = wert(MASS[g.a]).v, b = wert(MASS[g.b]).v; return (a != null && b != null) ? `Gegenprobe ${g.a} + ${g.b} = ${zahlDe(a + b)} (soll ${zahlDe(g.soll)})` : null; }).filter(Boolean);
    return ['Messbox 13.10.26 – Maße aus dem Baubegleiter (' + new Date().toLocaleDateString('de-DE') + ')'].concat(zeilen, gp).join('\n');
  }
  window.__mbMasseText = masseText;

  // ---------------------------------------------------------------- Router
  function zeige() {
    const h = decodeURIComponent(location.hash.slice(1)) || 'uebersicht';
    let ziel = h, html;
    if (h.startsWith('schritt-')) { ziel = 'bauen'; html = V.schritt(parseInt(h.slice(8), 10)); }
    else if (h.startsWith('teil-')) { ziel = 'teile'; teilFilter = { q: '', g: 'alle', hervor: h.slice(5) }; html = V.teile(); }
    else if (h.startsWith('mass-')) { ziel = 'masse'; html = V.masse(); }
    else if (V[h] && h !== 'schritt') { html = V[h](); if (h === 'teile') teilFilter.hervor = null; }
    else { ziel = 'uebersicht'; html = V.uebersicht(); }
    const main = $('#inhalt');
    main.innerHTML = html;
    document.querySelectorAll('.nav > a').forEach(a => a.classList.toggle('aktiv', a.dataset.ziel === ziel));
    if (ziel === 'teile') teileListe();
    if (ziel === 'masse') gegenproben();
    if (ziel === 'sichern') $('#masse-text').value = masseText();
    const anker = h.startsWith('mass-') ? document.getElementById(h) : h.startsWith('teil-') ? document.getElementById('t-' + h.slice(5)) : null;
    if (anker) {
      anker.scrollIntoView({ block: 'start' }); anker.classList.add('aktiv');
      if (h.startsWith('mass-')) { const i = $('input', anker); if (i) setTimeout(() => i.focus({ preventScroll: true }), 50); }
    } else window.scrollTo(0, 0);
    document.title = (ziel === 'uebersicht' ? '' : ($('h1', main) ? $('h1', main).textContent + ' · ' : '')) + 'Messbox Baubegleiter';
  }
  window.addEventListener('hashchange', zeige);

  // ---------------------------------------------------------------- Ereignisse
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'suche') { teilFilter.q = t.value; teilFilter.hervor = null; teileListe(); }
    if (t.dataset.mass) {
      const m = MASS[t.dataset.mass];
      if (t.value.trim() === '') delete Z.masse[m.id]; else Z.masse[m.id] = t.value.trim();
      speichern();
      $('#s-' + m.id).innerHTML = statusHtml(m);
      const mit = D.masse.filter(hatWert).length; $('#masse-zaehler').textContent = `${mit} von ${D.masse.length}`;
      gegenproben();
    }
    if (t.id === 'notiz') { Z.notizen = t.value; speichern(); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.teil) { if (t.checked) Z.vorhanden[t.dataset.teil] = true; else delete Z.vorhanden[t.dataset.teil]; speichern(); }
    if (t.dataset.hg) { if (t.checked) Z.hg[t.dataset.hg] = true; else delete Z.hg[t.dataset.hg]; t.closest('li').classList.toggle('erledigt', t.checked); speichern(); }
    if (t.id === 'bestueckt') { Z.bestueckt = t.checked; speichern(); zeige(); }
    if (t.id === 'import-datei' && t.files[0]) {
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(r.result); if (!d || d.app !== 'messbox-baubegleiter' || typeof d.stand !== 'object') throw new Error('falsche Datei');
          Z = Object.assign(leer(), d.stand); speichern();
          $('#import-meldung').textContent = 'Importiert ✓ – ' + Object.keys(Z.masse).length + ' Maße, ' + Object.keys(Z.fertig).length + ' Schritte.';
        } catch (err) { $('#import-meldung').textContent = 'Das ist keine Export-Datei des Baubegleiters.'; }
      };
      r.readAsText(t.files[0]);
    }
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.g) { teilFilter.g = t.dataset.g; document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.g === teilFilter.g)); teileListe(); }
    if (t.id === 'erledigt') {
      const nr = parseInt(location.hash.slice(9), 10);
      if (Z.fertig[nr]) delete Z.fertig[nr]; else Z.fertig[nr] = true;
      speichern();
      if (Z.fertig[nr] && nr < D.schritte.length) location.hash = '#schritt-' + (nr + 1); else zeige();
    }
    if (t.id === 'export') {
      const blob = new Blob([JSON.stringify({ app: 'messbox-baubegleiter', version: 1, exportiert: new Date().toISOString(), stand: Z }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'messbox-baubegleiter-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
    if (t.id === 'kopieren') {
      const txt = masseText(), ta = $('#masse-text'); ta.value = txt;
      const ok = () => { t.textContent = 'Kopiert ✓'; setTimeout(() => { t.textContent = 'Maße für Claude kopieren'; }, 1500); };
      const alt = () => { ta.select(); try { document.execCommand('copy'); } catch (err) { } ok(); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, alt); else alt();
    }
    if (t.id === 'reset' && confirm('Wirklich alle Haken, Maße und Notizen auf diesem Gerät löschen?')) { Z = leer(); speichern(); zeige(); }
    if (t.id === 'thema') {
      const html = document.documentElement;
      const dunkel = html.dataset.theme ? html.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      const neu = dunkel ? 'light' : 'dark'; html.dataset.theme = neu;
      try { localStorage.setItem('mb-bb-theme', neu); } catch (err) { }
    }
  });

  navZahlen();
  zeige();
})();
