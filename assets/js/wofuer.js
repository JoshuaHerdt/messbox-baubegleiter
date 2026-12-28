/* Seite „Wofür das alles?“ (28.12.2026): sechs Animationen aus baubegleiter/wofuer (Blender), wenig Text. Prinzipbilder, keine Messwerte. */
window.MBWOFUER = (() => {
  // marken: [Text, links %, oben %, von s, bis s]; ohne Zeiten immer zu sehen
  const S = [
    { v: 'farbstoff', t: 'Licht macht Farbe blass', x: 'In dem kleinen Glas ist Methylenblau, ein blauer Farbstoff. Unter Licht verschwindet das Blau langsam. Wir wollen wissen, wie schnell das geht und welche Lichtfarbe am stärksten wirkt.', m: [['Lampe', 62, 10], ['Farbstoff im Glas', 64, 76]] },
    { h: 'Warum nicht einfach im dunklen Zimmer?', hx: 'Dafür gibt es drei Gründe.' },
    { v: 'zimmer', t: '1. Ein Zimmer ist nie ganz dunkel', x: 'Bildschirm, Lämpchen, Türspalt: Auch dieses Licht trifft den Farbstoff und das Messgerät. Dann misst du das Zimmer mit.', m: [['Lämpchen', 11, 79], ['Bildschirm', 59, 88], ['Tür geht auf', 74, 8, 2.4, 7.4]] },
    { v: 'hand', t: '2. Von Hand ist es jedes Mal anders', x: 'Der rote Balken zeigt, wie viel Licht im Glas ankommt. Wackelt die Lampe, schwankt er. Sitzt sie fest, bleibt er gleich, und nur dann kann man Messungen vergleichen.', m: [['Lampe in der Hand', 24, 92], ['Lampe sitzt fest', 72, 92]] },
    { v: 'takt', t: '3. Messen geht nur in der Pause', x: 'Solange die Lampe leuchtet, blendet sie das Messgerät. Darum wechselt es sich ab: 11 Sekunden Licht, 6 Sekunden Pause mit Messung. In zwei Stunden sind das über 400 Messungen.', m: [['Wie blau?', 58, 28], ['Zeit', 86, 82]], takt: 1 },
    { h: 'Darum bauen wir die Messbox' },
    { v: 'box', t: 'Außen zu, innen immer gleich', x: '', m: [['Fremdes Licht prallt ab', 26, 92, 0, 3.6], ['Licht kommt von oben', 76, 40, 5.2, 9.3], ['Glas mit Licht', 74, 60, 5.2, 9.3], ['Zweites Glas ohne Licht', 57, 83, 5.2, 9.3]],
      l: [['Dicht', 'Die Box ist aus Aluminium und innen schwarz.'], ['Fest', 'Lampe und Glas sitzen immer an der gleichen Stelle.'], ['Von allein', 'Licht, Pause und Messung laufen zwei Stunden ohne uns.'], ['Überwacht', 'Temperatur und Feuchte werden mitgeschrieben.'], ['Mit Gegenprobe', 'Das zweite Glas bekommt kein Licht. Bleibt es blau, lag es wirklich am Licht.']] },
    { v: 'farben', t: 'Am Ende sagt der Computer es voraus', x: 'Wir messen vier Lichtfarben. Daraus lernt unser Programm und sagt voraus, was bei einer fünften passiert. Danach messen wir nach, ob es stimmt.', m: [['Rot', 11.5, 93], ['Gelb', 30.5, 93], ['Türkis', 50, 93], ['Blau', 69.5, 93], ['Vorhersage', 88, 93, 4.8, 8.6]] }];
  const RUHE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const film = s => `<div class="w-film" data-w="${s.v}"><video src="wofuer/${s.v}.mp4" poster="wofuer/${s.v}.webp" width="1120" height="700" muted loop playsinline preload="none"${RUHE ? ' controls' : ''} aria-label="Animation: ${s.t}"></video>${s.m.map(([t, x, y, a, b]) => `<span style="left:${x}%;top:${y}%"${a !== undefined ? ` data-a="${a}" data-b="${b}" hidden` : ''}>${t}</span>`).join('')}${s.takt ? '<span class="w-takt" style="left:14%;top:12%">Licht an</span>' : ''}</div>`;
  const html = () => `<header class="seitenkopf h-kopf"><h1>Wofür das alles?</h1><p class="unter">AI-Photoguard soll vorhersagen, wie schnell Licht einen Farbstoff ausbleicht. Dafür brauchen wir saubere Messungen, und dafür die Box.</p></header><div class="wofuer">${S.map(s => s.h ? `<div class="w-kopf"><h2>${s.h}</h2>${s.hx ? `<p>${s.hx}</p>` : ''}</div>` : `<section>${film(s)}<div class="w-text"><h3>${s.t}</h3>${s.x ? `<p>${s.x}</p>` : ''}${s.l ? `<dl>${s.l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}</div></section>`).join('')}<p class="detail">Die Animationen zeigen das Prinzip, eigene Messwerte gibt es noch nicht.</p></div>`;
  let uhr = 0;
  function start() {
    cancelAnimationFrame(uhr); const F = [...document.querySelectorAll('.w-film')]; if (!F.length) return;
    const seh = new IntersectionObserver(E => E.forEach(e => { const v = e.target.querySelector('video'); if (e.isIntersecting && !RUHE) { v.preload = 'auto'; v.play().catch(() => { if (!v.error) v.controls = true; }); } else v.pause(); }), { threshold: .35 }); F.forEach(f => seh.observe(f));
    const lauf = () => {
      if (!F[0].isConnected) { seh.disconnect(); return; }
      for (const f of F) { const v = f.querySelector('video'); if (v.paused && v.currentTime === 0 && v.readyState < 2) continue; const t = v.currentTime; f.querySelectorAll('[data-a]').forEach(m => { m.hidden = t < +m.dataset.a || t > +m.dataset.b; }); const k = f.querySelector('.w-takt'); if (k) { const q = t % 1.7, n = t < 11.9, x = !n ? 'Licht aus' : q < 1 ? 'Licht an' : 'Pause, jetzt wird gemessen'; if (k.textContent !== x) { k.textContent = x; k.classList.toggle('an', x === 'Licht an'); } } }
      uhr = requestAnimationFrame(lauf);
    }; lauf();
  }
  return { html, start };
})();
