/* Plan für heute (28.12.2026) und die gemeinsame „Fertig“-Logik für app.js und bau3d.js.
   Eine Aufgabe ist fertig, wenn alle ihre Karten (k), Schritte (s) oder Druckteile (d) fertig sind, sonst zählt ihr eigener Haken (ft 'h28-<id>'). v = was vorher fertig sein muss. */
window.MBNAMEN = { Joshi: 'akz', Max: 'gut', Christian: 'lila', Helena: 'warn' };
window.MBPLAN = {
  tag: 'Montag, 28. Dezember',
  wer: {
    Max: {
      kopf: 'Du machst heute die Platine und danach die Kabel dazu.', liste: [
        { id: 'platine', t: 'Fehler auf der Platine finden', z: 60, b: 'platine_unten.webp', x: 'An J4 kommen etwa 12 Volt an, es sollen 5 sein. Du misst erst ohne Strom, lötest schlechte Stellen nach und misst dann noch einmal. Der ESP32 bleibt so lange draußen.', l: [['Fehlersuche öffnen', '#platine']] },
        { id: 'd2', t: 'Diode D2 ersetzen', z: 10, b: 'l5.webp', x: 'Die kleine Diode D2 fehlt noch. Als Ersatz kommt eine 1N5819 auf die Unterseite an den Summer BZ1.', l: [['Schritt in 3D ansehen', 'bau3d.html#l5-5']] },
        { id: 'test1', t: 'Test 1: Strom-Test', z: 40, b: 'l6.webp', x: 'Hier prüfst du die ganze Platine einmal der Reihe nach. An J4 müssen am Ende 4,9 bis 5,1 Volt stehen.', k: ['l6'], v: ['platine'] },
        { id: 'esp', t: 'ESP32 einstecken', z: 20, b: 'l7.webp', x: 'Erst jetzt kommt der ESP32 auf die Platine. Das Programm ist schon drauf, Claude prüft es an Joshis Mac.', k: ['l7'], v: ['test1', 'd2'] },
        { id: 'w2', t: 'Kabel W2 zum Lichtkopf', z: 40, b: 'l9.webp', x: 'Vier Adern, an beiden Enden der gleiche Stecker. Christian hat die Litzen schon zugeschnitten.', k: ['l9'], v: ['litzen'] },
        { id: 'w45', t: 'Kabel W4 und W5 für Turm und Pumpe', z: 50, b: 'l11.webp', x: 'Steck beide Kabel erst durch das Gehäuse und löte die Stecker danach an. Mit Stecker passen sie nicht mehr durch das Loch.', k: ['l11'], v: ['litzen'] },
        { id: 'w8', t: 'Kabel W8 für die Speicherkarte', z: 40, b: 'l12.webp', x: 'Den 6-poligen Stecker baust du aus einzelnen Kontakten selbst zusammen.', k: ['l12'], v: ['litzen'], gut: 1 }]
    },
    Joshi: {
      kopf: 'Du kümmerst dich heute um den 3D-Druck, den Deckel und die Lämpchen.', liste: [
        { id: 'haken', t: 'Haken nachtragen', z: 5, b: 'k3.webp', x: 'Auf euren Fotos ist die Alu-Box schon verschraubt und innen schwarz. Diese zwei Karten sind aber noch offen. Stimmt das, tippe sie auf fertig.', k: ['a1', 'k3'] },
        { id: 'gestern', t: 'Drucke von gestern ansehen', z: 10, b: 'm8.webp', x: 'Ist ein Teil flach, sauber und nicht verzogen? Dann hak es ab. Ist eins misslungen, schick Claude ein Foto.', d: ['p32_rahmen', 'p25_wechselklappe', 'p8b_fussplatte'] },
        { id: 'schacht', t: 'Rahmen prüfen und Schacht messen', z: 20, bild: 'wofuer/schacht.webp', x: 'Brich den dünnen Rand vom Rahmen P32 ab. Leg ihn mit den offenen Taschen nach unten über die sechs Schrauben in der Box, die Lücke für den USB-Stecker von vorne gesehen rechts. Setz das SpectroVis hinein, es darf nicht klemmen und kaum wackeln. Miss dann von der Kante vom Küvettenschacht bis zur Innenwand.', tab: [['Zur rechten Wand', '70,4 mm'], ['Zur hinteren Wand', '58,4 mm']], fuss: '1 mm mehr oder weniger ist in Ordnung. Sonst schick Claude die zwei Werte, bevor du den Deckel druckst.', v: ['gestern'] },
        { id: 'deckel', t: 'Deckel A6 drucken', z: 10, b: 'm2.webp', x: 'Der P3C braucht dafür 2 h 8 min. Wasch vorher die Druckplatte. Schreib Claude „P3C ist frei, Deckel drucken“, dann öffnet er die Datei.', d: ['a6_deckel'], v: ['schacht'], l: [['Schritt in 3D', 'bau3d.html#m2-1']] },
        { id: 'fach', t: 'Modulfach P2 am H2C starten', z: 10, b: 'd2.webp', x: 'Dieser Druck dauert etwa 5 Stunden, darum früh starten. Es muss so lange jemand da sein. Schreib Claude „H2C ist frei“, er macht die Datei fertig.', d: ['p2_modulfach', 'p23_kuevettenheber'], l: [['Schritt in 3D', 'bau3d.html#d2-3']] },
        { id: 'lampen', t: 'Taster und Lämpchen verkabeln', z: 60, b: 'l10.webp', x: 'Kabel W6 und W7. Erst die LED in den schwarzen Einsatz und in die Fassung, dann löten.', k: ['l10'] },
        { id: 'w3', t: 'Kabel W3 in die Kammer', z: 45, b: 'l8.webp', x: 'Vorne sitzen der BME280 Nr. 1 und der Reed-Kontakt Nr. 1. Biege die Beine vom Reed-Kontakt nie direkt am Glas.', k: ['l8'], v: ['litzen'] },
        { id: 'probe', t: 'Deckel auflegen und prüfen', z: 25, b: 'z1.webp', x: 'Leg den neuen Deckel auf und steck eine leere Küvette von oben hindurch. Sie darf nirgends klemmen.', k: ['z1'], v: ['deckel'] },
        { id: 'halter', t: 'Halter P12 und Pumpenhalter P30 drucken', z: 10, b: 'd2.webp', x: 'Sobald der P3C wieder frei ist. Der Druck dauert 49 min. Danach geht noch der Fachdeckel P2b mit 1 h 15 min.', d: ['p12_halter_zwilling', 'p30_pumpenhalter', 'p2b_fachdeckel'], v: ['deckel'], gut: 1 },
        { id: 'module', t: 'Vier LED-Module bauen', z: 60, b: 'm5.webp', x: 'Zu zweit geht es schneller. Christian kann die Widerstände messen und sortieren, du lötest.', k: ['m5'], gut: 1 }]
    },
    Christian: {
      kopf: 'Du baust heute an der Box und bereitest vor, was die anderen brauchen. Vorwissen brauchst du nicht.', liste: [
        { id: 'schauen', t: 'Anschauen, wofür das alles ist', z: 5, bild: 'wofuer/box.webp', x: 'Kurze Animationen. Danach weißt du, was hier gebaut wird und wem es hilft.', l: [['Ansehen', '#wofuer']] },
        { id: 'litzen', t: 'Litzen für Max und Joshi zuschneiden', z: 25, b: 'l9-2.webp', x: 'Schneide diese Kabel ab. Zieh bei den einzelnen Litzen an beiden Enden 5 mm Isolierung ab. Kleb an jedes Bündel ein Stück Klebeband mit dem Namen.', tab: [['W2: Litze rot, schwarz, gelb, blau', 'je 85 cm'], ['W4: graues Kabel mit 4 Adern', '95 cm'], ['W5: Litze rot, schwarz', 'je 35 cm'], ['W3: graues Kabel mit 6 Adern', '65 cm']], fuss: 'Kein Blau da? Dann nimm Grün. Bei W3 und W4 bleibt der graue Mantel dran.' },
        { id: 'rueckwand', t: 'Schellen an die Rückwand schrauben', z: 30, b: 'k5.webp', x: 'Sechs kleine Halter für die Kabel und eine Durchführung. Du brauchst nur Schraubendreher und Zange.', k: ['k5'] },
        { id: 'teile', t: 'Druckteile sauber machen', z: 20, b: 'd1.webp', x: 'Brich Stützen ab und glätte die Kanten mit dem Cutter. Schneide immer vom Finger weg.', k: ['d1'], v: ['gestern'] },
        { id: 'kanuele', t: 'Luftrohr (Kanüle Nr. 1) fertig biegen', z: 15, bild: 'wofuer/kanuele.webp', x: 'Durch dieses dünne Metallrohr kommt später Luft ins Wasser. Es ist schon gekürzt und gebogen, nur sind beide Ecken noch etwas zu flach. Bieg jede Ecke mit einer kleinen Zange vorsichtig noch etwa 12 Grad weiter, bis sie aussieht wie die Ecke von einem Blatt Papier. Das lange und das kurze Ende sind dann parallel. Leg das Rohr flach auf den Tisch: Es darf nirgends hochstehen.', fuss: 'Bieg langsam und nicht hin und her, sonst bricht es. Puste am Ende hindurch: Die Luft muss leicht durchgehen. Die Enden können scharf sein.' },
        { id: 'kanueletest', t: 'Luftrohr in den Druckteilen testen', z: 20, b: 'm6-3.webp', x: 'Schneide zuerst den kleinen Steg an der Kappe P11 weg, falls er noch da ist. Leg das Rohr in die Rille: das lange Ende durch das Fenster nach unten, das kurze durch das Loch nach oben. Setz die Kappe dann auf eine leere Küvette. Nur stecken, noch nicht kleben.', tab: [['Mittelstück', 'liegt ganz in der Rille'], ['Langes Ende', 'gerade nach unten, nah an der Wand'], ['Abstand zum Boden der Küvette', '2 bis 4 mm'], ['Kurzes Ende über der Kappe', 'messen']], fuss: 'Das Rohr darf den Boden nicht berühren. Miss die letzten zwei Werte mit dem Messschieber und schick sie Claude. Passt etwas nicht, bieg das Rohr ein kleines Stück nach.', l: [['Steg in 3D ansehen', 'bau3d.html#m6-1'], ['Rohr einlegen in 3D', 'bau3d.html#m6-3']], v: ['kanuele'] },
        { id: 'sockel', t: 'Box auf den Sockel setzen', z: 15, b: 'k7.webp', x: 'Mach den Sockel sauber und setz die Box gerade von oben hinein. Joshi muss vorher mit dem Messen in der Box fertig sein.', s: [['k7', 1], ['k7', 2]], v: ['rueckwand', 'schacht'] },
        { id: 'karton', t: 'Karton für den Deckel zuschneiden', z: 10, b: 'z10.webp', x: 'Ein Stück schwarzer Fotokarton, 216 × 161 mm. An jeder Ecke kommt ein Feld von 10 × 10 mm weg.', s: [['z10', 1]] },
        { id: 'innen', t: 'Deckel innen schwarz auskleiden', z: 20, b: 'z10.webp', x: 'Zeichne die Öffnung ab, schneide sie aus und kleb den Karton unter den Deckel.', s: [['z10', 2], ['z10', 3]], v: ['probe', 'karton'] },
        { id: 'magnete', t: 'Magnete einkleben', z: 40, b: 'z2.webp', x: 'Am besten als Letztes, denn der Kleber braucht 12 Stunden. Es gibt genau zwölf Magnete und keinen Ersatz. Prüf die Richtung, bevor du klebst.', k: ['z2'], v: ['probe', 'innen'] }]
    }
  }
};
/** Haken je Schritt: ft 'b3-<karte>-<titel>'. Der Titel statt der Nummer, damit nichts verrutscht, wenn ein Schritt dazukommt. */
window.MBFERTIG = (() => {
  const kurz = t => t.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48), key = (k, t) => `b3-${k}-${kurz(t)}`, karte = k => 'bau-' + k;
  const schritt = (ft, k, t) => !!(ft[karte(k)] || ft[key(k, t)]);
  /** titel = alle Titel der Karte, n ab 0. schreibe(key, an) speichert. Letzter Schritt fertig → Karte fertig. -> ist die Karte jetzt fertig? */
  function setze(ft, k, titel, n, an, schreibe) {
    const S = (q, w) => { if (!!ft[q] === w) return; if (w) ft[q] = true; else delete ft[q]; schreibe(q, w); };
    if (!an && ft[karte(k)]) { titel.forEach((t, i) => S(key(k, t), i !== n)); S(karte(k), false); return false; }
    S(key(k, titel[n]), an); const alle = titel.every(t => schritt(ft, k, t)); if (alle) S(karte(k), true); return alle;
  }
  // Druckteile: eigener Haken, dazu „Hab ich“. Diese zwei gab es schon in einer alten Fassung, da zählt nur der neue Haken
  const NEU = ['p25_wechselklappe', 'p8b_fussplatte'], druck = (Z, i) => Z.vorhanden['heute-' + i] !== 'fehlt' && !!(Z.ft['druck-' + i] || Z.vorhanden['heute-' + i] === true && !NEU.includes(i));
  function setzeDruck(Z, i, an, schreibe) { if (an) Z.ft['druck-' + i] = true; else delete Z.ft['druck-' + i]; schreibe('ft', 'druck-' + i, an); if (i === 'p32_rahmen' || !an && NEU.includes(i)) return; if (an) Z.vorhanden['heute-' + i] = true; else delete Z.vorhanden['heute-' + i]; schreibe('vorhanden', 'heute-' + i, an); }
  // Welche Druckteile zu welchem Schritt der 3D-Anleitung gehören
  const IM3D = { 'd2-2': ['p7_adapterplatte', 'p12_halter_zwilling', 'p30_pumpenhalter', 'p31_sensorclip'], 'd2-3': ['p2_modulfach', 'p23_kuevettenheber', 'p2b_fachdeckel'], 'm2-1': ['a6_deckel'], 'm8-1': ['p25_wechselklappe'], 'm8-2': ['p8b_fussplatte'] };
  return { key, karte, schritt, setze, druck, setzeDruck, IM3D };
})();
