/* Gemeinsamer Fortschritt über Supabase (kostenloser Online-Speicher).
   Jede Änderung ist eine Zeile in der Tabelle „stand“: was (art + schluessel), Wert, wer, wann.
   Ohne Konfiguration (assets/js/team-config.js) bleibt alles wie bisher nur auf diesem Gerät. */
(function () {
  'use strict';
  const CFG = window.MB_SUPABASE || {};
  const ARTEN = ['vorhanden', 'fertig', 'hg', 'loet', 'ft', 'masse'];
  const NAMEN = Object.keys(window.MBNAMEN || { Joshi: 1, Max: 1, Helena: 1 });
  // Die Datenbank erlaubt in „wer“ nur diese drei (quelle/supabase.sql). Haken von Christian stehen deshalb als { w: Wert, von: 'Christian' } in „wert“.
  const DBNAMEN = ['Joshi', 'Max', 'Helena'], echt = z => z && z.wert && typeof z.wert === 'object' && typeof z.wert.von === 'string' ? { ...z, wer: z.wert.von, wert: z.wert.w } : z;
  const kodieren = s => String(s).replace(/[^A-Za-z0-9_\-.:@+]/g, c => '~' + c.charCodeAt(0).toString(16) + '~');
  let sb = null, bereit = false, zeilen = {};
  const zeitgeber = {}, ketten = {};
  const status = (text, art) => {
    window.MBTEAM_STATUS = { text, art };
    document.querySelectorAll('[data-team-status]').forEach(el => { el.textContent = text; el.dataset.art = art; });
  };
  const ich = () => { try { const n = localStorage.getItem('mb-bb-ich'); return NAMEN.includes(n) ? n : null; } catch (e) { return null; } };

  function verteilen() {
    const g = { vorhanden: {}, fertig: {}, hg: {}, loet: {}, ft: {}, masse: {}, notizen: '', bestueckt: false, meta: {} };
    for (const r of Object.values(zeilen)) {
      const z = echt(r); if (!z || typeof z.art !== 'string') continue;
      const key = String(z.schluessel), w = z.wert;
      g.meta[z.art + '|' + key] = { wer: NAMEN.includes(z.wer) ? z.wer : '?', zeit: z.zeit, an: !!w };
      if (ARTEN.includes(z.art)) {
        if (z.art === 'masse') { if (typeof w === 'string' && w !== '' && w.length < 30) g.masse[key] = w; }
        else if (w === true) g[z.art][key] = true;
        else if (w === 'fehlt' && z.art === 'vorhanden' && key.startsWith('heute-')) g.vorhanden[key] = 'fehlt';   // „Hab ich nicht“
      } else if (z.art === 'notiz' && typeof w === 'string') g.notizen = w;
      else if (z.art === 'opt' && key === 'bestueckt') g.bestueckt = w === true;
    }
    window.MBAPP.uebernehmen(g);
  }
  function eintragen(z) { if (z && z.id) { zeilen[z.id] = z; } }

  async function laden() {
    const { data, error } = await sb.from('stand').select('*').limit(5000);
    if (error) throw error;
    zeilen = {}; (data || []).forEach(eintragen);
    verteilen();
  }

  function schreibe(art, key, wert) {
    if (!sb) return;
    const wer = ich();
    if (!wer) { window.MBAPP.anmelden(); return; }
    const id = art + '~~' + kodieren(key);
    const zeile = { id, art, schluessel: String(key), wert: wert === undefined ? null : wert, wer, zeit: new Date().toISOString() };
    if (!DBNAMEN.includes(wer)) { zeile.wert = { w: zeile.wert, von: wer }; zeile.wer = DBNAMEN[0]; }
    zeilen[id] = zeile;                                    // sofort lokal zeigen
    const tu = () => {
      ketten[id] = (ketten[id] || Promise.resolve()).then(async () => {
        const { error } = await sb.from('stand').upsert(zeile, { onConflict: 'id' });
        if (error) { status('Speichern fehlgeschlagen – Internet? Der Haken ist nur auf diesem Gerät.', 'fehler'); throw error; }
        status('Gemeinsam gespeichert ✓ – alle sehen denselben Stand.', 'ok');
      }).catch(() => { });
    };
    if (art === 'masse' || art === 'notiz') { clearTimeout(zeitgeber[id]); zeitgeber[id] = setTimeout(tu, 700); } else tu();
  }

  async function start() {
    if (!CFG.url || !CFG.key) { status('Gemeinsamer Speicher noch nicht eingerichtet – Haken bleiben auf diesem Gerät.', 'lokal'); return; }
    window.MBTEAM = { schreibe, aktiv: () => bereit, ich };
    status('Verbinde mit dem gemeinsamen Speicher …', 'laden');
    try {
      if (!window.supabase) await new Promise((ok, f) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/dist/umd/supabase.min.js'; s.onload = ok; s.onerror = f; document.head.append(s); });
      sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: false } });
      await laden();
      bereit = true;
      status('Gemeinsam gespeichert ✓ – alle sehen denselben Stand.', 'ok');
      sb.channel('stand-live').on('postgres_changes', { event: '*', schema: 'public', table: 'stand' }, p => { if (p.new && p.new.id) { eintragen(p.new); verteilen(); } }).subscribe();
      setInterval(() => { if (document.visibilityState === 'visible') laden().catch(() => { }); }, 20000);   // falls Live-Verbindung hängt
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') laden().catch(() => { }); });
    } catch (e) {
      status('Gemeinsamer Speicher nicht erreichbar – Haken bleiben vorerst auf diesem Gerät.', 'fehler');
    }
  }
  start();
})();
