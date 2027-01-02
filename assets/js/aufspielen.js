/* Programm per Browser auf den ESP32 spielen (Web Serial). Bibliothek: esptool-js von Espressif, Lizenz Apache-2.0. Dateien: window.MBFW aus flash_daten.js */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), log = t => { const l = $('#auf-log'); l.textContent = (l.textContent + t).slice(-9000); l.scrollTop = 1e6; }, text = t => { $('#auf-text').textContent = t; }, balken = w => { $('#spur i').style.width = (100 * w).toFixed(1) + '%'; };
  const KN = [...document.querySelectorAll('[data-fw]')]; if (!('serial' in navigator)) { KN.forEach(b => b.disabled = true); $('#auf').insertAdjacentHTML('beforeend', '<p class="warnung">Dieser Browser kann das nicht. Öffne die Seite am Computer in Chrome oder Edge.</p>'); return; }
  const bytes = atob;      // diese Fassung der Bibliothek will Text mit einem Zeichen je Byte
  async function auf(art) {
    const F = window.MBFW[art]; let port; try { port = await navigator.serial.requestPort(); } catch (e) { $('#auf-lauf').hidden = false; balken(0); text('Es ist kein Anschluss ausgewählt. Steht in der Liste keiner mit „CP2102“ oder „USB Serial“? Dann nimm ein anderes USB-Kabel, denn viele können nur laden, und steck es direkt in den Computer. Am Windows-PC kann der Treiber „CP210x“ fehlen.'); return; }
    KN.forEach(b => b.disabled = true); $('#auf-lauf').hidden = false; balken(0); text('Suche den ESP32 …'); let T, gut = false;
    try {
      await window.MBTEST.zu(); T = new window.ESPTOOL.Transport(port, false); const L = new window.ESPTOOL.ESPLoader({ transport: T, baudrate: 460800, romBaudrate: 115200, enableTracing: false, terminal: { clean() { }, write: log, writeLine: t => log(t + '\n') } });
      const name = await L.main(); if (L.chip.CHIP_NAME !== 'ESP32') throw new Error('falscher Baustein: ' + name);
      const G = F.t.map(x => x[1]), ganz = G.reduce((a, b) => a + b, 0), D = F.t.map(([adr, , b]) => ({ address: adr, data: bytes(b) })); D.forEach((d, i) => { if (d.data.length !== G[i]) throw new Error('Datei unvollständig'); });
      await L.writeFlash({ fileArray: D, flashSize: 'keep', flashMode: 'keep', flashFreq: 'keep', eraseAll: false, compress: true, reportProgress: (i, w, n) => { const f = (G.slice(0, i).reduce((a, b) => a + b, 0) + G[i] * w / n) / ganz; balken(f); text(`Spiele auf: ${Math.round(100 * f)} %. Kabel nicht abziehen.`); } });
      await L.after('hard_reset'); gut = true;
    } catch (e) { log('\n' + e + '\n'); text(/falscher Baustein/.test(e) ? 'Das ist kein passender ESP32. Hast du den richtigen Anschluss gewählt? Es wurde nichts geändert.' : /open|lock|in use/i.test(e) ? 'Der Anschluss ist belegt. Schließ andere Programme, zieh das Kabel kurz ab und versuch es noch einmal.' : 'Das hat nicht geklappt. Halt die Taste BOOT am ESP32 gedrückt und versuch es noch einmal. Es kann dabei nichts kaputtgehen.'); }
    try { if (T) await T.disconnect(); } catch (e) { } KN.forEach(b => b.disabled = false);
    if (gut) { balken(1); text(art === 'test' ? 'Fertig. Das Testprogramm läuft. Steck das Netzteil ein und tipp oben auf „Per USB verbinden“, oder nimm das WLAN „Messbox-Test“.' : 'Fertig. Auf dem ESP32 ist wieder das normale Programm ' + F.n + '. Damit könnt ihr messen.'); }
  }
  KN.forEach(b => b.onclick = () => auf(b.dataset.fw));
})();
