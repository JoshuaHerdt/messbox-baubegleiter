/* Seite „Fehler finden“: Übersicht, Wege mit Gut und Schlecht, 3D-Szene je Prüfung. Bühne kommt aus bau3d.js (Haken B3FEHLER).
   Ergebnisse stehen nur in diesem Browser (sessionStorage), nichts geht in die Datenbank. */
window.FEHLER_START = B => {
  'use strict';
  const { $, esc } = B, NUR = new URLSearchParams(location.search).get('nur'), S = window.B3F3D(B), K = window.FEHLER_DATEN(S, B), W = $('#wahl'), SP = $('#spieler');
  let weg = []; try { weg = JSON.parse(sessionStorage.getItem('mb-fehler') || '[]'); } catch (e) { }
  const merke = () => { try { sessionStorage.setItem('mb-fehler', JSON.stringify(weg)); } catch (e) { } };
  const thema = id => K.find(k => k.id === id), zu = (k, z) => z === 'alle' ? '#alle' : z === 'ok' ? '#gefunden' : typeof z === 'number' ? `#${k.id}-${z}` : '#' + z;
  const wohin = (k, z) => { if (z === 'ok') return 'fertig, noch einmal testen'; if (z === 'alle') return 'zur Übersicht'; const [id, n] = typeof z === 'number' ? [k.id, z] : z.split('-'), q = thema(id); return q ? (id === k.id ? '' : q.t + ': ') + q.s[(n || 1) - 1].t : ''; };
  const tabelle = T => `<table class="fe-tab"><thead><tr>${T[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${T.slice(1).map(z => `<tr>${z.map(c => `<td>${/^<a /.test(c) ? c : esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const STROM = { aus: ['', 'Strom ist aus: Netzteil und USB ab'], usb: ['an', 'Nur USB steckt'], an: ['an', 'Mit Strom: Netzteil und USB stecken'] };

  function uebersicht() {
    B.weg(); SP.hidden = true; W.hidden = false; document.title = 'Fehler finden · Messbox Baubegleiter'; const gr = [...new Set(K.map(k => k.g))], n = K.reduce((a, k) => a + k.s.length, 0);
    W.innerHTML = `<a class="heim" href="index.html#heute">← Zur Startseite</a><h1>Fehler finden</h1><p>Such dir aus, was nicht geht. ${n} Prüfungen mit 3D-Bild zeigen dir, wo du messen musst und was das Ergebnis bedeutet.</p>
      <div class="fe-jetzt"><h2>Jetzt dran: Die LED bleibt dunkel</h2><p>Stand 2. Januar: Zwei Module werden erkannt, der Reed-Kontakt ist zu, aber es kommt kein Licht. LED-Modul und Kabel W2 sind gemessen und gut. Als Nächstes die Spannung an J2 messen, während die LED eingeschaltet ist.</p><div class="fe-reihe"><a class="knopf gross" href="#led-6">Hier weitermachen</a><a class="knopf zweit" href="#led">LED-Suche von vorne</a></div></div>
      <h2>Schnell zum Ziel</h2><div class="fe-reihe"><a class="knopf" href="test.html">Testprogramm öffnen</a><a class="knopf zweit" href="#mm">Multimeter einstellen</a><a class="knopf zweit" href="#bruecke">Reed-Kontakt umgehen</a></div>
      <label for="suche"><h2>Was geht nicht?</h2></label><input class="fe-suche" id="suche" type="search" placeholder="zum Beispiel: LED, piept dreimal, Karte" autocomplete="off"><p id="leer" role="status" hidden>Nichts gefunden. Nimm ein anderes Wort oder beginne mit „So gehst du vor“.</p>
      ${gr.map(g => `<section data-g><h2>${esc(g)}</h2><ol class="fe-liste">${K.filter(k => k.g === g).map(k => `<li data-w="${esc((k.t + ' ' + k.k + ' ' + k.w + ' ' + k.s.map(s => s.t).join(' ')).toLowerCase())}"><a href="#${k.id}"><b>${esc(k.t)}</b><small>${esc(k.k)}</small><span class="fe-n">${k.s.length === 1 ? '1 Prüfung' : k.s.length + ' Prüfungen'}</span></a></li>`).join('')}</ol></section>`).join('')}`;
    $('#suche').oninput = e => { const q = e.target.value.toLowerCase().trim().split(/\s+/).filter(Boolean); let da = 0; W.querySelectorAll('.fe-liste li').forEach(l => { const ok = q.every(x => l.dataset.w.includes(x)); l.hidden = !ok; da += ok; }); W.querySelectorAll('[data-g]').forEach(s => { s.hidden = !s.querySelector('li:not([hidden])'); }); $('#leer').hidden = da > 0; };
  }
  function gefunden() {
    B.weg(); SP.hidden = true; W.hidden = false; document.title = 'Fehler gefunden · Messbox Baubegleiter';
    W.innerHTML = `<a class="heim" href="#alle">← Alle Fehler</a><h1>Gut, das war es</h1><p>Mach jetzt zwei Dinge:</p><ol class="fe-tisch" style="list-style:none;padding:0"><li class="fe-jetzt"><h2>1. Alles noch einmal prüfen</h2><p>Die Box testet sich selbst, das dauert etwa 4 Minuten.</p><a class="knopf" href="test.html">Testprogramm öffnen</a></li><li class="fe-jetzt"><h2>2. Normales Programm wieder aufspielen</h2><p>Nur nötig, wenn das Testprogramm auf dem ESP32 ist.</p><a class="knopf zweit" href="test.html#auf">Zum Aufspielen</a></li></ol>${wegListe()}<p><a class="knopf zweit" href="bau3d.html">Weiter bauen</a></p>`;
  }
  const wegListe = () => weg.length ? `<details class="fe-weg"><summary>Was du bis jetzt geprüft hast (${weg.length})</summary><ol>${weg.map(([id, n, e, x]) => { const k = thema(id); return k && k.s[n] ? `<li><a href="#${id}-${n + 1}">${esc(k.t)}: ${esc(k.s[n].t)}</a> <span class="${e}">${esc(x)}</span></li>` : ''; }).join('')}</ol><button type="button" class="knopf zweit" id="leeren">Liste leeren</button></details>` : '';
  let lauf = 0;
  async function pruefung(id, n) {
    const k = thema(id), st = k && k.s[n]; if (!st) { uebersicht(); return; } const nr = ++lauf; W.hidden = true; SP.hidden = false; document.title = `${st.t} · Fehler finden`;
    const s1 = STROM[st.strom], M = st.mm && !['ohm', 'diode', 'piep', 'volt'].includes(st.mm) ? null : st.mm;
    $('#inhalt').innerHTML = `<small class="b3-zahl">${esc(k.t)}</small><small>Prüfung ${n + 1} von ${k.s.length}</small><h1>${esc(st.t)}</h1>${s1 ? `<span class="fe-strom ${s1[0]}">${s1[1]}</span>` : ''}${st.h ? `<div class="warnung"><b>${esc(st.h[0])}</b>${esc(st.h[1])}</div>` : ''}${st.x.split('\n').map(z => `<p>${z}</p>`).join('')}${st.tab && !st.mm ? tabelle(st.tab) : ''}${st.ok ? `<div class="b3-ok"><b>Gut</b>${esc(st.ok[0])}</div><div class="b3-ok schlecht"><b>Schlecht</b>${esc(st.ok[1])}</div>` : ''}${st.tab && st.mm ? tabelle(st.tab) : ''}${M ? B.mm.mmKasten({ mm: M }) : ''}${wegListe()}`;
    $('#punkte').innerHTML = k.s.map((q, i) => { const e = weg.filter(w => w[0] === id && w[1] === i).pop(); return `<a href="#${id}-${i + 1}" title="${esc(q.t)}" aria-label="Prüfung ${i + 1}: ${esc(q.t)}"${i === n ? ' aria-current="step"' : ''} class="${e ? e[2] : ''}">${i + 1}</a>`; }).join('');
    const knopf = (q, c) => `<button type="button" class="${c}" data-z="${esc(zu(k, q[1]))}" data-e="${c === 'fe-gut' ? 'g' : 's'}">${esc(q[0])}<small>${esc(wohin(k, q[1]))}</small></button>`, letzte = n === k.s.length - 1;
    $('#wahlknoepfe').innerHTML = `<button type="button" class="knopf zweit fe-zurueck" id="vor" aria-label="Zurück">←</button>` + (st.gut || st.nein ? (st.gut ? knopf(st.gut, 'fe-gut') : '') + (st.nein ? knopf(st.nein, 'fe-nein') : '') + (st.mehr || []).map(q => knopf(q, 'fe-nein')).join('') + (!st.nein && !letzte ? `<a class="knopf" href="#${id}-${n + 2}">Weiter →</a>` : '') : letzte ? '<a class="knopf gross" href="#alle">Fertig, zur Übersicht</a>' : `<a class="knopf gross" href="#${id}-${n + 2}">Weiter →</a>`);
    $('#roll').scrollTop = 0; const la = $('#laden'); la.hidden = false; la.textContent = '3D lädt …';
    try { const s = await st.z(); if (nr !== lauf) return; window.FE.da = ''; B.zeige(s, true); la.hidden = true; bereit(id, n); } catch (e) { console.error(`Szene ${id}-${n + 1}:`, e); if (nr === lauf) la.textContent = 'Das 3D-Bild konnte nicht laden. Der Text daneben stimmt trotzdem.'; }
  }
  const bereit = (id, n) => { window.FE.da = `${id}-${n + 1}`; };
  window.FE = { K, B, S, da: '' };
  window.B3 = { async fertig() { const h = location.hash.slice(1); for (let i = 0; i < 400 && window.FE.da !== h; i++) await new Promise(j => setTimeout(j, 50)); if (window.FE.da !== h) throw new Error('nicht geladen'); }, zeit: t => B.zeit(t), get szene() { return B.szene; } };      // nur zum Prüfen (werkzeug/_h.js)
  const route = () => { const h = decodeURIComponent(location.hash.slice(1)); if (!h || h === 'alle') return uebersicht(); if (h === 'gefunden') return gefunden(); const [id, n] = h.split('-'); pruefung(id, Math.max(1, parseInt(n, 10) || 1) - 1); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (b) { const [id, n] = location.hash.slice(1).split('-'), i = (parseInt(n, 10) || 1) - 1; weg = weg.filter(w => !(w[0] === id && w[1] === i)); weg.push([id, i, b.dataset.e, b.firstChild.textContent]); merke(); location.hash = b.dataset.z; } else if (e.target.closest('#vor')) history.length > 1 ? history.back() : (location.hash = '#alle'); else if (e.target.closest('#leeren')) { weg = []; merke(); route(); } });
  const P = $('#pause'), pause = an => { B.pause(an); P.setAttribute('aria-pressed', an); P.textContent = an ? 'Abspielen' : 'Pause'; }; $('#nochmal').onclick = () => { B.nochmal(); pause(false); }; P.onclick = () => pause(P.getAttribute('aria-pressed') !== 'true'); $('#blick').onclick = () => B.blick();
  addEventListener('hashchange', route); if (NUR) document.body.classList.add('b3-nur'); route();
};
