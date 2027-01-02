# Messbox – Wissen für ein anderes Claude-Konto

Stand: 02.01.2027. Zusammengestellt aus allen Messbox-Chats seit dem 18.10.2026.

Kurzfassung: Stand, Regeln und Wissen in einer Datei.

---

# Stand heute (02.01.2027)

## Worum es geht
Die Messbox ist eine lichtdichte Alu-Kammer (innen 220 × 165 × 140 mm) mit einem SpectroVis darin. Ein Lichtkopf mit wechselbaren LED-Modulen (660, 590, 480 und 450 nm) beleuchtet eine Probe in einer Küvette von oben. Das SpectroVis misst, wie stark die Probe Licht schluckt. Eine zweite Küvette bleibt zum Vergleich dunkel. Eine Pumpe bläst Luft durch zwei dünne Kanülen. Ein ESP32 auf einer eigenen Platine steuert alles.

## Was fertig ist
- Alu-Kammer A1 bis A5, Deckel A6 (gedruckt, liegt richtig, vier Schrauben greifen), Auskleidung mit schwarzem Karton.
- Platine gelötet, Test 1 bestanden. An J4 liegen 5 V. Ersatz für D2 (1N5819) sitzt am Summer.
- Kabel W1b, W2, W3, W4, W6, W7, W8 sind gebaut. LED-Module gelötet.
- ESP32 läuft mit Programm v5.1.2. Taster WECHSEL und STOPP gehen.

## Aktueller Fehler: LED bleibt dunkel
Stand 02.01.2027: Das Modul wird erkannt (getestet mit 590 und 660 nm), der Reed-Kontakt ist zu, trotzdem kommt kein Licht. Das LED-Modul ist einzeln gemessen und gut. Die LED glimmt im Diodentest auch ruhig durch das Kabel W2. Damit bleiben die Platine und der Kontakt am Stecker J2.
**Nächster Schritt:** W2 von J2 abziehen, LED einschalten und an J2 messen (Schwarz Pin 2, Rot Pin 1): 10 bis 12 V sind richtig, dann den Kontakt von W2 in J2 prüfen. Bei fast 0 V weiter mit Q1, Q2 und U2. Ablauf: Fehlersuche, Thema „LED bleibt dunkel“, ab Prüfung 6. Ein Ablauf für das ganze Team, ohne Claude und ohne Aufspielen, steht unter fehler.html#jetzt-1 (Testseite per USB, Knopf „LED lange“).

## Weitere offene Punkte an der Elektronik
- Die Modul-Erkennung fiel am 01.01. mehrmals kurz aus, Verdacht Wackelkontakt an W2. Beim Diodentest am 02.01. blieb W2 ruhig, geprüft wurden dabei nur Rot und Schwarz.
- Reed-Kontakt Nr. 1 ging mitten im Test auf. Er lässt sich mit einem Brückenstecker an J4 umgehen.
- BME280 Nr. 1 an J3 meldet „fehlt“. Verdacht: Gelb und Grün im Stecker vertauscht.
- Speicherkarte meldet „fehlt“. Zuerst FAT32 und höchstens 32 GB prüfen, dann W8.
- Nicht bestätigt: ob Pumpe und Summer laufen.

## Offene Bauschritte (Haken auf der Webseite, 02.01.2027)
- `k6` Halter, BME280 Nr. 1 und Kabel W3 einbauen: offen: Stecker für J3 außen anlöten, Stecker für J4 außen anlöten
- `z4` Teile-Test: jedes Teil einzeln prüfen: noch ganz offen
- `z3` Elektronik ins Gehäuse einbauen: offen: Gehäuse an die Box stellen, W2 und W13 in die Schellen legen, Rückdeckel noch offen lassen
- `z5` SpectroVis und Küvetten einsetzen: offen: SpectroVis, Platte P7, Beide Küvetten füllen, Probe-Küvette, Zweite Küvette vorbereiten, Zweite Küvette einsetzen
- `z6` Deckel zu und Lichtkopf aufsetzen: offen: Kabel W2 und W13 oben anstecken
- `z7` Luftweg an die Box bauen: offen: Pumpe in den Halter P30 schieben, Pumpe hinstellen, Strom wieder einstecken und Luft prüfen
- `z8` Turm aufbauen und Kopf parken: noch ganz offen
- `z9` Erster Lauf: noch ganz offen
- `k9` Modulfach drucken und einschieben: noch ganz offen

Das Modulfach (Karte k9, Teile P2 und P2b) kommt immer ganz zuletzt.

## Links
- Webseite mit Bauanleitung in 3D: https://joshuaherdt.github.io/messbox-baubegleiter/
- Fehler finden: https://joshuaherdt.github.io/messbox-baubegleiter/fehler.html
- Testprogramm: https://joshuaherdt.github.io/messbox-baubegleiter/test.html


---

# Regeln und Entscheidungen

## So antworten
- Deutsch, einfach, kurz. Immer Zahlen mit Einheit. Die Leser bauen direkt nach.
- Ehrlich sagen, was gemessen und was nur gerechnet oder vermutet ist.
- Keine Maße raten. Lieber nach Foto oder Messschieber fragen.
- Ein Weg, keine Auswahl aus fünf Möglichkeiten.

## Feste Namen (nie nur „Sensor“ sagen)
- **BME280 Nr. 1** in der Kammer (Kabel W3, J3), **BME280 Nr. 2** am Kühlkörper (Kabel W13, J5).
- **Reed-Kontakt Nr. 1** in der Platte P7 (W3, J4), **Reed-Kontakt Nr. 2** im Turm P26 (W4, J9).
- **Kanüle Nr. 1** gebogen, im Lichtkopf. **Kanüle Nr. 2** gerade, zweite Küvette. **Luftröhrchen** ist der Schlauch auf der Kanüle.
- **Probe-Küvette** im SpectroVis, **zweite Küvette** zum Vergleich.
- **Hauptventil**, **Entlüftungsventil**, **Rückschlagventil**.
- Teile: A Alu, N Normteile, P/G/D/E Druckteile, K Kaufteile und Leihgeräte, W Kabel, L Luftweg, J Stecker auf der Platine.

## Sicherheit
- SpectroVis, Light-and-Color und Temperaturfühler sind geliehen: nicht aufschrauben, nichts kleben, nichts hebeln.
- Vor dem Umstecken Netzteil und USB ab. Nie in die LED schauen.
- Der Reed-Kontakt schützt die Augen: Ohne sitzenden Lichtkopf geht die LED in der Schaltung aus. Mit Brücke an J4 oder J9 fehlt dieser Schutz.

## Entscheidungen
| Entscheidung | Grund |
|---|---|
| Alu-Teile A1 bis A5 bleiben, wie sie sind | fertig verschraubt |
| Deckel A6 ist gedruckt, später vielleicht Alu | anpassbar, solange noch getestet wird |
| Platine bleibt unverändert | bestellt, gelötet, geprüft |
| Graufilter entfällt | zum Bauen und für den ersten Lauf unnötig |
| Kein Velour, kein Foam Board, nur Fotokarton und Tonkarton | einfacher, lichtdicht genug |
| Netzteilkabel direkt anlöten, keine DC-Buchse | spart Buchse und Stecker |
| Sechs Kabelschellen AL-4, siebtes Loch zuschrauben | reicht |
| Kanüle bleibt im Lichtkopf, P9 mit Schlitz und Riegel P9b | sonst stößt sie beim Parken an |
| Modulfach P2 und P2b ganz am Ende | zum Messen nicht nötig |
| Nichts mit dem Drucker verbinden, Dateien per USB-Stick | Wunsch vom Team |
| Brücken CSB und SDO am BME280 entfallen | Widerstände sind auf der kleinen Platine, gemessen |

## Koordinaten und Kammer (für Konstruktion)
- Ursprung Mitte Kammerboden, x rechts im Modell (von vorne gesehen links), y vorne, z oben, mm.
- Kammer innen 220 × 165 × 140, außen 226 × 171, Alu 3 mm. Küvettenmitte x −33,1, y −17,6.
- SpectroVis Tiefe an der Fuge 86,27, oben 86,65 im Modell. Der alte Wert 90,67 ist falsch.


---

# Wissen nach Themen

Aus den Arbeitsnotizen. Neuere Einträge gelten vor älteren. Dateipfade meinen den Rechner, auf dem gebaut wird.

## Platine und Kabel

### Kurzwissen für den Platinen-Chat - Messpunkte, Steckerbelegung, Reihenfolge, Farben; ersetzt das Lesen der großen Dateien

**Multimeter VC-23:** Schwarz COM, Rot rechts. Piepen = Ω, dann MODE. Volt = V, dann MODE bis DC.
**Regler U1 (R-78E5.0), von unten in einer Reihe neben J1:** Pin 1 = 12 V hinein (von J1 weg), Pin 2 = Minus (Mitte), Pin 3 = 5 V heraus (zu J1 hin).

**Test 1 (Karte l6), ESP32 draußen.** Ohne Strom, darf nicht dauerhaft piepen: J1 + und −, J6 1–2, U1 1–2, U1 2–3, U2 3–4, J5 2–3, J5 1–2. (U1 1–3 auf 12-V-5-V-Brücke steht nicht in der Karte, bei „12 V an J4“ zusätzlich messen.)
Mit Strom, Schwarz an J1 −: J6 Pin 1 = 11 bis 12 V, J4 Pin 1 = 4,9 bis 5,1 V. Danach Netzteil ziehen.
**Danach:** D2-Ersatz prüfen (l5-5), ESP32 einstecken, USB-Buchse zur Seite „USB ESP32 unten“ (l7), `./mb status` in `Messbox_12.10.26_v5_System/pc`. Firmware v5.1.1 ist schon drauf. BME280 „fehlt“ ist ohne Kabel normal.

**Stecker (Pin 1 = eckiges Pad):**
- J1 Netzteil W1b: 1 +12 V rot, 2 Minus schwarz (Geflecht)
- J2 Lichtkopf W2, 85 cm: 1 LED + rot, 2 LED − schwarz (**nicht Masse**), 3 Kennung gelb, 4 Masse blau
- J3 BME280 Nr. 1 (W3, 65 cm): 1 3,3 V, 2 Masse, 3 SDA gelb, 4 SCL grün. Im grauen Kabel: rosa statt rot, grau statt schwarz
- J4 Reed-Kontakt Nr. 1 (W3): 1 +5 V braun, 2 Signal weiß
- J5 BME280 Nr. 2 (W13, 90 cm, SDA GPIO16, SCL GPIO17): wie J3; im grauen Kabel braun statt rot, weiß statt schwarz
- J6 Pumpe W5, 35 cm: 1 +12 V rot, 2 Pumpe − schwarz
- J9 Reed-Kontakt Nr. 2 im Turm (W4, 95 cm): 1 +5 V braun, 2 Signal weiß
- J10 microSD W8, 20 cm: 1 Masse schwarz, 2 +5 V rot, 3 MISO gelb, 4 MOSI grün, 5 SCK blau, 6 CS weiß
- J11 Taster W6, 30 cm: 1 WECHSEL gelb, 2 STOPP orange, 3 Masse schwarz
- J12 Lämpchen W7, 30 cm: 1 grün +, 2 rot +, 3 Masse schwarz

W4 und W5 erst durch das Gehäuse stecken, dann Stecker anlöten.
Netze je Pin: `Messbox_12.10.26_v5_System/elektronik/pin_nets.json` (gezielt mit grep, nicht ganz lesen).
Quelle: Karten l5 bis l7 und Kabelplan, Stand 28.12.2026. Fehlerstand: „platine-stand-25-12“. Sparsam arbeiten: „token-sparen“.

**Firmware v5.1.2 (seit 01.01.2027 auf dem ESP32):** einzelne Teile testen mit `./mb test led|pumpe|summer|gruen|rot|taster|alle` im Ordner pc. Die LED geht in Hardware (Q2) nur mit geschlossenem Reed-Kontakt an J4 oder J9 und Netzteil. Nur mit USB haben +5 V und 12 V keinen Strom (D3): Reed, SD, Summer, Pumpe und LED sind dann tot, das ist kein Fehler.

### Platine laut J am 28.12.2026 bestanden (Test 1), D2-Ersatz 1N5819 an BZ1 drin; ESP32 antwortet per USB; J4 hat 5 V; offen ist Test 2. Dazu Verlauf ab 25.12. und Druckteile-Bestand laut Foto

Fotos vom 25.12.2026 (nur nach Augenschein geprüft, nicht gemessen): U1, U2, Q1–Q4, BZ1, alle Elkos und Stecker sind drauf, nur D2 (1N4148) ist leer. Polung von D1, D3, D4, C1, C3, BZ1, Q3 stimmt laut Foto. D3 muss 1N5819 sein, Aufdruck nicht lesbar.
Nacharbeiten/auf Brücke messen: U2 Pin 3–4 (Brücke = LED bleibt dunkel), U1 Pin 1–2–3, J5 Pin 2–3. Wenig Lot: J10 Pin 1, J8 Pin 7, J4, J11 Pin 3.

Druckteile auf dem Foto: P1 (hintere Ecken offen), P7 alt, A6, P9, P10 ×4, P11, P12b, P14, P15, P16, P25 alt (Taschen etwa 5 mm, neue nötig), P25b, P26, P28, P29, P8b. Nicht zu sehen: P2, P2b, P8a, P12, P23, P30, P31.
**Why:** Seite und Karten gehen noch von U1 „nicht gefunden“ aus.
**How to apply:** Vor Test 1 an diese Punkte erinnern; nichts selbst abhaken. Siehe „p7-gespiegelt“, „magnete-6x2-und-5x3“.

**D2-Alternative (J, 25.12.2026: „mache es als alternativ schritt“):** 1N5819 auf der Unterseite an die BZ1-Pads, Ring zum eckigen Pad (+5 V). Auf der Seite als Alternativ-Schritt in Karte l5 (`#l5-5`, Kennzeichen `alt` in schritte3d.py), regulär bleibt die 1N4148 auf D2. Netzteil mit gestecktem ESP32 erst, wenn eine von beiden drin ist. Ob schon eingelötet: J fragen.


**Messen ohne D2 (25.12.2026, online):** Test 1 (Karte l6) hat 14 Schritte: je Messpunkt einer, Multimeter ist J Voltcraft VC-23 (Schwarz COM links, Rot rechts; Ω + MODE bis Piep-Zeichen; V + MODE bis DC). Punkte: J1, J6, U1 1–2, U1 2–3, U2 3–4, J5 2–3, J5 1–2, dann 12 V und 5 V. Messergebnisse stehen noch aus.

**27.12.2026, Test 1 (Schritt 100):** An J4 Pin 1 etwa 12 V statt 5 V (Messstelle laut Foto richtig, ohne ESP32, W1b richtig gepolt), nach dem Ausstecken noch 8,5 V. U1 sitzt laut Foto richtig herum. Verdacht: GND-Bein (Mitte) von U1 ohne Kontakt, Brücke 12 V–5 V oder U1 defekt. ESP32 bleibt draußen, bis an J4 4,9–5,1 V sind.
Fotos der Unterseite 27.12.: verdächtig sind drei Minus-Lötstellen (U1 Mitte klumpig, C1 Minus und J1 Minus mit Loch); alle GND-Pads hängen ohne Wärmefallen an der Massefläche (heiß und lang löten). Bild: `Messbox_13.10.26/Platine_nachloeten_27.12.26.jpg`. Ergebnis nach dem Nachlöten steht aus.
Alle 142 Lötstellen am 27.12. im Foto durchgesehen, 12 Funde im Bild: rot U1.2, J1.2, C1.2 (Minus); orange (berühren sich fast/ganz) R15.2–R12.1, Q4.1–2, J5.2–3, R11.2–R6.1, R7.2–R8.1; gelb U2.1, J11.3, Q3.3, J5.4. Oberseite: alle Widerstandswerte und Polungen richtig, nur D2 fehlt. Nur Augenschein, nicht gemessen.

**28.12.2026, J meldet:** Platine „alles bestanden“ (Test 1; genaue Voltzahl an J4 und Ursache der 12 V nicht genannt). D2-Ersatz 1N5819 an BZ1 ist eingelötet, Platz D2 bleibt leer. Firmware ist auf dem ESP32.
**28.12.2026, ESP32 antwortet (laut J auf der Platine steckend, nur USB, ohne Netzteil):** `./mb status` ok, Firmware 12.10.26-v5.1.1, id_mV 3145, BME280 beide/SD/Reed „fehlt“ (noch keine Kabel, richtig so). Das erste USB-Kabel ging nicht, nach dem Tausch /dev/cu.usbserial-0001.
**28.12.2026, J4 Pin 1:** laut J jetzt 4,9 bis 5,1 V (genauer Wert und Ursache der früheren 12 V nicht genannt). Platine damit fertig, Netzteil mit gestecktem ESP32 ist frei. Nächstes: Test 2 (z4), zuerst W3 mit BME280 Nr. 1 an J3.

### Welche Kabel laut J Fotos schon gebaut sind (W2, W4, W6, W7, W8) und was vom Plan abweicht

Nach J Fotos (kurz nach dem 29.12.2026) gebaut: W2, W4 (Reed-Kontakt Nr. 2), W8 (microSD), W6 (Taster, Stecker sitzt), W7 (Lämpchen, Stecker noch nicht zu sehen). Auf den Fotos fehlen W1b, W3, W5, W13.
Abweichungen: W8 ist ein langes graues Kabel statt 6 × 12 cm. W4 hat den Stecker schon, passt so nicht durch das 5-mm-Loch von P15. Beim Taster STOPP ist die Ader weiß statt orange. Alles nur auf Fotos gesehen, nicht durchgemessen.
**How to apply:** Aufkleber = Kabelnummer + Platinenstecker (z. B. „W2 · J2“). Pins siehe „platine-wissen“.

**W3 (29.12.2026):** Vier Adern an der Buchsenleiste angelötet, mit Schrumpfschlauch. J hat am BME280 Nr. 1 gemessen: VCC–CSB 9,2 kΩ, SDO–GND 9,97 kΩ, VCC–GND 8,1 MΩ. Die Widerstände sind also auf der Platine, **Brücken CSB/SDO entfallen** (Adresse 0x76, Firmware sucht 0x76 und 0x77). Auf der Seite seit 30.12.2026 (93d2bac) auch weg: Schritt heißt jetzt „BME280 aufstecken“, bei W3 und W13.

### Netzteil ist abgeschnitten und wird direkt angelötet (rote/schwarze Litze, Schrumpfschlauch, J1); DC-Buchse K29 entfällt

Entscheidung J 25.12.2026: Das 12-V-Netzteil-Kabel ist abgeschnitten (weiße Ader innen, Geflecht außen). Daran kommen rote und schwarze Litze je 10 cm, Schrumpfschlauch drum, dann an J1. Die DC-Buchse K29 wird nicht mehr gebraucht. Aufkleber am 25.12. gesehen: SYS1308N-2412, 12,0 V DC, 2,0 A – passt. Plus und Minus sind noch nicht gemessen.

**Why:** Der Hohlstecker ist ab; direkt anlöten spart Buchse und Stecker.
**How to apply:** Kabel geht durch das runde Loch Ø 8,5 in P16, innen Kabelbinder als Zugentlastung. Vor J1 immer Polung messen. Fusion-Gesamtmodell und Excel-Kabelplan zeigen noch die alte Buchse. (Falls die Buchse doch kommt: 3 Anschlüsse, runder Stift = Plus, Minus-Fahne ungemessen.) Siehe „platine-stand-25-12“, „3d-anleitung-ein-weg“.

### Status-Lämpchen in die Fassung EBF A-5 – LED mit schwarzem Einsatz von HINTEN, erst danach löten; Karte l10 hat seit 28.12.2026 zehn Schritte

LED in den schwarzen Einsatz stecken, beides von hinten in die Fassung pressen. Loch Ø 8, Gewinde M8 × 0,75. Kuppe endet etwa am Rand (aus der Zeichnung gerechnet, nicht am Teil gemessen).

**Why:** J hatte die LED am 27.12. von vorne gesteckt, sie stand ganz heraus; die Anleitung ließ zuerst löten, dann geht der Einsatz nicht mehr auf die Beine.
**How to apply:** Reihenfolge in Karte l10: Drei Klebesockel HT 151-02972 (Tüte „A12-714“) sind für Kabel W3, Karte k6. Siehe „3d-anleitung-ein-weg“.

### 

J am 09.12.2026: „Wir haben nur einen BME280, keine 2.“ Die alte Einkaufsliste v6 nennt 2 – das stimmt nicht.

**Why:** Die Liste v6 ist ein Einkaufsplan, kein Bestand. Daraus Bestand abzuleiten war der Fehler.
**How to apply:** Mengen aus v6 nie als „vorhanden“ ausgeben, sondern J nachzählen lassen. Der zweite Sensor (K60, Clip P31) soll ein GY-BME280 3,3 V mit 6 Pins sein, ca. 15 × 11 mm, kein BMP280.

Passt elektrisch an J5 (3V3, GND, SDA, SCL – SCL/SDA am Modul vertauscht, nach Aufdruck löten; keine Brücken CSB/SDO nötig). Danach offen: Maße + Fotos holen, Clip P31 neu (Platz für direkt angelötete Adern, alter Clip hat dafür keinen), Karte l13 neu (keine Buchsenleiste), dann `HALT` in karten.py leeren. Rückgabe nur 14 Tage, bald testen.

### Sechs AL-4 reichen für die Rückwand, AL-8 nicht mehr nötig; Ösen-Richtung, Loch P7 zuschrauben, Ventile hängen am Schlauch

Plan seit 25.12.2026 (J: „Plane jetzt mit den anderen Schellen“, keine gedruckten): sechs Alu-Schellen AL-4 (Ø 6,4), alle geliefert. Von hinten gesehen P1–P4 (W2, W13) Öse nach rechts zum großen Loch, P5 (−65/72) und P6 (−62/95) Öse nach links für den Luftschlauch. Haupt- und Rückschlagventil hängen am Schlauch, keine eigene Schelle. W2-Stecker passt nicht durch die Öse: Adern in Karte z3 einlegen, solange die Box offen ist.

**Why:** Das Modell nahm Nylon-P-Clips an (Loch–Öse 8 statt 13,5 mm), zueinander zeigende Paare stoßen zusammen (35 statt 25 mm). AL-8 kommen erst 25.02.2027 und passen schlecht zu den Ventilen. Ventilmaße sind nur vom Produktbild, nicht gemessen.
**How to apply:** Geometrie in `arbeitsplan/schellen.py` → `arbeitsplan/eigene/*.stl` (überschreibt `pruefung/` nur für die Anleitung, Fusion ist noch alt). Alu-Wand nicht ändern, siehe „alu-teile-eingefroren“.

26.12.2026 nachgeprüft: Fehlt W13 noch, kommt das graue Kabel (90 cm, ohne Stecker) schon in Karte z3 durch P3/P4, sonst muss der Deckel später wieder ab. Bauskript und Testserver liegen jetzt in `baubegleiter/werkzeug/` (Scratchpad wird geleert).

## Druckteile und Maße

### Kurzwissen für den 3D-Teile-Chat - jedes Druckteil mit Außenmaß, Stand, Einbauort, Passmaßen und offenen Messungen; ersetzt das Lesen der großen Dateien

Stand 28.12.2026. Maße in mm, Außenmaße aus den STL. „Stand“ stammt aus Fotos und J Angaben, nicht selbst geprüft.
**Richtungen:** Ursprung Mitte Kammerboden, y+ vorne, z oben, **x+ ist von vorne gesehen LINKS**. Küvettenschacht x −33,1 / y −17,6 (von vorne rechts hinten). USB vom SpectroVis rechts (x−), y +12,6. Kammer innen 220 × 165 × 140, Alu-Teile A1–A5 fest.

| Teil | Außenmaß | Stand | Einbau und Passung |
|---|---|---|---|
| A6 Deckel | 226 × 171 × 3 | drauf, 4 Schrauben greifen | 4 Rändelschrauben M3, 6 Taschen für Magnet 6 × 2 |
| P25 Klappe | 82 × 130,6 × 8 | **Neudruck offen** (P3C, 1 h 14 mit Kabelstopfen) | großes rundes Loch nach vorne, 6 Magnete 6 × 2 unten. Sichtseite lag auf der Druckplatte. Stützring an der 1-mm-Stufe entfernen |
| P25b Lichtkragen | 67 × 67 × 9 | da | mit 2K-Kleber oben auf P25 in die Stufe am Fenster; Lichtkopf muss hindurchpassen |
| P29 Fühlerkragen | 27 × 22 × 10 | da | führt den Temperaturfühler durch P25 in die zweite Küvette |
| P7 Adapterplatte | neu 151,9 × 91,6 × 22 | alte lose, 2 von 3 Stiften ab; **neue am 29.12. gebaut, Druckdatei P3C fertig** | auf das SpectroVis, Fenster über dem Schacht; Stifte und Tropfrahmen einkleben, siehe „p7-gespiegelt“ |
| P32 Rahmen | 164,6 × 108,4 × 19 | gedruckt | Taschen nach unten über die 6 Bolzen, Lücke für USB von vorne rechts; hält das SpectroVis, 0,3 Luft je Seite |
| P12 Halter | 15 × 15 × 24 | gedruckt | vorne rechts auf den Boden, Feld 16 × 18 im Karton, doppelseitiges Klebeband auf Alu. Foto 30.12.: seitlich richtig, aber etwa 3 mm zu weit hinten (liegt am Rahmen P32 an, stößt so an P7). Soll: 3,3 mm Luft zur Rahmen-Vorderkante (M3-Schraube als Abstandhalter), 19 mm bis zur Vorderwand; Korrektur offen |
| P12b Dunkelhülse | 15,8 × 15,8 × 25 | da | auf die zweite Küvette, Kanüle Nr. 2 (45 lang) einkleben |
| P14 Halter BME280 Nr. 1 | neu 26 × 8,25 × 28 | alter passt nicht; **neuer am 29.12. gebaut, Druckdatei A1 mini fertig**, Druck und Test offen | innen an die Vorderwand kleben, Platine von oben in die Nut, Schrift und Stifte zur Kammer |
| P1 Sockel | 248 × 174,6 × 50 | da | Box gerade von oben hinein, 0,8 Spiel je Seite, Fäden an hinteren Ecken weg |
| k8 Kabelstopfen | Flansch Ø 29, 2 Hälften | Druck offen, mit P25 | von außen ins Loch Ø 22, Bohrung 5,0 für Kabel 4,7 |
| P15 / P16 Gehäuse | 120 × 67,5 × 110 | da, **nicht ändern** | Platine mit 4 × M3 × 8, hinten an die Box; P16 zuletzt mit 4 × M3 × 12 |
| P30 Pumpenhalter | 36 × 57,5 × 38 | gedruckt, Pumpe passt | Motor voran von hinten hinein, Stutzen nach hinten |
| P26 Turm, P28 Ständer | 72 × 72 × 43,4 / 90 × 120 × 150 | da | Light-and-Color (31,4 hoch) unter den Turm, Reed-Kontakt Nr. 2 in die Tasche |
| P10 LED-Module ×4 | 76 × 76 × 9 | **1 von 4 neu gedruckt, passt** (28.12., trocken getestet), 3 fehlen; alte nicht nehmen | auf den Lichtkopf; Farbmarke Ø 12. Siehe unten |

**Lichtkopf (Karte m6), Reihenfolge wichtig:** P11 Kappe (25 × 25 × 8, da) → Steg wegschneiden → Kanüle Nr. 1 → Deckglas 18 × 18 → Luftröhrchen → von unten in P8a Lichtsäule (44 × 44 × 112,9) → P8b Fußplatte (60 × 60 × 4, 4 Senkschrauben M3 × 8 ungekürzt, Magnet 5 × 3) → P9 Kopfflansch (76 × 83 × 13) kleben → Acrylstab, oben 1 bis 1,5 frei. Kappe muss 6 frei gleiten.
- **P8a seit 28.12. mit 4 Domen am Fuß** (Ø 7, 8,5 hoch, Löcher Ø 2,5 × 7,3): Senkschrauben M3 × 8 oder × 10 passen ungekürzt. Netz `Druck_Haftung_26.12.26/teile/P8a_Lichtsaeule.stl` (Skript `lichtsaeule_p8a.py`, druck_haftung.py nimmt es automatisch), Bauskript s04_kopf.py angepasst, Entscheidung J 28.12.: überall Senkschrauben M3 × 8, auch an den 6 Abstandsbolzen (Karte k1), zusammen 10 Stück; Kabelschellen und Rändelschrauben bleiben M3 × 10. Anleitung: am 28.12. an den Baubegleiter-Chat übergeben. Fusion-Datei noch alt. Ältere P8a-Druckdateien nicht nehmen.
- **Acrylstab gemessen (J, 28.12.):** Ende 1 10,44 / 10,36, Mitte 10,48 / 10,53, Ende 2 10,36 / 10,39, Länge 99,81. Lange Seiten klar, beide Enden matt gesägt (nicht poliert). **P8a-Kanal deshalb 10,9** (vorher 10,4), oben Einführschräge; Netz `teile/P8a_Lichtsaeule.stl` und s04_kopf.py angepasst, Fusion-Datei noch alt. Stab mit dem neuen P10 so einkleben, dass oben **1 bis 1,5 frei** bleibt (nicht mehr 2 bis 2,5): Linse endet 0,6 über der Oberkante, Stab ist dann unten bündig.
- **P8a druckbereit (28.12. abends, J druckt am 29.12.):** nur `H2C/USB-Stick/H2C_Lichtsaeule_P8a.gcode.3mf` (2 h 33, 57 g, Stütze nur unten in der Glocke). Kanal bleibt 10,9 (J wollte 10,7, hat dann mir überlassen). Luftloch jetzt 3,0 statt 2,2, oben 2,2 als Anschlag: Röhrchen bis etwa 2,6 außen, dünnere oben mit Schrumpfschlauch dicker machen, damit wenig Luft daneben geht. Die P8a-Dateien für P3C, X1C und A1 mini sind alt, nicht nehmen.
- Auf J Wunsch noch nicht drucken: alles vom Modulfach.
- **Kanüle Nr. 1:** Soll von Ecke zu Ecke 6,5 / 6,5 / 41. Das echte Rohr hat etwa 4,2 / 7,6 / 42,3 und Ecken von 78° statt 90°. C biegt nach und misst: Überstand oben (Soll 4, erwartet 2) und Abstand zum Küvettenboden (Soll 2 bis 4). Bis dahin nicht einkleben. Zu kurz: Loch in P11 (1,85) weiter machen.

**Magnete:** genau 12 Stück 6 × 2, kein Ersatz. Erst trocken prüfen (Klappe wird angezogen), Oberseiten markieren, dann 2K-Kleber, 12 h.

**Noch zu messen:**
1. P7 neu: Länge und Tiefe vom SpectroVis direkt unter der Oberkante. Bekannt: 145,20 lang (P7 innen 147,67) und 86,65 tief (P7 innen 87,45), Fuge 147,07 × 86,27. Stifte dicker oder einzeln liegend drucken. J will P7 erst später, nicht nachfragen.
2. P31 Sensorclip (21 × 45 × 12): gesperrt, bis BME280 Nr. 2 da ist (29.12.). Messen: Platine Breite × Länge × Dicke, Bauteilhöhe, Lage der 4 Löcher.
3. P8a: siehe oben.

**P10 neu (28.12.2026, Teststück auf dem P3C gedruckt; laut J alle 5 Tests bestanden: Sitz auf P9 leer und voll, LED, Kabel + Buchse, Stecker; Fotos am 28.12. gesehen, Maße bleiben):** Druckdatei `P3C/USB-Stick/P3C_LED-Modul_P10_schoen.gcode.3mf` (54 min, 28 g, Skript-Teil `P10n`; für eine schöne Oberfläche ohne Rand, 220 °C, Außenwand 50 mm/s, Füllung 30 %). Teststück ist weiß, die Tasche schimmert durch die 1,2 dicke Decke: Vorschlag an J, alle 4 in Schwarz zu drucken, das weiße bleibt Teststück (Antwort offen). Vergrößertes Seitenfoto: keilförmiger Spalt an der Kabelecke, geschätzt 0,5 bis 1 mm (J sagte „passt“); vermutlich ausgefranster, hochstehender Rand an P9 und/oder Kabel hinter der Stiftwanne (5,8 + 1,6 > 6,2 tief, etwa 1,2 zu hoch). Erst P9 entgraten und leer nachprüfen, dann die 4 drucken. Auf den Fotos liefen die Kabel hinter der Stiftwanne durch und drückten sie heraus; nach dem Anlöten an die Stifte ihren Sitz noch einmal prüfen. Blanke, ausgefranste Litze am Rand der LED-Platine: vor dem Kleben neu löten und auf Kurzschluss zum Kühlkörper messen. Quelle `Druck_Haftung_26.12.26/teile/led_modul_p10.py` → `P10_LED_Modul_neu.stl/.step`, 76 × 76 × 7,4 (mit Zapfen 10,2), Oberseite auf der Platte, keine Stützen. Gemessen von J: LED Ø 20 / Platine 1,6 / mit Linse 6,8; Stiftwanne 12,4 × 5,8 × 7 (mit Stiften 10,4, mit Stecker 9,75); Widerstand 6,15. LEDs kleben schon auf den Kühlkörpern, drei mit Litzen. Loch Ø 21,6 gerade durch (J wollte deutlich mehr Platz für LED, Kabel und Buchse), Tasche Stiftwanne 13,2 × 6,2, Litzenweg 3,0 bis 3,5; LED beim Kleben mittig ausrichten, Kühlkörper oben mit 2K-Kleber; Litzen und Stiftwanne von unten einlegen, Stecker kommt seitlich (x+). Zapfen jetzt Ø 3,4 (die alten mit 3,9 gingen laut Foto nicht in P9). Kühlkörper 2,5 höher: 1,2 zu hoch für den Deckel P2b, also Boden vom Modulfach P2 vor dem Druck etwa 1,5 bis 2 tiefer. **Seit 29.12.2026 (J Wunsch) zeigt die ganze Anleitung das neue P10 mit Haltering**, Karte m5 mit 9 Schritten, Modelle m5/z6/z7/z9 über arbeitsplan/led_modul_stl.py, „Heute“-Bild über einzelteile/skripte/p10_neu.py, Szenen in bau3d_neu.js (modulP10, halteRing, kkLed). Ändert sich der Ring oder das Modul: beide Skripte neu laufen lassen und Maße in bau3d_neu.js anpassen. Nur gerechnet: Widerstand muss quer hinter die Stifte, höchstens 10 mm hinter der Wanne (flach daneben passt er nicht in die Tasche). Fusion-Modell noch alt.

**Lichtsäule P8a getestet (29.12.2026, J):** Acrylstab passt perfekt, Kappe P11 gleitet leicht, Luftröhrchen gleitet bis zum Anschlag. Kleinere Tests fertig.

**Halter P14 neu (29.12.2026, J: „passt nicht“, Platine tiefer einlassen):** BME280 Nr. 1 hat eine GERADE 6-polige Stiftleiste (15,24 breit) auf der Schriftseite, Chip hinten. Alte Schienen hatten 14,4 Abstand, Platine blieb oben hängen. Neu `teile/halter_p14.py`, `A1mini/A1mini_Halter_P14_neu.3mf` (42 min, 4,4 g, schwarz, stehend, keine Stützen): Nut 1,45, oben 16,4 frei für die Leiste, 3,2 Luft hinter der Platine, unten und oben offen. Nach bestandenem Test: Fusion (G10, K15, K15b, Ende von W3b) und Anleitung nachziehen.

**Kappe P11 neu (29.12.2026, auf J Wunsch):** `teile/kappe_p11.py`, Druckdatei `A1mini/A1mini_Kappe_P11_neu.3mf` oder `X1C/X1C_Kappe_P11_neu.3mf` + USB-Stick (24 bzw. 26 min, 4 g, helles PLA, 0,16). Außenmaße gleich. Neu: offene Rille 1,3 für Kanüle Nr. 1 (kein Steg mehr wegzuschneiden), Loch 2,8 statt 1,9, das Röhrchen rutscht 1,7 tiefer auf die Kanüle (echte Kanüle 4,2/7,6 steckt 3,5 statt 1,8 mm), Entlüftung als offene Rille 1,6 statt Tunnel 1,2, Einführschräge für die Küvette. Dass die kleinen Löcher unten zu sind, ist richtig: Sie führen seitlich ins Fenster. Druck und Test offen; Anleitung (Karte m6 Schritt 1) und Fusion noch alt.

**3 LED-Module + 3 Ringe (29.12.2026):** `H2C/H2C_3_LED-Module_P10_mit_Halteringen.3mf` + USB-Stick, 3 h 40, 96 g, alle sechs Teile mit Rand 6 mm und auf J Wunsch weit auseinander (mind. 8,9 mm Rand zu Rand; feste Plätze in `JE_TEIL` in druck_haftung.py). J hat sie freigegeben, noch nicht gedruckt.

**Haltering Fassung 4 (29.12.2026, gilt, laut J PASST):** Ø 50,5 wackelte laut J leicht, Ø 49,5 ging nicht hinein, jetzt Klemmflächen Ø 50,0 (0,05 Luft je Seite), innen Ø 51,0, mit Rand 6 mm. Datei `H2C/H2C_Haltering_P10_innen_50_0.3mf` + USB-Stick (16 min, 2,5 g).

**Haltering: Maß passt laut J (29.12.2026, Fassung 3), Druck aber abgerissen (Spaghetti, H2C):** ohne Rand und nur schmale Auflage. Neue Datei `H2C/H2C_Haltering_P10_1mm_mit_Rand.3mf` + USB-Stick: Rand 6 mm fest, äußere Fase 0,2 statt 0,6, Stifte langsam (10 s je Schicht), Innenmaße gleich (16 min). Nur die Platte `P10r` hat den Ring noch OHNE Rand.

**Haltering Fassung 3 (29.12.2026, gilt):** auf J Wunsch 1 mm größer als die erste: Klemmflächen Ø 50,5, innen Ø 51,5, Stifte gleich; rechnerisch 0,3 Luft je Seite, klemmt also nicht mehr von selbst. Datei `H2C/H2C_Haltering_P10_1mm_groesser.3mf` + USB-Stick (13 min, 2 g). Test offen. Fassung 2 überholt:

**Haltering Fassung 2 (29.12.2026):** Kühlkörper ging bei J nicht in den ersten Ring. Klemmflächen von Ø 49,5 auf Ø 49,8 (0,05 statt 0,2 Übermaß je Seite), Einführschräge 2,5 statt 1,5 hoch, sonst gleich, Modul unverändert. Datei `H2C/H2C_Haltering_P10_weiter.3mf` + USB-Stick (13 min, 2 g). Test offen; wenn er passt, „Messbox weiterbauen“ Bescheid geben (halteRing in bau3d_neu.js). Alten Ring wegwerfen.

**Haltering für den Kühlkörper (28.12.2026, auf J Wunsch; ein Modul mit Ring in Schwarz auf dem H2C gedruckt, Fotos 28.12. abends):** Ring liegt ohne Kühlkörper flach auf dem Modul, alle Stifte passen. Mit Kühlkörper saß er oben an den Rippenspitzen, weil er von oben aufgeschoben war; die Einführschräge ist aber oben am Ring. Richtige Reihenfolge: erst Ring aufs Modul, dann Kühlkörper von oben hineindrücken. Klemmkraft noch offen. Auf einem Foto liegen LED-Litzen (rot/weiß) sichtbar zwischen Kühlkörper und Modul, müssen nach unten durchs Loch.  eigenes Teil `Druck_Haftung_26.12.26/teile/P10_Kuehlkoerper-Ring.stl/.step` (aus `led_modul_p10.py`), 5 hoch, innen Ø 50,5, 3 breite Klemmflächen auf Ø 49,5 (0,2 Übermaß je Seite, Wand 1,6 federt), passt in jeder Drehung, weil die LEDs schon schräg zum Rippenkreuz geklebt sein können, 3 Stifte Ø 3,0 in 3 Löcher Ø 3,5 × 3,8 oben im P10, Stifte kleben. `P10_LED_Modul_neu.stl` hat die Löcher seit 28.12. abends, Druckdatei mit beidem auf einer Platte: `P3C/USB-Stick/P3C_LED-Modul_P10_mit_Haltering_2.gcode.3mf` (Skript-Teil `P10r`, 1 Modul + 1 Ring, Schwarz; Ring allein: `P3C_Haltering_P10_einzeln`; für den H2C: `H2C/USB-Stick/H2C_LED-Modul_P10_mit_Haltering_2.gcode.3mf`, J druckt diese, 28.12. abends); `_schoen` ohne Löcher und die erste Ringfassung liegen in `P3C/alt/`. Erst diesen Satz testen, dann die anderen 3. Moosgummi 2 mm nicht zwischen P10 und P9 (hebt die LED, wackelt); höchstens später, wenn ein Lichttest etwas zeigt.

**Ganz am Ende:** P2 Modulfach (248 × 173,6 × 50, nur H2C, 5 h) und P2b (236,4 × 90 × 2). P23 Küvettenheber (140 × 20,6 × 8) ist abgehakt.

**Drucken:** J nennt zuerst den Drucker (P3C, X1C, H2C, A1 mini), dann genau eine Datei bauen: `Testreihe_Oktober_2026/Druck_Haftung_26.12.26/druck_haftung.py <arbeitsordner> <Teil>:<Drucker>`. Ausgabe `<Drucker>/USB-Stick/*.gcode.3mf`, er druckt per Stick. Schwarzes PLA, Textured PEI 65 °C, Rand 5, kein Glätten, Naht hinten, nicht schräg drehen. Sichtseite sauber: Stufen und Überhänge unten prüfen, Stützen an. Geänderte Teile liegen in `Druck_Haftung_26.12.26/teile/`, P25 und k8 dort sind neuer als `STL_Druck/`.
Mehr nur bei Bedarf: „p7-gespiegelt“, „spektro-form“, „drucken-ablauf“, „drucker-p3c“, „kuehlkoerper-masse“, „magnete-6x2-und-5x3“. Sparsam: „token-sparen“.

**30.12.2026:** Druckdateien für P25 + Kabelstopfen (jetzt auch A1 mini, 1 h 18), P14 und P11 liegen startklar im Ordner `Modellhaus_Photovoltaik/Druck/LADUNG_30.12/`. P7 neu (P3C) und die 3 LED-Module (H2C) liefen laut J am 29.12. abends, Ergebnis unbekannt.

**30.12.2026, laut J schon gedruckt:** Klappe P25 mit Kabelstopfen und neue Kappe P11. Passung noch nicht gemeldet. P14 unklar.

**30.12.2026, Fotos Lichtkopf (nachgemessen):** J hat eine gebogene grüne Kanüle mit Kunststoffansatz seitlich aus P8a herausgeführt. Sie kollidiert mit P9: Die Tülle von P9 (Ø 3,6, Bohrung 2) sitzt auf derselben Linie, P9 reicht 27,5 vom Loch nach außen, das Metall nur etwa 22 (aus Foto geschätzt). Vom Loch bis zur Außenseite der Säule sind es 4,5. Vorschlag: nichts herausstehen lassen, Schlauch L1d auf die Tülle von P9. Über der Querbohrung sind in P8a nur 0,2 mm Material, dort ist sie ausgebrochen. Das hellblaue P10 auf dem Foto ist das ALTE Modul (Loch 11, Vertiefung 20,6), das neue hat Loch 21,8.
J will den grünen Aufsatz behalten (30.12.): Vorschlag Kanüle hinter der Biegung trennen, P9 kleben, gerades Stück mit Aufsatz von außen in die Tülle von P9 stecken (Bohrung 2,0, Metall etwa 1,2 geschätzt), kein Neudruck. Seite `Lichtkopf_Kanuele_gruen_behalten.html`, noch nicht gebaut.

Unterkante Kragen 139 mm über der Spitze, dann ist die Spitze 4–5 mm über dem Küvettenboden. Griff Ø 12,5 und Länge 50 sind Datenblattwerte, nicht gemessen. In die Bauanleitung eingebaut als z6-3 und z6-5 (online seit 01.01.2027, 78f9cee, jetzt 242 Schritte). k8-1 ist noch veraltet (Kabel längst mit 4,7 gemessen).

### Fusion-Neubau 04.12.2026 mit H Maßen – neue Cloud-Datei, Schacht rechts hinten, zwei ungeprüfte Annahmen (SCH_Y, KK_RM)

Am 04.12.2026 abends Messbox 13.10.26 mit H Messblatt-Werten neu gebaut (leeres Dokument, alles_bauen-Reihenfolge, ~25 min).
Neue Cloud-Datei: Default Project / AI-Photoguard / „Messbox 13.10.26 Masse 04.12.26“ (die alte „Messbox 13.10.26“ v9 bleibt unverändert; Sicherung v9 in `Messbox_13.10.26_Versand/_Sicherung_v9_vor_04.12.26/`). Lokal `Messbox_13.10.26.f3d` überschrieben.

- Schacht: SCH_X +33,1 (rechts), SCH_Y −17,6 (hinten); USB-Buchse des SpectroVis an der RECHTEN Seite. Gerät so orientiert, dass der Zwilling vorne bleibt.
- **Annahmen, von J so freigegeben („nimm deine Annahmen“):** SCH_Y = Mittelwert aus A4/A5 (die Summe ergab nur 86,6 statt 90,7 – vermutlich abgerundete Oberkanten); KK_RM = 5 mm breite Mittelrippe am Kühlkörper, mittig. Prüfung: Adapterplatte P7 zuerst drucken und auflegen; Sensorclip testen.
- Deckel A06 jetzt Druckteil (Öffnung 66 × 115,6, Ecken R 3, Magnete 1 mm weiter außen), Klappe je Seite 2 mm größer; A1–A5 geprüft identisch zu alu_teile_BEAUFTRAGT_11.11.26.json.
- K62 innen: USB-A-Ende muss 90° gewinkelt sein (gerader Stecker kollidiert mit dem Hubweg des Lichtkopfs).
- Druckpaket: `Messbox_13.10.26_Versand/Drucken_nach_Massen_04.12.26/` (Generator `druck_jetzt.py`, X1C + A1 mini). Deckel und Klappe erst nach passender P7.
- Noch nicht nachgezogen: Unterlagen/Excel/Kabelplan, Werkstattseite, Teileansicht, Baubegleiter, CLAUDE.md-Verweis auf die neue Cloud-Datei.

Erkenntnisse aus den Fotos vom 05.12.:
- Das SpectroVis hat eine USB-B-Buchse (nicht Mini-USB): rechts unten, Schrägen nach oben. Nur 36,6 mm bis zur Wand. Lösung: Delock 67205 (B-Winkel „oben“) + 85558. Im Modell ist K26 noch Mini-USB → beim nächsten Neubau ändern.
- Der Kühlkörper sieht auf dem Foto nach Strahlenrippen aus, im Modell hat er parallele Schlitze. Den Sensorclip D30 erst nach den Messkarten KK1–KK8 drucken.
Bestand laut J: USB-C-Datenkabel und JST-Stiftleisten 2/3/4-pol. vorhanden. Beide USB-B-Winkeladapter bleiben (U3 nicht gemessen). Details in `Messbox_13.10.26_Versand/Einkauf_und_Fotoauswertung_05.12.26.md`.
- Preisvergleich 05.12.: auch nach J Puzzle nach 2 Suchen wieder Sicherheitsprüfung; kein massiver Acrylstab, keine ND-Folie, Einfuhrabgaben → J: Teileliste als Doc:
- Bestand laut J 05.12.: ESP32, IRLZ44N, 2 Buchsenleisten, JST-Set vorgecrimpt, Netzteil, DC-Buchsen, Silikonlitze, Schrumpfschlauch, Jumper, Kanülen 21G, Magnete 5×2/4×2, Deckgläser, komplettes Lötwerkzeug + Multimeter. Summer war NICHT da → passiver Signalgeber (Firmware nutzt tone 2700 Hz).
- Rückwand-Löcher sind gefertigt: Ø 12,2 für M12-Verschraubung, Ø 22,3 für runde USB-Kupplung (PENGLIN, Gewinde Ø 22).


06.12.2026: Kopfflansch P9 hatte offene Schürzenecken (R8 außen > 2-mm-Wand). STL_Druck/D13 direkt mit manifold geschlossen (innen R6, nur +y-Ecken); Fix auch in fusion/s04_kopf.py eingetragen, aber noch NICHT in Fusion/Cloud gebaut (Fusion-MCP antwortete nicht) und ungetestet → beim nächsten Neubau prüfen. Original-STL: Scratchpad km2/D13_P9_Kopfflansch_original.stl.
06.12.2026 Fehlerprüfung aller Druck-STLs (Skript Scratchpad km2/check.py): Sockel P1 Hinterecken offen (R_SOCKEL 12, Innenecke eckig, Wand 3) – NICHT einfach innen R9 runden, sonst klemmt die Schublade (Fachkasten-Hinterecken eckig bei 0,4 Spiel); Lösung für Neudruck noch offen. P7 Kabelrinne in s04 auf +8,7 verschoben und STL geöffnet.

### Alu-Teile A1–A5 der Messbox 13.10.26 sind beauftragt und fest; Deckel A6 ist vorerst ein 3D-Druckteil (anpassbar), später Alu

A1 Bodenplatte, A2 Vorderwand, A3 Rückwand, A4 Seitenwände, A5 Eckpfosten. J: „um jeden Preis“ so lassen; einzige erlaubte Änderung ist ein nachträgliches Zusatzloch (macht J selbst).

**Deckel A6 (Klarstellung 03.12.2026):** Er ist vorerst KEIN Alu-Teil, sondern wird von J selbst gedruckt (Bambu X1C). Er darf deshalb jetzt noch angepasst werden. Später, wenn alles läuft, wird der Deckel aus Alu gefertigt. (Die Datei `alu_teile_BEAUFTRAGT_11.11.26.json` enthält A6 zwar, gefertigt wird aus Alu aber nur A1–A5.)

**Stand 09.12.2026:** A1–A5 sind gefertigt und laut J fertig verschraubt (Fotos vom 03.12.). Offen: 6 Anschlagbolzen im Boden, 7 Kabelschellen-Löcher, Deckel.

Der Deckel hängt an der Schachtlage aus dem Messblatt und soll erst als Druck getestet werden.

**How to apply:** A1–A5 nie ändern, Anpassungen an Druckteilen machen. Den Deckel A6 als Druckteil behandeln: dieselbe Dicke 3 mm (Deckeloberkante 143), Öffnung nach gemessener Schachtlage, Ecken R 3 statt Eckfreibohrungen, Magnettaschen 1 mm weiter außen, Klappe je Seite 2 mm breiter, Magnete Ø 5 × 2 bleiben (Entscheidung 03.12., „edlere Lösung“). Die Deckelzeichnung so halten, dass sie später auch für Alu gilt (Zeichnungen ohne Normangaben, siehe „werkstattzeichnungen-ohne-normangaben“). USB innen (Entscheidung J 09.12., ersetzt die vom 03.12.): kein eigenes Kabel, sondern das Original-SpectroVis-Kabel mit USB-B-Winkeladapter. Verwandt:

### Schachtlage im Modell war spiegelverkehrt ; seit 25.12.2026 SCH_X −33,1, SCH_Y bleibt −17,6, P7 und Deckel A6 beide neu

J Fotos vom 22.12.2026 zeigen: Beim echten SpectroVis (Schrift lesbar, von oben) liegt der Schacht rechts hinten. Im Modell liegt er bei SCH_X +33,1 / SCH_Y −17,6, von oben gesehen also spiegelverkehrt. Die gedruckte P7 passt deshalb in keiner Drehung.
**Why:** Im Modell zeigt y nach vorne und z nach oben, dann liegt x+ von vorne gesehen LINKS (siehe „auskleiden-anleitung“). H Maße stimmen, nur das Vorzeichen war falsch.
**How to apply:** Gerät 180° gedreht in die Mitte, Lichtkopf, Klappe, Küvetten und Zwilling unverändert um −66,2 mm in x verschieben (SCH_X = −33,1). Mit Netzmodellen geprüft: stößt nirgends an, neu sind nur P7 und Deckel A6 (plus Deckelauskleidung). Halter P12 wandert mit, sein Schlitz im Bodenbelag (Word-Vorlage Fassung 2, Blatt 5; `P12` in auskleid_anim.py) muss dann auch auf die andere Seite. USB sitzt dann bei x−, Reed-Ast von W3 braucht etwa 5 cm mehr. Alten Deckel (Druck_P3C, Webseite) nicht drucken. Stand 22.12.: J nur gemeldet, noch nichts umgebaut. Gerät nach hinten schieben statt spiegeln geht nicht (M12-Verschraubung und Kabel W3 im Weg).
**Vereinbart (J, 22.12.2026):** Am 24.12.2026 machen wir P7 und A6 gemeinsam neu, anhand von Fotos der echten Teile. Vorher nichts umbauen. Erinnerung ist als geplante Aufgabe `erinnerung-p7-deckel-neu` angelegt (24.12., 10 Uhr).

**Fotos vom 25.12.2026:** Bestätigt: Schrift von vorne lesbar → Schacht rechts hinten, USB an der rechten Seite (x−). USB sitzt etwa 33 mm von der VORDERKANTE (H 57,9 mm gelten ab hinten), im Modell also `USB_Y` = +12,6 statt −12,6; Kabelweg W10a beim P7-Umbau neu führen (rund 37 mm Platz neben dem Gerät, Loch in der Rückwand ist auf der anderen Seite).
**Umbau am 25.12.2026 (J: „Ja, P7 umbauen“, „Der Deckel muss doch auch neu … Mache das auch neu!“):** P7 UND Deckel A6 werden neu gemacht. Der alte Deckel passt gewendet (180° um y) genau, nur die Magnettaschen sind dann auf der falschen Seite.
**SCH_Y ist −17,6 (H Mittelwert war richtig):** J Messschieber-Fotos vom 25.12.: 54,34 von vorne bis zur vorderen Schachtwand, 19,31 von hinten. Gibt −17,5. Mein Zwischenwert −15,5 (Foto entzerrt) war falsch, weil die Seiten des SpectroVis schräg sind: Tiefe an der Fuge 90,67, oben nur 86,65 (`SV_TO`). Die Fuge liegt etwa 26 mm unter der Oberseite.
Damit ZW_Y 56, WO_Y1 65, vordere Magnete y 40 wie früher; Klappe P25, P8b und alle anderen Druckteile bleiben gleich, neu sind nur P7 und A6. Rand von P7 jetzt auf allen vier Seiten und innen nur 87,45 tief (vorher 91,47 = 2,4 mm Luft), Lücke nur bei der USB-Buchse.
Der am 25.12. gedruckte Prüfrahmen hat das Fenster noch bei −15,5 und den alten, weiten Rand: die Luft am Rand sieht man von oben nicht (Platte verdeckt sie). Test ohne Küvette: Rahmen ganz nach hinten schieben, dann muss der Schacht mittig im Fenster 13,6 stehen (Fensterrand etwa 0,4 mm versetzt; wäre −15,5 richtig, dann 2,4 mm). Fotos ganz links/ganz rechts geschoben geben die Breite oben. Höhe mit Saugnäpfen 40,81 gemessen, Modell 40,07.
J getippte Werte (40 / 13,5 / 58 / ca. 57) passen nicht zu seinen Fotos: Fotos nehmen.
Skripte: `fusion/s20_schacht_links.py` (Stufen 1–4), `druck_p3c.py` (Druckdateien P3C). Alte Werte: `fusion/params_vor_25.12.26.py`.

**Stand 25.12., 13:35:** Neu gebaut, 0 Kollisionen, Fusion Cloud Version 6. Druckdateien in `Druck_P3C/Neu_25.12.26_erst_nach_den_Fotos/`. Erst drucken, wenn J Fotos vom Prüfrahmen (Fenster: hinten, links, rechts angeschoben) und vom USB-Stecker ausgewertet sind; er wollte um 15:30 daran denken. Breite oben links–rechts noch unbekannt (Rand P7 innen 147,67).

**25.12., 15:40 – Entscheidung J:** Prüfrahmen ist veraltet und entfällt, gleich die neue P7 drucken (liegt mit auf der Platte in `Druck_P3C/Repariert_25.12.26/`). Die vier Rahmen-Fotos entfallen damit; P7 selbst ist die Probe. Deckel A6 erst drucken, wenn P7 auf dem SpectroVis sitzt und das Fenster über dem Schacht liegt. P12, P30, P31 und P8a auf der Platte sind mit Fusion verglichen und aktuell.

**25.12., abends:** Neue P7 und neuer Deckel sind in der ganzen Anleitung und als P3C-Dateien auf der Seite (Versand/Druck_P3C_25.12.26). P12 sitzt vorne rechts: Feld 16 × 18 mm, 69 mm von rechts, 18 mm von vorne. W3 Braun/Weiß 33 cm. Offen: Foto der neuen P7 von oben, dann Deckel drucken. Der Sammel-ZIP „Drucken_nach_Massen“ auf der Seite enthält noch die alte P7.

Auch die Bilder und 3D-Modelle auf der Seite „Heute“ (P7, Deckel, SpectroVis) zeigten bis 25.12. abends noch die alte Fassung; berichtigt, alte Netze in `einzelteile/netze_alt_vor_25.12.26/`.

**27.12.2026, Fotos der neuen P7 (grün gedruckt):** Schacht liegt im Fenster, Größe 13,1 mm gemessen. P7 sitzt aber lose auf dem Gerät (Seiten schräg, das Gerät ist oben vermutlich schmaler als die 86,65 mm; das ist aus dem Foto geschlossen, nicht gemessen). Auf dem Foto lag P7 etwa 1,6 mm zu weit vorne und 0,5 mm zu weit weg vom USB. Folge: P7 so schieben, dass die leere Küvette mittig steht, dann Streifen innen an den Rand von P7 kleben (nie ans Leihgerät). Deckel A6 bleibt wie er ist und ist zum Drucken freigegeben (P3C_Deckel_A6.3mf).
Gedruckt laut Foto/J: P7, P12, P30, P31 (P31 noch alte Fassung, wartet auf BME280 Nr. 2). Es fehlen: A6, P2, P23, P2b, P25 neu, P8b prüfen, P8a (wartet auf Acrylstab), P32 (wartet auf H). Plan: P3C = A6 allein, X1C und H2C später (J 27.12.).

**27.12., Deckel Fassung 2:** Alter Deckel liegt gut auf (Fotos), Lochabstände stimmen, die Stufen am Rand sind überstehendes Moosgummi. Neuer Deckel A6: Schraubenlöcher 5,5 statt 4,5, Fasen 0,5 oben / 0,4 unten, sonst gleich. Quelle `Druck_Haftung_26.12.26/teile/deckel_a6.py`, Druckdatei `P3C/P3C_Deckel_A6_Fassung_2.3mf`. Noch NICHT in Fusion, STL_Druck und auf der Webseite. Offen: J zwei Maße Schacht zu Innenwand (soll 70,4 rechts, 58,4 hinten).

**27.12., Fassung 3 gilt (Fassung 2 veraltet):** J will keine größeren Schraubenlöcher, „dann wackelt ja alles“. Zurück auf 4,5, nur die Fasen bleiben. Löcher nicht verschoben, weil auf den Fotos alle vier in dieselbe Richtung versetzt sind (Deckel lag verschoben). Verschieben erst, wenn die vier Schrauben im alten Deckel nicht greifen.

Bambu Studio: J wollte nicht, dass ich es beende; Fassung 2 und 3 laufen als eigene Fenster.

**27.12.2026:** Die 90,67 mm „an der Fuge“ sind widerlegt, echt sind 86,27 (siehe „spektro-form“). SCH_Y −17,6, P7 und Deckel bleiben: sie rechnen mit 86,65 und ab Gerätemitte.

**28.12.2026, neuer Deckel A6 gedruckt und auf Fotos geprüft:** Es ist die neue Fassung (Löcher etwa 4,3 bis 4,5 mm, Öffnung gemessen 65,8 × 115,4), lag aber verkehrt herum: raue Druckseite oben, Öffnung y −65 bis 50,6 statt −50,6 bis 65. Lösung: über die lange Kante umklappen, glatte Seite mit den 6 Taschen nach oben, nichts neu drucken. P7 liegt gut: Schachtmitte im Fenster auf 0,5 mm genau. Offen: 6 Fotos nach `Messbox_13.10.26/Foto_Anleitung_Deckel.html` (Generator `fotoanleitung/packen.py` + `vorlage.html`), danach Freigabe.

**28.12.2026 nachmittags, 18 Fotos ausgewertet:** Deckel A6 liegt jetzt richtig (glatte Seite oben, breiter Rand zu den Kabelschellen). Küvettenmitte unter dem Deckel gerechnet x −33,3 / y −17,4 (Soll −33,1 / −17,6, Unsicherheit etwa 0,5 mm), Moosgummi rundum ohne offene Lücke, USB-Stecker mit Winkel geht durch die Lücke im Rahmen P32. Deckel zum Anschrauben freigegeben; ob die vier Schrauben greifen, ist noch nicht probiert (auf den Fotos fehlen sie).
**P7: zwei von drei Stiften abgebrochen** (Ø 3,9 × 6 mm, an der Kante zu den Kabelschellen, Rundloch PA und Langloch PB). Am 27.12. waren alle drei noch dran, am 28.12. vormittags schon ab (dort von mir übersehen). Sie führen die Fußplatte P8b und damit den Lichtkopf. Vorschlag: Stücke mit Sekundenkleber ankleben (P7 vorher vom Leihgerät nehmen), sind sie weg, P7 neu drucken (2 h 04, 81 g, P3C). **Entscheidung J 28.12.:** Er druckt P7 später neu, gerade nicht relevant. Nicht nachfragen; erst wieder ansprechen, wenn der Lichtkopf aufgesetzt wird oder er einen freien Drucker nennt.

**28.12.2026, abends:** Deckel A6 angeschraubt, alle vier Schrauben greifen (J). Winkeladapter am USB-Kabel zeigt nach oben: gewollt wie W10a im Modell (hoch bis etwa z 80, an der Rückwand zum Loch), im Streifen neben dem SpectroVis sitzt kein anderes Teil.

**28.12.2026, Entscheidung J:** P7 wird erst später mit neuen, besseren Maßen neu gemacht, alte Datei P3C_Platte_P7 nicht drucken. Bekannt: Länge oben 145,20 (H) gegen Rand innen 147,67, also etwa 2,5 mm zu viel Luft; Tiefe oben 86,65 gegen 87,45. Vor dem Neubau nachmessen: Länge und Tiefe direkt unter der Oberkante, wo der Rand greift. Dabei die Stifte (Ø 3,9) fester machen, sie brachen ab.

**29.12.2026, P7 neu gebaut (J: „muss neu gemacht werden“, mehr Platz für Reed-Kontakt Nr. 1 und W3 Braun/Weiß, soll das SpectroVis umschließen):** Quelle `Druck_Haftung_26.12.26/teile/platte_p7.py`, Druckdatei `P3C/P3C_Platte_P7_neu.3mf` + USB-Stick (2 h 40, 69 g, ohne Stützen, Oberseite auf der Platte). 151,9 × 91,6 × 22; Rand 19 statt 6 tief, innen 145,70 oben / 147,3 unten × 86,77 (0,25 Luft je Seite), endet 1,6 über Rahmen P32. Rinnen 2,6 tief genau nach J Lötung (Foto 29.12.: Beinchen am Glas umgebogen, zwei Schrumpfschläuche etwa 2,5 dick, 14,5 auseinander gerade nach hinten): Weiß 6 breit, dann hinüber zu Braun, gemeinsamer Ausgang 7,8 breit an den Lötknubbeln ganz offen = 3,0 tief (Puffer; Reed deshalb nie einkleben, solange P7 auf dem Leihgerät liegt), Reed-Glas an gleicher Stelle wie vorher (Magnet in P8b passt). Drei Stifte Ø 3,9 mit Kopf (liegend gedruckt auf gemeinsamer Grundplatte zum Abbrechen, 2 Ersatz) von unten einkleben, Tropfrahmen 20 × 20 × 4 in den Schacht kleben, beides NICHT auf dem Leihgerät. 0 Überschneidungen. Fusion, Webseite und Anleitung noch alt. Druck und Test offen; Tiefe des Geräts oben ist nicht gemessen.

**29.12.2026, Endfassung P7 (gilt, 151,9 × 91,6 × 23,5, 3 h 02, 75 g, P3C):** auf J Wunsch keine Durchbrüche: Platte 4 statt 3 dick, Boden unter den Rinnen 0,8 geschlossen, Rinnen 3,2 tief, unter dem Reed-Glas 2,4. Rand 19,5 tief, endet 1 mm über P32, dazu 6 Federzungen (Nasen drücken 0,4 ans Gerät, etwa 3 N). USB-Seite 30 breit offen, W3 hinten frei. Folge: Lichtkopf steht 1 mm höher (P7_O 44,07), geprüft, keine Kollision; Kappe P11 hat 5,15 Spiel, Stab zum Deckglas 3 statt 2. Fusion params P7_O noch alt. Stifte bleiben liegend gedruckt (stehend brachen sie zwischen den Schichten).

**Neue P7 (29.12.2026):** Fassung mit 19,5 mm tiefem Rand, 6 Federzungen, ohne Stützen, drei Stifte und Tropfrahmen als eigene Teile zum Einkleben. Passung am SpectroVis noch nicht getestet. In der Anleitung ist das Karte **m9** (vorher m1, neue Nummer, damit die alten Haken nicht gelten), Modelle aus `arbeitsplan/p7_neu.py`. Nach bl_szenen.py immer auch `--nur-glb --web <id>` laufen lassen, sonst fehlt modelle_web.

### Von J am 26.12.2026 zugesagt, wartet auf H Maße – gedruckter Rahmen über die 6 Bolzen, in den das SpectroVis gelegt wird; Bolzen sitzen in echt 180° gedreht zum Modell

J 26.12.2026 (4 Fotos der ausgekleideten Kammer): Das SpectroVis sitzt nicht fest zwischen den sechs Bolzen, er schlägt eine gedruckte Form vor. Mein Vorschlag dazu: Rahmen OHNE Boden (Gerät steht weiter auf dem Alu, sonst stimmt die Höhe zu P7/Deckel/Kappe nicht), innen 147,5 × 91,3, ca. 18 mm hoch, damit er an der breitesten Stelle (Fuge, ca. 14 mm über dem Boden, 146,87 × 90,67) greift. **J hat am 26.12. zugesagt** (nur Rahmen, Gerät bleibt auf dem Boden).

**Stand 26.12. abends:** Rahmen P32 als Entwurf in `Messbox_13.10.26/rahmen/rahmen.py` (CadQuery, 164,6 × 108,4 × 18, 24 g, Schrauben gehen durch). Noch NICHT drucken: wartet auf H Maße. Seite „Für H“ online (`index.html#h`, Daten `arbeitsplan/h.py`, Szenen `baubegleiter/vorlage/bau3d_h.js`). H1 Länge Fuge, H2 Tiefe Fuge, H3 Länge oben (gegen P7-Rand innen 147,67 prüfen), H4 Höhe Fuge, H5/H6 USB-Griff Breite/Höhe, H7 Foto Seite ('ja'), H8 USB-Kabel (Stopfen k8), H9 Acrylstab, H10 Luftröhrchen, H11–H13 BME280 Nr. 2, H14 Fotos. Danach: rahmen.py anpassen (LAENGE, TIEFE, FUGE, USB_B, USB_H), Zusammenstöße prüfen, P3C-Druckdatei, Karte in der Anleitung, Fusion nachziehen (am 26.12. nicht verbunden).

**Why:** Die Seiten sind schräg, unten auf Bolzenhöhe (5 mm) ist das Gerät schmaler als 90,67; hinten waren auf dem Foto über 5 mm Luft statt 0,65.
**How to apply:** Echte Bolzen: Das Modell N02 hat hinten 50 und vorne 60, also Bodenplatte in echt um 180° gedreht. Schraubenspitzen stehen oben aus den Bolzen (rechnerisch 2 mm, Taschen ≥ 8–10 mm hoch). Lücke für USB bei x−, y +12,6, z 15. Engstellen: P12 (0,5 mm), Kabelhalter N05 am Bolzen x+77 (3 mm³, Ohr kürzen), Reed-Ast W3c (0,7 mm). Siehe „p7-gespiegelt“, „auskleiden-anleitung“.

passt zur Oberseite 86,65, nicht zur Fuge 90,67 – nachmessen) · H3 145,20 (P7 innen 147,67, also 2,5 mm Luft: darum sitzt P7 lose) · H4 16 · H8 4,70 (Kabel) · H5/H6 USB-Griff fehlen noch (gemeint ist der Stecker am SpectroVis, USB-B). H10 = 0,80 ist sehr wahrscheinlich die Kanüle 21G (0,8 mm), nicht das Luftröhrchen (Soll 2,0–2,1). H11–H13 (14,85 × 10,85 × 2,20) und Fotos H14 sind vom ALTEN BME280, nicht für P31 verwenden; neue am 29.12.

**27.12.2026, nachmittags (H meldet „fertig“):** H2 zweites Mal gemessen 86,10 · H4 jetzt 15 · H5 11,35 · H6 10,40 · H10 „2,6“ (vermutlich ungeschrumpft) · H9 Acrylstab noch nicht da. H2 widerspricht 90,67 (04.12.) und liegt sogar unter der Oberseite 86,65 (J Fotos). H gebeten: Gerät zwischen zwei gerade Klötze stellen und den Abstand messen. Erst mit diesem Wert P32 bauen. Als Nächstes für sie vorgeschlagen: Luftröhrchen (Aufdruck 2,0) und Kappe P11, Karte m6 Schritte 1, 2, 3, 5, 7; danach k5.

Die 90,67 mm vom 04.12. waren falsch (passt zu J 86,65 vom 25.12. und zu den über 5 mm Luft an den Bolzen). Rahmen P32 neu gebaut mit 147,07 × 86,27, Fuge 15, USB 11,35 × 10,40: `rahmen/P32_Rahmen_SpectroVis_27.12.26.stl`, 164,6 × 108,4 × 19, 26 g, 0,3 mm Luft je Seite; Schrauben und echte Kabelhalter frei. Noch offen: Drucker nennen lassen, Druckdatei, Karte in der Anleitung. Fusion (SV_T) steht noch auf 90,67.
Hinweistext bei #h-2 berichtigt, nur lokal gebaut, noch NICHT gepusht (wartet auf J Ja).

**27.12.2026, Druckdatei H2C:** `Druck_Haftung_26.12.26/H2C/H2C_Rahmen_P32.3mf` (dazu `USB-Stick/H2C_Rahmen_P32.gcode.3mf`), aus `druck_haftung.py … P32:H2C`. 1 h 03, 26 g schwarzes PLA, 0,20 mm, 5 Wände, Rand 8 mm ohne Abstand, 65 °C, keine Stützen (Taschendecke 45° schräg), linke Düse. Noch nicht gedruckt. Danach prüfen: sitzt über den sechs Schrauben, SpectroVis geht ohne Kraft hinein, USB-Stecker frei.

**28.12.2026, P32 gedruckt (braunes PLA) und eingesetzt, 5 Fotos:** sitzt auf den sechs Bolzen, Gerät liegt drin. J fragte, ob die Öffnung falsch sitzt: nein. USB-Lücke rechts vorne liegt genau vor der Buchse, die 36-mm-Mulden vorne und hinten sind zum Herausheben. Noch offen: geht der Stecker mit Winkeladapter durch die Lücke (17 mm breit), wackelt nichts, Schachtmaße 70,4 / 58,4.

**28.12.2026, Schachtlage im Rahmen aus 3 Fotos gerechnet** (Kamera über Pfostenlöcher und Bolzen eingemessen): x −33,25 / −32,81 / −33,13, y −17,24 / −17,23 / −17,79; Mittel −33,1 / −17,4, Soll −33,1 / −17,6. Damit passt Deckel A6 Fassung 3 (Öffnung 66 × 115,6, Mitte x −33,1, in der Druckdatei nachgemessen); Druck freigegeben, etwa 2 h 10 auf dem P3C. Messschieber-Maße 70,4 / 58,4 nur noch Gegenprobe.

### 

Stand 17.12.2026 (J): P8a ist schon gedruckt, kann notfalls neu gedruckt werden. Der Acrylstab soll 100 mm lang sein und fertig gekauft werden, J will nicht sägen (sieht nicht gut aus). Wahl:
**Why:** Der Shop erlaubt bei gegossenem Acryl ± 1,4 mm in der Dicke, der Kanal in P8a hat im Modell nur 10,4 × 10,4 mm.
**How to apply:** Wenn der Stab da ist: Dicke messen, Passung in P8a testen. Klemmt er, Kanal in fusion/s04_kopf.py (STAB + 0,4 mm) anpassen und P8a neu drucken. In der Bauanleitung: Stab mit einem Tropfen Kleber gegen Durchrutschen sichern, weil ihn unten nichts hält. Merksatz steht auf der Seite „Heute“ („heute-teile-abhaken“).

Nachtrag 22.12.2026: In den Haken auf „Heute“ steht P8a als „fehlt“, am 17.12. hieß es „gedruckt“ – vor dem Druck bei J klären. Empfehlung an J:

Entscheidung J 22.12.2026: diconfa-Stab mit **100 mm** (nicht 99). Haken P8a am 22.12. weiter „fehlt“.


**28.12.2026: Stab ist da und gemessen** (bis 10,53 dick, 99,81 lang, Enden matt). Kanal in P8a auf 10,9 vergrößert, Einzelheiten in „druckteile-wissen“. Druckdatei H2C seit 28.12. abends fertig, Luftloch 3,0 (Röhrchen bis 2,6). Offen: Druckergebnis, Röhrchen auswählen.

**29.12.2026:** J druckt P8a auf dem **P3C**, nicht auf dem H2C. `P3C/P3C_Lichtsaeule_P8a.3mf` + USB-Stick neu gebaut mit Kanal 10,9 und Luftloch 3,0 (2 h 22, 57 g), im G-Code geprüft. X1C- und A1-mini-Dateien sind weiter alt. Stützen nur in der offenen Tasche unten (26 × 26, 12 tief), keine in Kanal und Löchern; leicht lösbar eingestellt (Abstand oben 0,24, seitlich 0,6, 3 Trennschichten).

**29.12.2026, abends:** P8a auf dem P3C gedruckt, laut J passt der Acrylstab perfekt. Offen: Kappe P11 in der Tasche unten gleiten lassen, Luftröhrchen im 3,0-Loch, Stabenden polieren, dann erst einbauen.

**Neue Kappe P11 (29.12.2026):** Rillen oben offen, kein Steg mehr, Loch fürs Luftröhrchen 2,8 (Röhrchen bis 2,6), helles PLA, A1 mini, 24 min. In Karte m6 eingebaut (`arbeitsplan/kappe.py`), noch nicht gedruckt oder getestet. Acrylstab in P8a laut J getestet, passt.

### Vorhanden sind nur Magnete Ø 6 × 2 und Ø 5 × 3; Deckel A6, Klappe P25 und Fußplatte P8b am 20.12.2026 darauf umgestellt

J hat nur Rundmagnete 6 × 2 und 5 × 3 (20.12.2026). Neu: Deckel A6 und Klappe P25 je 6 Taschen Ø 6,3 für 6 × 2 (12 Stück), Fußplatte P8b eine Tasche Ø 5,3 × 3,1 für 5 × 3, 4 mm vom Reed-Mittelpunkt versetzt.

**Why:** In der Klappe sind nur 3 mm Material, 5 × 3 passt dort nicht. Genau mittig über dem Reed hebt sich das Feld längs auf, er würde evtl. nicht schalten.

**How to apply:** Die zuerst gedruckten P25/P8b (5 × 2 / 4 × 2) sind überholt. Seit 20.12. überall drin: Fusion „Messbox 13.10.26 Masse 04.12.26“ Version 2 (per `fusion/s17_magnete.py`), .f3d, STEP, STL, Webseite. Genau 12 Stück 6 × 2 da, kein Ersatz. Alte Teile: `Messbox_13.10.26/alt_magnete_5x2/`. Siehe auch „anleitung-bauabend“.

### LED-Kühlkörper komplett gemessen (20.12.2026), Sensorclip P31 passend neu gebaut; noch nicht gedruckt

J hat am 20.12.2026 alle Maße mit dem Messschieber geliefert: Außen-Ø 49,89 · Kern Ø 29,94 · 20 strahlenförmige Rippen (4 breite im Kreuz, je 4 schmale dazwischen) · breite Rippe außen 6,81, innen 4,62 · schmale Rippe 1,66 · Lücken 5,00 (schmal–schmal), 5,38 (breit–schmal), unten 1,91. Die Form steht in `fusion/kk_form.py`.

P31 ist neu: vier Beine um die vordere und hintere breite Rippe. Datei `A1mini_4_Sensorclip_P31_fertig.3mf` (25 min, 5 g). Passung nur gerechnet, noch nicht gedruckt.

**Why:** Die alte Fassung mit parallelen Rippen passt nicht.

**How to apply:** Beim Aufkleben zeigen die breiten Rippen gerade nach vorne, hinten, links und rechts. Der Clip eilt nicht, solange der zweite BME280 fehlt, siehe „bestand-bme280“.

### Modulfach P2 und Fachdeckel P2b kommen ganz am Ende dran (J, 28.12.2026), nicht mehr als Druck vorschlagen

Am 28.12.2026 entschieden: Alles zum Modulfach (P2, Fachdeckel P2b) kommt ganz zum Schluss. Eigene letzte Karte `k9` (Abschnitt „Ganz am Ende“ in `WEG`, karten.py).
Der Küvettenheber P23 gehört nicht dazu (Werkzeug für die Küvette), auf der Seite schon abgehakt.

**Why:** Das Fach ist nur eine Schublade für die LED-Module und trägt zur Messung nichts bei; Wichtigeres geht vor.
**How to apply:** P2 und P2b nicht als nächsten Druck vorschlagen, bis alles andere fertig ist oder J davon anfängt. Siehe „drucken-ablauf“, „seite-fuer-j“.

**29.12.2026:** Die neuen LED-Module mit Kühlkörper sind höher. In Fusion ist das Fach P2 darum 2 mm tiefer; die vorhandenen P2-Druckdateien sind veraltet und müssen vorher neu gebaut werden. Siehe „fusion-stand-29-12“.

### Fusion-Modell am 29.12.2026 auf die gedruckten Teile gebracht (P7, P8a, P10 + Haltering, P11, Lichtkopf 1 mm höher, SpectroVis 86,27 tief); Prüfordner pruefung_29.12.26

Am 29.12.2026 auf J Wunsch („Jetzt gleich“) die Cloud-Datei „Messbox 13.10.26 Masse 04.12.26“ nachgezogen und gespeichert, lokal `Messbox_13.10.26.f3d`. Alter Stand (Version 6, dazu die alten Bauskripte) in `fusion/alt_vor_29.12.26/`.
- Eingesetzt als feste Körper aus `Druck_Haftung_26.12.26/teile/*.step` (`step_teil()` in lib.py): P7, Stifte D31, Tropfrahmen D32, vier LED-Module mit Halteringen D34, D36 bis D38, Kappe P11. P8a und P9 aus Parametern. Volumen gleich wie die Druckdateien. Neubau-Stufen in `fusion/s21_lichtkopf_neu.py`.
- Parameter: P7_O +4, STAB_U +3, FL_U +2, MOD_BODEN 5,6, SV_T 86,27 (90,67 war falsch). Graufilter K10 aus dem Modell entfernt.
- **Version 8 (29.12., 22:16, J: „Fixe im Fusion modell was es zu fixen gibt“):** Bodenplatte + Bolzen 180° gedreht wie in echt, Rahmen P32 (D33), Deckel A6 Fassung 3, Klappe P25 mit Fase, Karton statt Velour (K51/K53 weg, Boden gewendet), Kabelhalter y −53/−19/+39, echte Alu-Schellen, Ventile + Entlüftung (K64, L1h, L1i), Kabelstopfen D39, USB-Kabel direkt (K25/K25b/K29/W10b weg), FACH_Z −44,3. Version 7 gesichert in `fusion/alt_version7_29.12.26/`.
- Prüfung (130 Teile): `pruefen.py pruefung_29.12.26` = 0 unerwartet, Kopf, Klappe und Modulfach frei.
- **P2 Modulfach: Taschen jetzt 2 mm tiefer, alle P2-Druckdateien (H2C_Modulfach_P2_Heber_P23 usw.) sind veraltet**, vor dem Druck neu bauen. P2b bleibt gleich.
- Noch nicht im Modell: BME280 Nr. 2 und Clip P31 mit echten Maßen (erst messen), Ventilmaße nur nach Produktbild, Länge des USB-B-Steckers geschätzt.

**Why:** `pruefung/` und `STL_Druck/` sind absichtlich NICHT neu exportiert: Die Bauanleitung (`arbeitsplan/led_modul_stl.py` u. a.) rechnet ihre Verschiebungen auf diese alten Netze.
**How to apply:** `s10_export.py` nicht einfach starten, sonst sitzen Teile in der Anleitung doppelt verschoben; vorher mit dem Baubegleiter-Chat abstimmen.

## Luftweg und Küvetten

### Pumpe entschieden (370-Mini-Membranpumpe 12 V, 58 mm) und Luftweg mit Entlüftungs-Abzweig, Staubfilter, 100 nF an der Pumpe (03.12.2026)

Stand 03.12.2026, aus einer Funktionsprüfung des Luftwegs im Webseite-Chat.
- 20.12.2026 gemessen (J): 57,4 lang, Motor Ø 24,3, Kopf Ø 26,9, Stutzen OUT Mitte Ø 4,4 × 7. BEIDE Stutzen vorne am Kopf, IN nur ein kurzes Loch am Rand (Watte-Filter evtl. nicht steckbar). Halter P30 neu (`fusion/pumpe_form.py`, `s19_pumpe.py`), Datei A1mini_5_Pumpenhalter_P30_fertig.3mf (1 h 10, 23 g), noch nicht gedruckt.
- Pumpe K19: 370-Mini-Membranpumpe 12 V, 1 Stück, baugleiche 370er-Bauform (Korrektur 03.12.: günstiger, vorher 2 Stück eines anderen Angebots). Laut Zeichnung ca. 58 mm lang (Modell s02_kauf.py: 38 mm), Kopf Ø 27, Motor Ø 24, Stutzen Ø 4,2–4,3 (OUT seitlich, IN unten). Beim Eintreffen nachmessen. Den 100-nF-Kondensator nimmt J aus dem Bestand.
- Endgültiger Einkauf 03.12. 8.–11.12.): Pumpe „370 Mini Luftpumpe 12 V, 1 W“ (1 Stück), Aquarium-Zubehörset (Luftschlauch 4 mm, 2 Rückschlagventile, T-Stücke), 2 Aquarium-Regelventile (Hauptventil statt Nadelventil + Entlüftung). NICHT gekauft: PTFE-Kapillare (J baut eine eigene, z. B. Schrumpfschlauch über 1-mm-Draht), Silikonschläuche 3/5 und 1,5/3,5 (dafür Schrumpfschlauch aus dem Bestand), 100 nF und Watte aus dem Bestand.
- Platz geprüft am Fusion-Export: nach hinten 20 mm frei (nur L1a umlegen), nach vorne nur 8 mm bis zum Sockel.
- Luftweg neu: direkt hinter der Pumpe ein T-Stück mit Entlüftungs-Regelventil ins Freie (L1h). Dadurch fällt der Druck nach „Pumpe aus“ in unter 1 s, statt dass die Blasen bis ins Dunkelfenster nachlaufen.
- Staubfilter (Schlauchstück mit Watte) auf IN. 100-nF-Kondensator direkt an die Pumpenanschlüsse.
- Prüfwert: Nachlauf der Blasen nach „Pumpe aus“ unter 9 s, Ziel unter 2 s.

**Why:** Ohne Entlüftung staut sich bis ca. 40 kPa in L1a, die Blasen laufen ins Dunkelfenster und stören die Messung.

**How to apply:** Beim Neubau Halter P30 auf 58 mm (nach hinten verlängern), Stutzen IN frei lassen, Bohrungen im Kopf an die eigene Kapillare anpassen (Außendurchmesser messen lassen), Entlüftungs-T, Regelventil und L1h ins Modell und in den Kabelplan aufnehmen. Steht schon so im Baubegleiter. Verwandt: „alu-teile-eingefroren“.

### Neuer Kopfflansch P9 mit Schlitz plus Riegel P9b (30.12.2026), Kanüle bleibt in der Säule; eigene Webseite luftweg.html; Druckdatei P3C fertig, auch in der Bauanleitung

30.12.2026: Der grüne Aufsatz der Kanüle stieß an den Kopfflansch P9. Gültige Lösung: P9 mit Schlitz hinten (geht von oben über Kanüle und klaren Schlauchanschluss) + Riegel P9b von unten. Quelle `Druck_Haftung_26.12.26/teile/kopfflansch_p9_schlitz.py`, Druckdatei `P3C/USB-Stick/P3C_Kopfflansch_P9_gemessen_mit_Riegel.gcode.3mf` (1 h 23 min, 36 g, schwarz). Zwei ältere Fassungen liegen in `P3C/alt`, nicht drucken.
**Why:** J will die Kanüle nicht mehr herausnehmen, das Einsetzen war schwer. Kanüle am 30.12. gemessen: ragt 35,5 aus der Säule, Grün Ø 6,69, Metall ca. 3,7 unter der Oberkante, hängt 2–5°; passt bis 6° schief und 3° hängend.
**How to apply:** Nach dem Druck fragen, ob es passt. W13 muss über der obersten Schelle 2 cm Richtung W2, sonst berührt es den Anschluss. Seite `luftweg.html` (Karte auf „Heute“, Quellen in `Messbox_13.10.26/luftweg/`). Seit 31.12.2026 auf J Wunsch auch in der Bauanleitung: Karte m6 mit 16 Schritten, d1, Teil `p9b_riegel` auf „Heute“; Modelle aus `arbeitsplan/p9_neu.py`. Bei Änderungen an P9 beides anpassen. Fusion und Teileansicht haben noch das alte P9. Siehe „kuevettenwechsel“, „druckteile-wissen“.

**31.12.2026, Riegel P9b gebrochen → neue stabile Fassung:** Alte Zunge nur 1 mm dick und stehend gedruckt (Schichten quer zur Last). Neu `teile/riegel_p9b.py`, `P3C/P3C_Riegel_P9b_stabil.3mf` + USB-Stick-Datei (25 min, 3,2 g, schwarz, liegend, schwache Stützen nur unter der Zunge, auf J Wunsch). Passt in das vorhandene P9 (nicht neu drucken): seitlich 0,2 Luft, Rippen im Schlitz, Flansch innen an der Schürze. Druck und Passung offen. Danach Bauanleitung (Teil `p9b_riegel`, Druckliste, `arbeitsplan/p9_neu.py`) nur mit J Ja nachziehen; Karte sagt noch „keine Stützen“, Moosgummi neben dem Aufsatz wird schmaler.

**01.01.2027, Trockenprobe auf J Fotos:** stabiler Riegel P9b gedruckt und in P9 eingesetzt, sitzt ganz drin, Zunge liegt an der Säule, grüner Aufsatz frei in der Wiege (ca. 1 mm Luft, kopfüber fotografiert). Am Foto nicht prüfbar: Säule bündig mit P9 oben, Aufsatz nicht höher als P9 (Lineal). Noch nicht geklebt.
**01.01.2027, Anleitung umgestellt, online (c6622e5):** Karten m6/d1, Druckliste, „Heute“-Bild, luftweg.html zeigen den stabilen Riegel (`P9b_Riegel_stabil.stl`). Gefunden: Die Rückwand unter der Zunge ist im Modell nur 0,1 mm dick und wird nicht gedruckt, es bleibt ein Fenster 9 × 4 mm (Licht). Lösung in der Anleitung: Moosgummi hineinstopfen; bei einem Neudruck die Wand in `riegel_p9b.py` dicker machen.

### Ablauf vom Küvettenwechsel als 3D-Seite (30.12.2026) und drei Fehler im Plan - Kanüle stößt auf dem Turm auf den Light-and-Color, Klappenständer muss rechts stehen, Heber P23 klemmt nicht

Seite `Messbox_13.10.26/Kuevettenwechsel_3D.html` (11 Schritte, ohne Internet), Quelle `kuevettenwechsel/` (`packen.py` aus `pruefung_29.12.26` + neuem P14, dann `bauen.py`). Nur lokal, nicht auf der Bau-Webseite.
Ablauf: Lauf beenden → L1d abziehen → Lichtkopf links auf Turm P26 (W2, W13 bleiben dran) → Klappe mit Fühler, Hülse, L1e, W11 rechts in Ständer P28 → beide Küvetten mit P23 → rückwärts.
Am 30.12.2026 nachgerechnet, noch nicht am echten Aufbau geprüft:
1. Kanüle Nr. 1 ragt 30 mm unter P8b heraus, unter der Turmplatte sind über dem Light-and-Color nur 6 mm frei. Kopf NICHT auf den Turm, wenn der geliehene Sensor darunter steht; ohne Sensor passt es. Karte z8 der Bau-Webseite sagt noch das Falsche, Kalibrieren geht so nicht (Turm müsste etwa 26 mm höher oder die Kappe P11 mit Kanüle heraus).
2. Ständer P28 im Modell links hinten: L1e bräuchte 54 cm, hat 40. Rechts neben der Box reichen 27 cm.
3. Heber P23: Öffnung 13,2 bei Küvette 12,5, klemmt nicht; Moosgummi einkleben, am gedruckten Teil messen.
**Why:** Vernier-Sensor ist geliehen und darf nicht beschädigt werden.
**How to apply:** Bei Karten z8/z9, Turm P26 und Kalibrierung beachten. Siehe „druckteile-wissen“, „fusion-stand-29-12“.

### Deckglas 18 × 18 mm (Fenster der Kappe P11) ist da, J am 29.12.2026; auf der Seite abgehakt

J hat das Deckglas seit 29.12.2026 (vorher fehlte es). Auf der Baubegleiter-Seite steht es auf „Hab ich“.
**Why:** Es ist das Fenster der Kappe P11; ohne Deckglas kein Lichtkopf (Karte m6).
**How to apply:** Nicht mehr nachfragen. Der Text „Fehlt noch“ in `einzelteile/katalog.py` (HERKUNFT) ist noch alt, bei der nächsten Seitenänderung mit anpassen. Siehe „heute-teile-abhaken“.

### Aufbau am 24.12.2026 zehnmal durchgespielt; Kappe P11 braucht eine offene Rille, Luftröhrchen außen 2,0–2,1 mm, Firmware v5.1.1 mit 3 Startblitzen am 24.12. aufgespielt

Am 24.12.2026 auf J Wunsch geprüft: Strom, Kabel, Widerstände, LED-Richtung, Licht, Luft, Mechanik, Firmware (nur am PC simuliert), Teile, Reihenfolge. Karten sind korrigiert und online (Commit 52d5e0c).

- **Kappe P11:** Der Kanal für die Kanüle K56 ist im Modell oben 1 mm zu. Auf Karte m6 wird der Steg weggeschnitten. Wird P11 neu gedruckt, in `fusion/s04_kopf.py` gleich eine offene Rille bauen.
- **Luftröhrchen L1g:** muss außen 2,0 bis 2,1 mm haben (Loch in P8a Ø 2,2), sonst geht fast alle Luft daneben. Vor dem Druck von P8a messen, siehe „p8a-gedruckt-stab-pruefen“.
- **Firmware:** Sync-Blitz-Fehler am 24.12.2026 behoben (Version 12.10.26-v5.1.1, `firmware/fertig/` neu, simuliert und übersetzt). Noch nicht auf einem echten ESP32 getestet.
- **Regeln der Karten:** Pin 1 links, wenn die Adern zu dir zeigen und die Rippen oben sind. Bei W4/W5 Stecker erst nach dem Durchstecken. Erst z4 (testen), dann z3 (einbauen). Ohne 12-V-Netzteil gehen Reed, LED, Pumpe, microSD nicht.
- **Schrittbilder:** `arbeitsplan/bilder_schritte/<karte>-<n>.webp`, aufgenommen aus bau3d.html. Liegt `<karte>-1.webp` dort, zeigt die Karte die Schritte mit Bild. Offene Kappe: `arbeitsplan/kappe.py`.

**Why:** J will nicht mitten im Bau auf Fehler stoßen.
**How to apply:** Bei Änderungen an Karten oder Teilen diese Punkte erhalten. Nur am echten Aufbau prüfbar: Dichtheit, Lötstellen, Adernfarben.

**Stand 24.12.2026 abends:** Firmware v5.1.1 ist auf dem ESP32 (USB am Mac, /dev/cu.usbserial-0001), `./mb status` antwortet. id_mV 3145 ohne Modul, BME280, SD, Reed noch nicht angeschlossen. Direkt nach dem Aufspielen kamen einmal nur Null-Bytes, nach einem Neustart weg.

**27.12.2026, Luftröhrchen (H):** Schrumpfschlauch über einen 1-mm-Draht geht nicht, er lässt sich nicht abziehen und reißt. Ihr Set (2:1, Ø 1 bis 13) hat nur 45 mm lange Stücke, gebraucht werden 96 mm (L1g) und 40 cm (L1e). Vorschlag an sie, noch nicht ausprobiert: leere Kabelhülle (Kupfer aus einer Litze ziehen) oder dünnes Sprühdosen-Röhrchen, Übergang zur Kanüle mit Schrumpfschlauch oder Kleber dicht. Außenmaß ist frei bis etwa 2,6 mm, weil P8a noch nicht gedruckt ist und die Bohrung (jetzt 2,2) angepasst werden kann.
**How to apply:** Erst ihr Ergebnis abwarten, dann ändern: `schritte3d.py` (m6 Schritt 5–7, z5), Szene `m6Roehr` in bau3d_neu.js, `h.py` H10, `unterlagen.py` L1e/L1g, `baubegleiter/bauen.py`; danach P8a-Bohrung = Röhrchen + 0,15 (überholt: seit 28.12. 3,0, Röhrchen bis etwa 2,6 außen).

**28.12.2026, Kanüle Nr. 1:** Richtig sind 6,5 / 6,5 / 41 mm von Ecke zu Ecke (Modell K56). Auf der Karte m6 stand bis heute falsch 4 / 7 / 43 (4 mm war nur das Stück, das über die Kappe schaut). Das echte Rohr ist schon gebogen, auf dem Foto etwa 4,2 / 7,6 / 42,3 mm (bei 54 mm gesamt), Ecken nur etwa 78°. Damit schauen oben nur rund 2 mm heraus statt 4, dort sitzt das Luftröhrchen kaum. C biegt nach und misst (Aufgaben `kanuele`, `kanueletest` in plan.js).
**How to apply:** Noch nicht einkleben. Erst seine zwei Werte abwarten; reicht das kurze Ende nicht, Loch in der Kappe weiter machen, damit das Luftröhrchen hineinreicht.

**01.01.2027, erledigt (J: „Ja, berichtigen“):** Der 1-mm-Draht ist auf der Seite überall weg (m6 Schritt 5 und 6, z5 Schritt 6, #h-8, bauen.py, Szene `m6Roehr`). Es gilt: vorhandenes Röhrchen nehmen, das in P8a gleitet; sonst Schrumpfschlauch 1,5 mm ab 10 cm am Stück, NICHT warm machen, außen höchstens 2,6, auf 96 mm schneiden, nur die untersten 4 mm auf der Kanüle warm machen. Der Weg mit neuem Schlauch ist noch nicht ausprobiert. Draht nie wieder vorschlagen.

### J 22.12.2026: Graufilter-Folie (K10, ndfolie) wird weggelassen, nicht mehr vorschlagen; Acrylstab bleibt nötig

J hat am 22.12.2026 entschieden: Die Graufilter-Folie ND 0,3 wird nicht gekauft.
**How to apply:** Nicht mehr als fehlend oder zu bestellen führen. Die Läufe G und P im Messplan (8 von 24) müssen auf andere Konzentrationen umgeplant werden, das macht der Elektronik-/Software-Chat und ist noch offen. Der Acrylstab 10 × 10 × 100 mm bleibt Pflicht (ohne ihn rechnerisch nur 1–3 % Licht), siehe „p8a-gedruckt-stab-pruefen“.

## Auskleidung und Anleitung

### 3D-Bauanleitung bau3d.html (36 Karten, k3 mit 18 Schritten) und Word-Vorlagen „Fassung 2“ online seit 22.12.2026; erste Fassung war seitenverkehrt

Am 22.12.2026 hat J für die Auskleidung eine genaue Schritt-Animation und druckbare Word-Vorlagen (A4) verlangt, weil die alte Karte zu ungenau war.
Handmaße (bewusst 1 mm kleiner als das 3D-Modell): Wände 199 × 138 und 144 × 138, Boden 218 × 164, Felder für Kabelhalter 22 × 22. Fotokarton wird erst auf Velour geklebt, dann zusammen geschnitten.

**Why:** Alle Zahlen stehen nur einmal, oben in `arbeitsplan/auskleid_anim.py`; Webseite, PDF-Schablone und Word-Datei lesen sie dort.
**How to apply:** Maße nur dort ändern, dann `auskleid_pruefen.py`, `schablonen_word.py`, `schablonen_pruefen.py` und die Seite neu bauen. In Word für Mac geht „Speichern als PDF“ weder per AppleScript noch per Fenstersteuerung. Siehe „anleitung-bauabend“.

**Seitenrichtigkeit:** Die erste Fassung (Blatt 2 Rückwand, Blatt 5 Boden) war seitenverkehrt, nur Ausdrucke mit „Fassung 2“ gelten. Von vorne gesehen liegt x+ LINKS (zwei große Löcher, 3 Kabelhalter-Felder), von hinten außen RECHTS.
**3D-Seite:** Schritte in `arbeitsplan/schritte3d.py`, Betrachter in `baubegleiter/vorlage/bau3d.js/.css/.html`, gebaut durch `baubegleiter/bauen.py`. J will Anleitungen in 3D zum Umschauen, als eigene Unterseite.
**Kabel, Druckteile, Luftweg (l8–l13, d1, m7):** seit 22.12.2026 auch animiert, damit alle 36 Karten (153 Schritte). Szenen in `baubegleiter/vorlage/bau3d_kabel.js`, Texte in `KABEL3D` in `schritte3d.py`; Anzahl und Reihenfolge müssen in beiden gleich sein.


**Papier (25.12.2026, Fotos von J):** vorhanden sind Fotokarton MarpaJansen A4 300 g, Tonkarton A4 300 g und schwarze Schaumplatte A3. Zuordnung steht nur in `PAPIER`/`PAPIER_SCHRITT` in `auskleid_anim.py`: Fotokarton = Wände, Velour = Wände/Boden/Pfosten, Tonkarton = Reserve, Schaumplatte = nicht in die Box. Velour war nicht auf den Fotos (M hat es am 20.12. abgehakt), J gefragt. Ohne Velour: Tonkarton für Boden und Pfosten. k3 hat jetzt 19 Schritte.

**Velour fehlt (J, 25.12.2026):** Es ist keins da, der Haken von M war falsch. 4 Blatt (3 + 1 Reserve).

Sobald gekauft: k3-Schritte anpassen (Folie abziehen statt Sprühkleber bei Karton auf Velour, Boden und Pfosten; Sprühkleber nur noch Karton auf Alu).

**ENTSCHEIDUNG J 25.12.2026: ohne Velour, nur vorhandenes Papier.** Überholt alles Obige zu Velour. Wände = Fotokarton, Boden und Pfosten = Tonkarton, eine Schicht; k3 hat 18 Schritte, Vorlagen heißen „Fassung 3“. Sie wollten am 25.12. sofort auskleiden.
**Why:** nichts mehr bestellen, gleich weiterbauen.
**How to apply:** Velour nicht wieder vorschlagen, außer das Streulicht stört beim Messen. Der Schlitz für P12 ist überall raus; nach der neuen P7 (siehe „p7-gespiegelt“) 16 × 18 mm in der Box nachschneiden und die Lage bei Karte k6 eintragen.

**Bestätigt am 25.12.2026 (J): ohne Velour UND ohne Foam Board, gilt für alle Schritte.** Foam Board nicht wieder vorschlagen (glatt, 3 oder 5 mm dick). Neue Karte z10 „Deckel innen auskleiden“ (nach z1, vor z2): Fotokarton 216 × 161 mm, Ecken 10 × 10, rundum 5 mm Rand, Öffnung am echten Deckel abzeichnen und 1 mm größer.
**How to apply:** K51/K53 stehen in `ENTFAELLT` (baubegleiter/bauen.py, technikansicht/bauen.py), K61 heißt auf der Seite „Tonkarton Boden“. Im Fusion-Modell und im Excel vom 18.10. steht noch Velour; beim nächsten Neubau `fusion/s07_auskleidung.py` und `VEL_T` anpassen, dabei die Klappenlippe in s03 prüfen.

**28.12.2026, Bodenkarton in echt:** Er klebt mit der falschen Seite nach oben (vorne/hinten vertauscht, auf Fotos nachgemessen). Die 3 Felder 22 × 22 für die Kabelhalter liegen darum bei y −53, −19 und +39 statt −40, +18, +52, alle weiter an der linken Wand: so benutzen, nicht neu machen. Der alte P12-Schlitz (x 23 bis 40, y −65 bis −45, hinten links) ist unnötig und blank: mit schwarzem Tonkarton zukleben. P12 bekommt sein Feld wie geplant vorne rechts.

**28.12.2026, Vorlage für den Deckel:** `Messbox_13.10.26/Schablone_Deckel_innen_A4.docx` (1 Blatt A4 quer, 1:1, Generator `arbeitsplan/schablone_deckel_word.py`, eigene Datei neben den 6 Blättern). Umriss 216 × 161 mit Ecken 10 × 10, Öffnung 68 × 117,6 (Deckel 66 × 115,6 + 1 je Seite), Ansicht von oben, Vorlage liegt auf der Klebeseite. Maße in der Word-Datei zurückgelesen, noch nicht am Ausdruck geprüft. Karte z10 auf der Seite weist noch nicht darauf hin.
**Drucker verkleinert auf 96 %** (J, 28.12.2026: Kontrolllinie immer 9,6 cm statt 10): ausgeglichenes PDF `Schablone_Deckel_innen_A4_Drucker_96_Prozent.pdf`, erzeugt mit `arbeitsplan/schablone_deckel_pdf.py 0.96`. Gilt für alle weiteren 1:1-Vorlagen auf diesem Drucker; ob die 6 Blätter der Kammer auch verkleinert gedruckt wurden, ist nicht geprüft.

### 3D-Anleitung und Kartenplan sind ein durchgehender Weg in Baureihenfolge (ab Alu-Box bis fertige Box), nicht nach Personen; mehrdeutige Teile immer genau benennen

3D-Bauanleitung (`bau3d.html`) und Kartenplan („Bauplan“, index.html#anleitung) laufen seit 24.12.2026 in einer gemeinsamen Baureihenfolge, nicht nach M/J geteilt. Sie fangen beim echten ersten Schritt an (Karte `a1` Alu-Box zusammenschrauben), auch wenn er schon fertig ist. Reihenfolge nur an einer Stelle ändern: `WEG` in `arbeitsplan/karten.py`. Erklärungen „Das ist gemeint“: `WAS` in `arbeitsplan/schritte3d.py`.

Stand 25.12.2026 abends: 39 Karten, 227 Schritte, alle angesehen und online (Commit 2e64582). m3, m4, x1 entfernt (erledigt), Reihenfolge `d2 m1 …` und `m5 m7 m6` (Luft-Test vor Lichtkopf, weil Kanüle Nr. 1 dort eingeklebt wird). `HALT` ist leer. Zum Testen der Reed-Kontakte die Klappe P25 nehmen, es gibt keinen freien Magneten. Letzter Schritt: Rückdeckel zuschrauben.

Falle: Seit 25.12. vergleicht `passt()` in bau3d.js die Teileliste `kn` und lädt einmal neu. Nach Modelländerungen in `pruefung/` alle Kammer-Karten in Blender neu rechnen, `arbeitsplan/kappe.py` und `druckplatten.py` vorher.

**Why:** J will sie Schritt für Schritt durchgehen und wusste bei „Sensor“ nicht, welcher gemeint ist.

**How to apply:** Nie nur „Sensor“, „Reed-Kontakt“, „Kanüle“, „Küvette“ oder „Ventil“ schreiben. Feste Namen: BME280 Nr. 1 (Kammer, W3), BME280 Nr. 2 (Kühlkörper, W13), Reed-Kontakt Nr. 1 (P7, W3), Nr. 2 (Turm, W4), Kanüle Nr. 1 (gebogen, Lichtkopf), Nr. 2 (gerade, Dunkelhülse), Probe-Küvette / zweite Küvette, Hauptventil / Entlüftungsventil, helle LED / Lämpchen. Neue Teile in `WAS` ergänzen. Siehe „anleitung-bauabend“, „auskleiden-anleitung“, „bestand-bme280“.


**Tests (24.12.2026, Wunsch von J):** Prüfkarten sind eigene, gelb markierte Karten: `TESTS` in `arbeitsplan/karten.py` (l6 = Test 1 Strom-Test, z4 = Test 2 Teile-Test), oben im Bauplan und in 3D verlinkt. Kein Schritt darf wie ein anderer heißen, `daten()` bricht sonst ab. 5 V werden an J4 Pin 1 gemessen (nicht an den Beinen von U1), 12 V an J6 Pin 1, Minus an J1 −.

**Eigene Szenen statt Farbklotz (J, 25.12.2026 abends):** „Mache immer bei sowas eigene Modelle und klar wie es funktioniert. Auch für Anfänger.“ Ein Schritt darf nie nur ein eingefärbtes Teil zeigen, wenn der Text eine Handlung beschreibt. **Why:** Beim lila Klotz „Stecker mit Widerstand“ (m5) konnte J nichts erkennen. **How to apply:** Szenen stehen in `baubegleiter/vorlage/bau3d_neu.js`; in `schritte3d.py` als 5. Wert `'e:name'` (ganze Szene) oder `'+name'` (Zusatz auf dem fertigen Modell). Jede Szene hat nummerierte Bildunterschriften (`LEISTE`) und sagt, woran man „richtig“ erkennt. Karten mit `arbeitsplan/bilder_schritte/<karte>-1.webp` brauchen für jeden Schritt ein Vorschaubild 960 × 680, sonst bricht der Bau ab; nach Änderungen neu aufnehmen. Kleine Teile: Wort `gross` im 5. Wert holt die Kamera nah heran. Nach Änderungen an Karten-Modellen `bl_szenen.py` zweimal laufen lassen: normal und mit `--nur-glb --web`, die Seite nimmt `modelle_web/`. 227 Schritte.

**LED-Modul (m5), beim Zeichnen gefunden:** Die Lötflächen der LED liegen auf der Linsenseite, also erst löten, dann einlegen. Die Rinne ist nur 2,4 × 1,4 mm, darum dünne Adern aus Steckkabeln. Die Linse schaut 1,3–2 mm unten heraus, darum sitzt der Acrylstab 2–2,5 mm tiefer (m6-13); am echten Teil noch nicht geprüft.

**28.12.2026 (J: „Was genau sind hier für Teile gemeint … falls mit der PCB verbunden, zeige dies“):** Jeder Kabelschritt nennt zuerst, woher die Teile kommen. In `arbeitsplan/schritte3d.py`: `BRAUCHT` = Liste „Das brauchst du“ je Schritt (bisher l10, l11, l12), `PLATZ` = Stecker, die im Platinenfoto markiert werden (Rechtecke in `bau3d.js` `PLATINE`). `\n` im Text = neuer Absatz. Neue Schritte mit Platine immer dort eintragen.

Stand 28.12.2026 abends: 233 Schritte, online (Commit 0a53c22). Auf J Wunsch ist „Vier Schrauben kürzen“ (m6) raus, überall Senkschrauben M3 × 8 (6 Abstandsbolzen, 4 Fußplatte P8b); Kabelschellen bleiben M3 × 10. Schrittbilder `bilder_schritte/m6-<n>.webp` hängen an der Schrittnummer: beim Entfernen umbenennen. Neue Lichtsäule für 3D liegt in `arbeitsplan/eigene/D11.stl`, die Download-Datei nimmt `bauen.py` aus `Druck_Haftung_26.12.26/teile/`.

**Elektronikbox (01.01.2027, 361e5ec):** Schritt z3-6 „Alle Kabel anstecken“ zeigt alle zehn Kabel (W1b bis USB) vom Ursprung bis zum Stecker, mit Sprungknöpfen (`s.kap` in bau3d.js, für jede lange Animation nutzbar). Szene `z3Stecker()` in bau3d_neu.js in Fusion-Maßen, Modell `z3k.glb` aus `arbeitsplan/ebox_glb.py`. Speicherkarten-Modul kommt jetzt davor (z3-5).

### Bauanleitung mit 3D je Karte unter arbeitsplan/, nach J Haken mit --haken anpassen

Seit 20.12.2026 liegt unter `Messbox_13.10.26/arbeitsplan/` die Bauanleitung: 39 Karten (`karten.py`), Bilder und bewegte 3D-Modelle (`bl_szenen.py`, Blender), Seite `Anleitung.html` (`bauen.py`, offline).
Aufgeteilt auf zwei Personen (M: Platine/Kabel/3D-Druck, J: Box/Lichtkopf, danach zusammen; Listen `REIHE` in `karten.py`). Online seit 20.12. als Seite „Anleitung“ im Baubegleiter; eingebaut und gepusht vom Baubegleiter-Chat, der liest `arbeitsplan/` beim Bauen.
Kabelstopfen für das SpectroVis-USB-Kabel: `arbeitsplan/druck/stopfen.py <Kabel-Ø>` (4/4,5/5/5,5 mm liegen fertig da, Ø noch zu messen).
J hakt die Teile auf der Seite „Heute“ selbst ab, damit sicher ist, dass sie da sind.

**Why:** Er will nach dem Abhaken sofort loslegen und an einem Abend möglichst viel schaffen.
**How to apply:** Wenn er sagt, dass abgehakt ist: `python3 bauen.py --haken`, fertige Karten in `fertig.txt`, dann Plan auf echten Teilestand anpassen. Keine Haken annehmen. Passt zu „heute-teile-abhaken“.

Stand 20.12.2026 abends: alle 87 abgehakt, 69 da, 18 fehlen: P2, P2b, A6, P8a, P12, P23, P30, P31, Farbmarken, Regler R-78E5.0, 1N4148, BME280 Nr. 2, Acrylstab, Graufilter, Magnete, Watte, Lack, Temperaturfühler. Plan „M | J“ ist online (Listen HEUTE/ZEIT/DRUCKPLAN in `karten.py`). P8a und P12 werden neu gedruckt, Dateien in `Messbox_13.10.26_Versand/Fehlende_Teile_20.12.26/`.
Ohne U1 fehlt +5 V: Reed-Verriegelung und damit LED sowie Summer und microSD gehen nicht; ESP32 (USB), BME280 und Pumpe gehen. Wenn er „ESP steckt“ schreibt: Firmware von hier aufspielen (`pio run -t upload`), danach `./mb status`.

### Werkstattzeichnungen ohne Werkstoffnorm, Allgemeintoleranz, Kantennorm, Oberfläche; klassische Maßlinien statt steigender Bemaßung

Werkstoffbezeichnung wie EN AW-5754 (nur „Alu-Blech 3 mm“ / „Alu-Vierkant“), Allgemeintoleranz (ISO 2768), Werkstückkanten (ISO 13715), Oberfläche, enge Toleranzen wie ±0,05. Bemaßung: klassische Maßlinien mit Pfeilen ab linker/unterer Kante, keine steigende Bemaßung mit Ursprung 0.

**Why:** J findet diese Angaben zu einschränkend und verwirrend; die Werkstatt fertigt für uns als Gefallen. Die steigende Bemaßung fand er zu verwirrend zum Versenden.

**How to apply:** Schriftfeld nur Benennung, Teil-Nr., Stückzahl, Rohmaß, Maßstab, Gezeichnet, Projekt. Generator: `Messbox_13.10.26/werkstatt/quelle/zeichnungen_werkstatt.py`; Ausgabe `werkstatt/Werkstatt_Alu-Teile_Messbox.pdf`.

## Drucker

### J und M drucken mit einem Bambu Lab P3C (7 Köpfe) auf der Werksplatte Textured PEI, nicht mit X1C/A1 mini

Seit 20.12.2026 sagt J: „Wir drucken mit P3C und der Standard-Werksdruckplatte“ = Bambu Lab P3C (Werkzeugwechsler, 7 × 0,4-Düsen), Textured PEI Plate (55 °C, kein Klebestift). Die Druckdateien auf der Baubegleiter-Seite sind noch für X1C/A1 mini.

Bambu Studio am 20.12. auf 2.9.2.65 aktualisiert (vorher 02.08 ohne P3C-Profil; alte App liegt im Scratchpad). P3C hat kein „0.16mm Optimal“, Basis ist „0.16mm Standard @BBL P3C“ (Geschwindigkeits-Listen mit 3 Einträgen).
Deckel A06 (Magnete 6 × 2) für P3C: `Testreihe_Oktober_2026/Druck_P3C/2_P3C_Deckel_A06_Magnete_6x2_TexturedPEI_fertig.3mf` per CLI gesliced und mit „bambu-cli-einstellungen“ gepatcht. J will ihn lichtdicht, fest und beständig, aber bei 3 mm Dicke (nicht dicker, entschieden 20.12.): 0.20mm Standard @BBL P3C, 100 % Füllung (zig-zag), 5 Wände, Düse 230 °C (erste Schicht 220), schwarzes PLA, 115 g, ~2 h. Stick-Datei: `Druck_P3C/Deckel_A06_P3C_schwarz.gcode.3mf` (J druckt per USB-Stick, nicht über Netzwerk verbinden).
Falle: Machine-Profile haben `include`-Vorlagen (Start-/End-G-Code) – beim Auflösen fürs CLI mitladen, sonst landet ein falscher Start-G-Code in der Datei. P3C in BambuStudio.conf `models` eingetragen; fehlte er, fiel die GUI auf A1 0.2 zurück und überschrieb beim Beenden die geöffnete 3MF.
Der P3C ist in Bambu Studio auf diesem Mac nicht verbunden („Kein Drucker“).

**Why:** Druckdateien für X1C/A1 mini passen nicht zum Drucker, der wirklich benutzt wird.
**How to apply:** Neue Druckdateien für den P3C mit Textured PEI erzeugen; vor Änderungen an den Seiten-Druckdateien mit J und dem Messbox-Chat klären.

**25.12.2026, 15:35 – Fehldruck einer Platte mit 5 Teilen (Prüfrahmen, P8a, P12, P30, P31):** J Projekt hatte Glätten „alle massiven Flächen“ (149 Schichten, 222 min, ab Schicht 1), Naht zufällig (weiße Punkte in der Vorschau), nur 2 Wände. Wahrscheinliche Ursache, nicht bewiesen (kein Foto vom Fehldruck). Repariert: kein Glätten, Naht ausgerichtet, 4 Wände; Stick-Dateien in `Druck_P3C/Repariert_25.12.26/`: 1 = P7 neu + P12 + P30 + P31 (2 h 57), 2 = dazu P8a (4 h 21).
Technik: In Bambu Studio gehen im Hintergrund Auswahllisten und der Sichern-Dialog nicht, Zurücksetz-Pfeile schon. Zwischenkopie des offenen Projekts liegt in `$TMPDIR/bamboo_model/<Tag>/`; die Objekt-Dateien darin sind einzeln gezippt. CLI braucht absoluten `--outputdir` und `enable_prime_tower` 0.

**25.12., abends:** Alle noch fehlenden Teile sind als P3C-Dateien auf der Seite (Karten d2, m8): P3C_1 bis P3C_6. Skript `Messbox_13.10.26/druck_p3c_rest.py`, Projektdateien in `Druck_P3C/Rest_25.12.26/`. Bewusst 0,20 mm für P2/P2b (5 h 17 statt 10 h 50), kein Glätten. Die Seite `#druck` hat weiter X1C/A1-mini-Dateien, mit Hinweis.

**26.12.2026, abends – Fehldruck P2 + P23 war auf einem Bambu Lab H2C** (J: „Das war mit dem H2C und sowas hatten wir öfter“, Bett auf dem Foto 330 × 320 × 325; seine Datei `~/Downloads/4_X1C_Modulfach_danach_fertig.3mf` ist auf H2C gestellt). Ecke von P2 löste sich trotz 10 mm Brim (Abstand 0,1; Platte 55 °C), Oberfläche danach rau, auch Spaghetti. Verbesserte Projektdatei: `Druck_H2C/H2C_P2_Modulfach_P23_Heber_bessere_Haftung.3mf` (65 °C, Brim-Abstand 0, Lüfter erste 3 Schichten aus, dann 30–60 %, Zusatzlüfter 0, erste Schicht langsamer), Skript `Druck_H2C/haftung_h2c.py`. Ergebnis noch offen.
**Geklärt am 26.12.:** J nutzt P3C, H2C, X1C oder A1 minis, je nachdem. Neue Dateien für alle vier mit besserer Haftung: `Druck_Haftung_26.12.26/<Drucker>/` (Projekt .3mf, dazu `USB-Stick/*.gcode.3mf`), Skript `druck_haftung.py`. P2+P23 nur H2C (mit Rand 268 mm lang); A6 und P2b am besten H2C, geht auch P3C/X1C, nicht A1 mini; P7, P12+P30, P25+P8b, P8a überall. P31 bewusst nicht dabei (wartet auf BME280 Nr. 2). Noch NICHT auf der Seite (dort liegen die alten P3C_1 bis P3C_6 mit 55 °C), J gefragt. Ob die Haftung reicht, ist noch nicht durch einen Druck bestätigt.

**27.12.2026:** Bambu-Meldung „infill pattern … Gyroid … vibration“ war berechtigt (P3C 20 000 mm/s²). `druck_haftung.py` setzt bei Gyroid/Honeycomb jetzt `sparse_infill_acceleration` 4000; P3C-Dateien P25+P8b (1 h 28), P2b, P8a neu geslict. H2C-, X1C- und A1-mini-Dateien mit Gyroid sind noch alt: vor dem Druck neu bauen. Bambu-Meldungen nicht als „ignorieren“ abtun, erst prüfen.

**01.01.2027:** Slot 7 am P3C trägt ein 0,4-TPU-Hotend und nimmt kein PLA. Mehrfarbdrucke nur mit Slot 1 bis 6 planen.

### Bambu Studio übernimmt per CLI geslicte Einstellungen nur, wenn different_settings_to_system in der 3MF gefüllt ist

Mit der Bambu-CLI geslicte 3MF (`--load-settings … --export-3mf`) haben in `Metadata/project_settings.config` ein leeres `different_settings_to_system` (['', '', '']). Die GUI lädt dann beim Öffnen das unveränderte System-Profil und wirft alle eigenen Werte weg (so am 05.12.2026 passiert).
Lösung (05.12.2026, getestet): nach dem Export die Liste der geänderten Prozess-Schlüssel als ein String mit `;` in den ersten Eintrag schreiben und die 3MF neu packen. Dann zeigt die GUI „* 0.16mm Optimal …“ mit den eigenen Werten. Skript: Scratchpad `km/patch.py` (Vorlage für Kammerteile_05.12.26).

**How to apply:** Druckdateien für J immer so patchen und mit `open -n -a BambuStudio datei.3mf` stichprobenartig prüfen. J will Druckdateien „fertig eingestellt“ (Bügeln, Naht hinten, Brim), Teile nicht schräg auf die Platte drehen.

**29.12.2026, Druckplatte fest vorgeben:** Ohne `<metadata key="bed_type" value="Textured PEI Plate"/>` je Platte in `Metadata/model_settings.config` nimmt die GUI beim erneuten Slicen die zuletzt für den Drucker benutzte Platte (X1C: Cool Plate, 35 °C statt 65 °C). Behebt `Modellhaus_Photovoltaik/Druck/bett.py`. Prüfen: `M190 S…` in `$TMPDIR/bamboo_model/<Tag>/*#PID#*/Metadata/.PID.0.gcode` (das, was J in der GUI geslict hat).

### J nennt vor jedem Druck den Drucker, danach mache ich Druckplatte, Datei und Einstellungen genau dafür

J am 26.12.2026: „Ich würde immer vorher sagen welchen drucker wir jetzt verwenden und dann machst du mir die Druckplatte, dateien und einstellungen für den jeweiligen Drucker.“

**Why:** Sie wechseln zwischen P3C, H2C, X1C und A1 minis; Dateien für den falschen Drucker und schwache Haftung haben Fehldrucke gebracht.
**How to apply:** Nicht auf Vorrat für alle Drucker bauen. Nennt er Drucker (und Teile), dann eine Platte dafür anordnen, slicen, prüfen (Rand, Bettkante, 65 °C) und mit kurzer Anleitung geben. Fehlt der Drucker, kurz danach fragen. Skript: `Druck_Haftung_26.12.26/druck_haftung.py`. Vorher prüfen, ob ein Teil noch gesperrt ist (P31 wartet auf BME280 Nr. 2, P8a auf den Acrylstab, A6 auf die P7-Probe, P32 auf H Maße). Siehe „drucker-p3c“, „bambu-cli-einstellungen“.

**28.12.2026, Druckrunde mit P3C, X1C, H2C (Platten nacheinander, P3C zuerst):** Schon gedruckt: A6 (angeschraubt), P32, P8b, P12, P30 (Foto 27.12., Pumpe passt), P31 alte Fassung. Plan: P3C = Fachdeckel P2b (1 h 15, 47 g; Datei in Bambu Studio geöffnet und geslict), X1C = P7 neu (Stifte brachen ab) und Kabelstopfen k8 (Kabel 4,7 mm, Datei noch anpassen), H2C = P2 + P23 (etwa 5 h, Datei wegen Gyroid neu bauen, jemand muss da sein). Klappe P25 vom 27.12.: Ergebnis unbekannt. P8a wartet auf den Acrylstab, P31 auf BME280 Nr. 2. karten.py lokal berichtigt, Seite noch nicht neu gebaut oder gepusht.

**28.12.2026, Stand:** J will „alles außer die sachen wo die messbox draufsteht“ (von mir verstanden als P2, P23, P2b später) und P7 „erst später mit neuen besseren maßen“. Übrig bleibt der Kabelstopfen: `Druck_Haftung_26.12.26/P3C/P3C_Kabelstopfen.3mf`, 16 min, 5 g, Bohrung 5,0 für Kabel 4,7, Quelle `teile/stopfen.py`, Skript-Teil `k8`. In Bambu Studio geöffnet, ob gestartet unbekannt. Klappe P25 vom 27.12. unsauber (Fotos 28.12.: lose Fäden an der 1-mm-Stufe außen am Fenster, weil ohne Stütze gedruckt). Neu: `P3C/P3C_Klappe_P25_sauber.3mf`, 1 h 04, 25 g, Stütze mit dichter Oberfläche unter der Stufe, Außenkante 45°-Fase statt Rundung, Skript-Teil `P25s`, Quelle `teile/klappe_p25.py`. P3C_Klappe_P25_Fussplatte_P8b nicht mehr für P25 nehmen. Ergebnis offen.
**Merken:** J achtet auf eine saubere Sichtseite. Vor jeder Druckdatei Überhänge an der Unterseite prüfen (Stufen, Senkungen) und Stützen einschalten.
**28.12.2026:** Klappe P25 (sauber) und Kabelstopfen liegen auf J Wunsch auf EINER Platte: `P3C/P3C_Klappe_P25_und_Kabelstopfen.3mf`, 1 h 14, 29 g, Skript-Teil `P25k8`; die Einzeldateien davon gibt es nicht mehr.

**30.12.2026:** J will die Farbe immer im Dateinamen, und nur Farben, die er auf den Rollenfotos hat.
H2C-Falle: per CLI geslicte Dateien mit linker Düse zeigt Bambu nach dem Öffnen als „Rechte Düse“ (Druckcode ist trotzdem links: M104 T1, G151 P1). Lösung: in Bambu selbst neu gruppieren, slicen und exportieren; Wände so gemacht: Druck/H2C/Aus_Bambu/…6h45. ladung_30_12.py würde sie wieder durch die CLI-Datei ersetzen.
30.12.: J druckt am H2C ganz normal über AMS Slot 3 (rechte Düse), NICHT externe linke Düse. In Bambu: Filament 2 und 3 anlegen, Objekt markieren, Taste 3, Gruppierung nach rechts ziehen, slicen, exportieren → T2/M620 S2A. Aktuelle Wände: LADUNG_30.12/1_H2C_WEISS_AMS-Slot3_Haus-Waende-ohne-Giebel_6h45.gcode.3mf

## Modellhaus mit Solarzelle

### 

Arbeit). Erster Stand 29.12.2026: Ordner `02_Messbox/Modellhaus_Photovoltaik/` (haus.py baut alles, pruefen.py prüft und legt STL in Drucklage ab), Fusion-Cloud AI-Photoguard / „Modellhaus Photovoltaik“. 33 Teile, Verbraucher = Fernseher mit 5-mm-LED, Bild erscheint nur bei Licht.
**Why:** Anschauung, kein Forschungsteil; ein Silizium-Modul hat keinen Farbstoff, das muss am Schild und Foto stehen.
**How to apply:** Modul erst kaufen und messen, dann MOD_L/MOD_B in haus.py (jetzt 124 × 64) anpassen. Noch nichts gedruckt; Messbox-Teile haben Vorrang.

**29.12.2026, zweiter Stand:** 34 Teile. Dach ist eine abnehmbare Haube (Giebel, Dachboden, Dachflächen verklebt), Wände lassen sich von der Grundplatte heben. J druckt es nur mit P3C oder H2C: `Druck/druck_haus.py` baut 9 Platten je Drucker (eine Farbe je Platte, 256 × 256), `--allow-rotations=0` gegen schräge Teile. Zwei Farben per Bambu-CLI stürzen ab (SIGSEGV in FilamentGroup), Schild deshalb einfarbig, Wechsel auf Schwarz bei 2,2 mm in der GUI. Platte 1 (Bildschirm) zuerst testen, Platte 4 (Dach) erst nach dem Messen des Moduls.

**29.12.2026 abends, dritter Stand:** Da sind drei Module sol-expert SM330 (33 × 65 mm, 0,5 V, 330 mA, Schraubanschlüsse 5 mm vom Rand) und ein Solarmotor mit Propeller. In Reihe 1,5 V: reicht für den Motor, nicht für die LED (Step-up nötig). Dach hat Feld für drei Module, Propeller steht als freistehender Ventilator (Käfig + Fuß) daneben, weil Ø etwa 100 nicht ins Haus passt. MOTOR_D 24 und PROP_D 100 nur aus dem Foto geschätzt, Platte 10 erst nach dem Messen drucken. Farben: Wände weiß, Dach rot, Garten grün, Holz braun, Fenster/Ventilator grau, Tür blau; Plan in PLAN_Farben_und_Ablauf.md. Material der Rollen nicht geprüft.

**29.12.2026, Druckverteilung:** J wollte Dateien für drei A1 mini und den X1C (P3C und H2C erst ab 30.12. frei). Von mir als Haus-Platten verstanden: A1 mini 4a/4b rot, 1/5 weiß, 6a/6b braun, 8 blau; X1C 2 grün, 3 weiß. Tabelle in PLAN_Farben_und_Ablauf.md. 7, 9 danach auf P3C/H2C, 10 wartet auf Maße. Ob gestartet, unbekannt.

**29.12.2026, spät:** J will die Dateien in EINEM Ordner mit eindeutigem Namen (Drucker, Farbe, Reihenfolge, Teil, Dauer): `Druck/ALLE_ZUM_DRUCKEN/`, gebaut von `Druck/ordner.py`. Haftung verstärkt (Rand 5 bis 8 mm, Spalt 0, Dach 0,05), Stützen nur in den Wandöffnungen als eigene Körper (`stuetzen()` in druck_haus.py; die automatischen füllten die ganzen Außenseiten). J wollte dann starten.

**29.12.2026, 22:15:** J will eine schöne Oberfläche: `SCHOEN`-Werte in druck_haus.py (Außenwand 50, Deckfläche 60 mm/s, monotonicline). Bambu meldete schwebende Blätter an der Zimmerpflanze; repariert (Kegel darunter) in STL und haus.py, aber **Fusion-Datei noch nicht neu gebaut** (dort war ein Befehlsfenster offen). `fusion/inseln.py` sucht schwebende Stellen, Bambu-Warnungen stehen nur in result.json. Wände: Warnung „floating cantilever“ kommt nur vom gewollten 0,2-mm-Spalt der Stützen. Kappe P11 gehört nicht in den Haus-Druck („soll nicht auf gemacht werden“).

**29.12.2026, 22:30:** Druck läuft (Dach vorne rot, Innen weiß, Boden braun, Garten grün). Eigene Webseite `haus.html` gebaut (19 Schritte 3D, Schaltplan, Batterie-Notfall mit Schalter Sonne/Aus/Batterie und 1 × AA): Vorlagen `baubegleiter/vorlage/haus.{html,js,css}`, Modell/Bilder `baubegleiter/haus/`, Quelle `Modellhaus_Photovoltaik/web/glb.py`, Testhelfer `werkzeug/_haus.js` (nie committen). Online seit 29.12. (Commit 63991a6). Wände mit Schalterloch (Platte `3s:X1C`) liegen in ALLE_ZUM_DRUCKEN. daten.json/daten.js mit fremden Maßänderungen (Gerätetiefe 86,27) bewusst nicht mit hochgeladen. J nach Maßen gefragt: Schraube zur Oberkante (3 bis 8 passt), Schraubenabstand (11 bis 19 passt), Moduldicke, Schraubenhöhe, Motor, Propeller.

**Modul gemessen (29.12.2026, Fotos):** Dicke 2,96; Gesamthöhe mit Schrauben 8,37 (Schraube steht 5,4 vor); Oberkante bis ferner Schraubenrand 7,34–7,43; beide Schrauben außen–außen 17,86 (Mitte–Mitte rund 13,8). Passt in die Dachschlitze (1,4 bis 10,6 mm ab Oberkante), rotes Dach läuft weiter. Offen nur noch Motor (Durchmesser, Länge) und Propeller.

**X1C-Platten (29.12. abends):** Garten und Wände lagen zu nah am Plattenrand (8 bis 11 mm); mit `Druck/x1c_mitte.py` neu gelegt (rund 20 mm) und auf J Wunsch für „Cool Plate“ (35 °C, Klebestift) gesliced. Druck_haus.py würde das wieder überschreiben.

Step-up 0,9–5 V auf 5 V (7205001), Kippschalter EIN-AUS-EIN M6 (9221351), Batteriefach 1×AA mit Kabel (3100117, 58,5 × 16,5 × 13,5), Camelion LR6 2er, dazu LED 5 mm warmweiß matt (1030351), 220 Ω (3201135).

Noch unklar, ob daheim: AA-Batterie, LED 5 mm warmweiß, 220 Ω, Klebeband, Sekundenkleber. Offen: Maße Motor und Propeller für Platte 10.

**Hausanleitung neu (30.12.2026, 28 Schritte, vier Teile):** Technik wird zuerst auf dem Tisch gelötet und getestet (Schritte 3–13), dann ins Haus gesetzt. Ein Weg mit Batterie und Schalter, keine Variante ohne. Feste Kabelnummern 1–14 (Liste `KA` in haus.js), alle schwarzen Kabel treffen sich an einem „Minus-Punkt“. Genaue Technikmodelle in `vorlage/haus_teile.js`, Ablauf in `vorlage/haus.js` (jetzt direkt dort ändern), Vorschaubilder s-1…s-28. Annahmen: Litze 0,14–0,25 mm², Schlauch 2,5/3,5/5 mm, passende Stiftleiste zum JST-Stecker, Beschriftung VI/−/VO am Wandler. Hochladen nur nach J Ja; daten.json, daten.js und die docx dabei weglassen.

**30.12.2026, Druckrunde für P3C, H2C, X1C und vier A1 mini:** Alle Dateien (Haus und Messbox) in `Modellhaus_Photovoltaik/Druck/LADUNG_30.12/`, gebaut mit `Druck/ladung_30_12.py`; Name = Runde_Drucker_FARBE_Teil_Dauer (J will die Farbe immer im Dateinamen, passend zu seinen Rollenfotos vom 29.12.). H2C weiß Wände, P3C weiß/schwarz Schild, X1C grau Fenster (Cool Plate; auf J Wunsch um 9:35 getauscht), minis: rot Dach hinten, schwarz Klappe P25 + Stopfen dann P14, braun Dachträger dann weiß P11, dunkelblau Tür. Zwei Farben per CLI: `Druck/schild_zweifarbig.py <ordner> X1C|P3C` (custom_gcode_per_layer.xml); beim P3C muss `extruder_nozzle_stats` ['Standard#7'] im Projekt stehen, sonst „no valid nozzle“; in Bambu Studio geprüft, H2C ungelöst. Gestartet: noch unbekannt. Es fehlt nur noch Platte 10 (Ventilator, wartet auf Motor-/Propellermaße).
**30.12., Wände:** Eigene Stützen (0,2 mm Luft) lösen in Bambu „Fliegender Träger“ aus, J druckt so nicht. Gilt jetzt: Platte `3b:H2C` (druck_haus.py) mit Bambu-Stützen, ohne Warnung, alle Öffnungen abgestützt (5 h 06, 137 g). Bambu-Warnungen immer beheben, nie als „gewollt“ stehen lassen. Schwarze Klappe P25 + Stopfen hat J schon gedruckt ; auch die neue Kappe P11 ist schon gedruckt (J, 30.12., Test unbekannt), P14 unklar.
**30.12., P3C-Plätze:** Weiß Slot 3, Schwarz Slot 4 (J, berichtigt); in `schild_zweifarbig.py` fest eingebaut (T2/T3). Weiße Innenplatte 5a druckt er auf mini Nr. 2 neu, Grund unbekannt.
**30.12., Schild:** Schrift jetzt eigenes Teil in Schwarz (nicht mehr Farbwechsel nach Höhe), weil „Vorbereiten“ den Höhenwechsel nicht zeigt und J es für falsch hielt. Mehrfarbig immer mit eigenen Teilen je Farbe bauen.
**30.12., H2C-Wände mit ReForm rPLA (Papprolle, extern):** Platte `3r:H2C`, 215/220 °C, Platte 60 °C, höchstens 80 mm/s und 10 mm³/s, 7 h 11, 135 g; liegt in LADUNG_30.12. Ergebnis offen.
Externe Rolle hängt am H2C an der LINKEN Düse (J): `Druck/h2c_linke_duese.py` setzt filament_map 1 + Modus Manual (1 = links/T1, 2 = rechts/T0), sonst steht dort „Automatisch“.
Dann auf J Wunsch: Giebel einzeln auf dem P3C (`giebel_p3c.py`, Weiß Slot 3, 16 g; nicht X1C), Wände ohne Giebel später auf dem H2C (`3w:H2C`, 6 h 20, 121 g rPLA).
`Druck/Ultimaker2plus/um2plus.py <stl> <gcode>` slict per CuraEngine mit Originalprofil; Wände ohne Giebel 10 h 04, 117 g (bessere Stützen, Sperre an den Löchern: 3. Argument Stuetzsperre_Loecher.stl), UltiGCode für SD-Karte, Kopie in LADUNG_30.12. J druckt dort mit rPLA in 2,85 mm (so bestätigt), Material am Drucker: PLA. Noch nicht gedruckt.
Auf Karte „3D“ kopiert als UM2_Haus-Waende_WEISS_rPLA_10h04.gcode; alte UM2-Datei dort hat denselben Kopf (UltiGCode, Düse 0,4). Cura am 30.12. eingerichtet (Hinweis mit J Ja bestätigt), Datei darin geöffnet und in Ordnung. Cura erst mit eingerichtetem Drucker Dateien geben, sonst hängt der G-Code-Leser bis zum Neustart.
30.12.: Ultimaker aufgegeben (haftet nicht, Düse verstopft); J will ihn nicht mehr nutzen, nicht mehr vorschlagen. Wände weiter auf dem H2C mit NORMALEM weißem PLA (J: kein rPLA): Datei 1_H2C_WEISS_PLA…, 0,16 mm, 6 h 44, Stützen snug + Zickzack 45° (Platte 3p in druck_haus.py, dann stuetzsperre.py -66 -40 44 64 -30 -12, dann h2c_linke_duese.py).

**31.12.2026, neuer Schritt 1 „Alles zusammenholen“ (jetzt 29 Schritte):** Animation mit 70 Einträgen zum Abhaken (Druckteile, Technik, Kabel, Kleber, Werkzeug), Quelle `baubegleiter/vorlage/haus_holen.js` (eine Liste `G` für Bild und Abhakliste). Vorschaubilder um eins verschoben (s-1…s-29). Litze auf je 1 m rot/schwarz und 15 cm blau erhöht, weil die alten 85 cm schwarz zu wenig waren (nötig 88). Online seit 31.12. (71425f2).
**31.12.2026, danach auf J Wunsch geteilt (30 Schritte):** Schritt 1 zeigt alle Teile ganz auf dem Tisch, Schritt 2 „Teile in Sets erkennen“ zeigt 11 Sets einzeln mit Namen und Abhakliste. Online seit 31.12. (6d6745e).
**31.12.2026, 16 Uhr:** Dachträger, Esstisch und 3 Hocker (braun) sind laut J wohl noch nicht gedruckt. Platte `6c:A1mini` gebaut (37 min, 7 g): `LADUNG_30.12/NEU_A1mini_BRAUN_…`. Ob gedruckt, offen; ob der Couchtisch da ist, unbekannt.

**31.12.2026, 16:25:** J druckt Braun auf dem A1 mini mit rPLA. Platte `6r:A1mini` (Werte wie `3r`: 215/220 °C, Platte 60 °C, höchstens 80 mm/s, 10 mm³/s; 40 min, 7 g), Datei `LADUNG_30.12/NEU_A1mini_BRAUN-rPLA_…_0h40`. Die Fassung `NEU_A1mini_BRAUN_…_0h37` ist für normales PLA, nicht nehmen. Druck offen.
**31.12.2026, Kleben:** 12 Bauschritte zeigen jetzt Kleber-Animation und Klebetext, online. Quelle `baubegleiter/vorlage/haus_kleben.js` (Klebestellen aus echten Berührflächen, während des Klebens hält die Animation an). Regel: Sekundenkleber für Druckteile, doppelseitiges Klebeband für Medienwand, Batteriehalter, Wandler und PV-Module; kein Kleber an Wände, fertiges Dach, Bildschirm, Motor.

**01.01.2027:** J will den Bildschirm-Rahmen neu in SCHWARZ (statt grau, Platte 7) auf dem P3C: `Druck/rahmen_p3c.py`, Datei `LADUNG_30.12/NEU_P3C_SCHWARZ-Slot4_Haus-Bildschirm-Rahmen_0h13` (1,4 g, Vorderseite auf der Platte). Druck offen; Farbe in haus.html, Plan-Datei und Fusion nur mit seinem Ja auf Schwarz ändern.

**01.01.2027, Fernsehwand bunt:** J fragte nach Dauer mit mehr Details in mehreren Farben auf dem P3C: erst 2 h 15 (0,2 mm), auf seinen Wunsch feiner: 0,12 mm, 3 h 59, 47 g, 343 Kopfwechsel, Schranktüren statt Lamellen oben. `Druck/fernsehwand_bunt.py` (Modell, CadQuery) + `fernsehwand_p3c.py` (7 Farben, 7 Köpfe: 1 braun, 2 rot, 3 weiß, 4 schwarz, 5 blau, 6 grün, 7 grau), Datei `LADUNG_30.12/NEU_P3C_7-FARBEN_…FEIN…_3h59`. Ersetzt Teil 19 und 21; Rückwand 20, Bildschirm 22 und LED passen weiter. Druckt mit der Vorderseite oben. Belegung der Plätze 1, 2, 5, 6, 7 ist nur mein Vorschlag. Ob er es druckt, offen.

**Optimiert (gleicher Tag):** getrennt in `NEU_P3C_7-FARBEN-Blau-TRANSPARENT-Slot5_Haus-Fernsehwand-FEIN_3h13` (0,2 mm bis Höhe 11,4, darüber 0,12; 44 g, 268 Wechsel) und `NEU_P3C_SCHWARZ-GRAU-ROT_Haus-Bildschirm-Rahmen-FEIN_0h19` (2 g); `fernsehwand_p3c.py <ordner> wand|rahmen`. Die 3h59-Datei ist ersetzt. Merke: Auf dem P3C kostet vor allem jeder Farbwechsel Zeit (grob 45 s je Wechsel samt Turm); Schichthöhe abschnittsweise über `Metadata/layer_config_ranges.xml` klappt per CLI.

**P3C-Slots für die Fernsehwand (01.01.2027, gilt statt der Liste oben):** 1 Grün, 2 Rot, 3 Weiß, 4 Schwarz, 5 Blau, 6 Braun (Werte auch für rPLA passend), 7 Grau. Auf dem Foto steckten 1 Grün, 2 Gelb, 3 Weiß, 4 Schwarz, 5 Orange, 6/7 leer; J legt den Rest passend ein. Er will meine Farben behalten, nicht auf seine Rollen umfärben.

**Slot 5 = Bambu PLA Translucent blau** (J Foto 01.01.2027, 200–240 °C, dunkel): weißer Kern in Vase, Globus, blauen Büchern und hinter dem Bild, sonst wirkt es fast schwarz. Kostet keine zusätzlichen Farbwechsel, weil Weiß in den Schichten sowieso vorkommt. Ergebnis offen.

**Endstand Fernsehwand (01.01.2027, 17:25, nach Foto der Rollen):** Slots 1 Grün, 2 Rot, 3 Weiß, 4 Schwarz, 5 Blau transparent, 6 Braun; Slot 7 hat ein TPU-Hotend und bleibt leer. Gültig: `LADUNG_30.12/J1_P3C_Bildschirm-Rahmen_0h19` und `J2_P3C_Fernsehwand_6-Farben_3h04` (Namen mit J auf J Wunsch), beide auf dem Stick „NO NAME“. Dateien mit `1_NEU_P3C`/`2_NEU_P3C` sind veraltet (Rot/Braun vertauscht). Druck offen.

**01.01.2027, letzter Stand Fernsehwand:** J will kein Braun, nur Slot 1 bis 5 (1 Grün, 2 Rot, 3 Weiß, 4 Schwarz, 5 Blau transparent). Gültig: `J2_P3C_Fernsehwand_5-Farben_3h01` (Türen/Schubladen schwarz mit weißen Griffen, Regalrückwand weiß); `J1_…Rahmen_0h19` unverändert. `J2_…6-Farben_3h04` ist überholt und überall gelöscht; J1 und die neue J2 liegen auf dem Stick.

**01.01.2027, 17:50, gültiges Design der Fernsehwand:** komplett ohne Braun (J), fünf Farben Slot 1 bis 5, detailreich: Zierlinien, Stereoanlage, Solarbild (Sonne, Modul, Pflanze), blaue Streifentapete, schwarze Bücherfächer. `J2_P3C_Fernsehwand_DETAILS_3h14` (41 g, 243 Wechsel), aus `fernsehwand_bunt.py`; `J1_…Rahmen_0h19` unverändert. `J2_…5-Farben_3h01` ist überholt, liegt evtl. noch auf dem Stick. Holz-Variante `fernsehwand_holz.py` verworfen.

**01.01.2027, abends, GILT:** J lässt die Fernsehwand weiß „so wie es davor war“: die vorhandene weiße Wand (Teil 19) bleibt, bunte Wand J2 wird NICHT gedruckt (Datei nur aufgehoben). Anlass: Braun (Slot 6) hat den P3C verstopft; ob er wieder frei ist, offen. Schwarzer Rahmen J1: ob er ihn noch will, offen.

**01.01.2027, abends, Technik geht:** Im Haus laufen Batterie- und PV-Betrieb (Schritt 29). Bei schwachem Licht 0,9 V, mit Lampe 1,5 V am offenen Dachstecker und trotzdem kein Lauf; erst mit „extrem starker Lampe“ geht es. Ursache also zu wenig Strom, Verkabelung in Ordnung. **How to apply:** Für den Stand eine starke Lampe oder Sonne einplanen, Batterie als Ersatz; Lampentyp und Watt noch unbekannt. Dach ist PLA, Lampe nicht dauerhaft nah dran.

**01.01.2027, Ventilator neu entworfen:** Motor gemessen Ø 24,12 × 12,40, Propeller etwa Ø 96 (J). Neuer Entwurf in `Modellhaus_Photovoltaik/Ventilator/` (`ventilator.py`, `plan.py`, `bild.py`, STL V1 Gehäuse weiß, V2 Schutzgitter gelb als Sonne, V3 Fuß weiß; Plan_Ventilator.pdf). „Das Design ist das A und O, er muss fresh aussehen“ (J). Ersetzt den groben Entwurf 35/36 (Platte 10, nicht drucken). Noch zu messen: Motorvorderseite bis Propellerspitze (höchstens 15). Offen: sein Ja zum Design, Drucker, danach Druckdatei; Fusion, haus.html und Plan-Datei noch alt.

**01.01.2027, Solarflugzeug statt Tischventilator:** J: „Es soll irgendwas cooles sein“ (Windanlage, Drohne o. ä.), P3C, bis zu drei Farben. Entwurf `Modellhaus_Photovoltaik/Solarflugzeug/` (`flugzeug.py`, `druck_p3c.py <ordner> fluegel|rumpf|wolke`, `plan.py`, `bild.py`): Motor mit Propeller in der Nase, Flügel mit blauen Solarfeldern, steht schräg auf einer Wolke mit Schild „Verbraucher“. Slots 2 Rot, 3 Weiß, 5 Blau transparent. Druckdateien `P3C/J_Flugzeug_1_…1h35`, `_2_…2h52`, `_3_…2h43`. Windrad verworfen, weil es Strom erzeugt statt verbraucht. Offen: J Ja, Druck, danach Fusion/haus.html (Schritte „Ventilator zusammenbauen“, „Motor anschließen“). Tischventilator in `Ventilator/` ist nicht mehr gefragt, `flugzeug.py` nutzt daraus aber `ventilator.py`.

**01.01.2027, Flugzeug angepasst (gilt):** keine Solarfelder auf den Flügeln, Blau nur als durchsichtige Kanzel (J). Flügel weiß mit roten Streifen, Startnummer 27 und Sonne; Easter Egg: weißer Hase auf rotem Sitz in der hohlen Kanzel (Wand 0,9). Druckdateien jetzt `P3C/J_Flugzeug_1_Fluegel-Kanzel_…1h32`, `_2_Rumpf-Sitz_…3h00`, `_3_Wolke-Hase_…2h45`, noch nicht auf dem Stick, Druck offen.

**01.01.2027, Flugzeug auf EINER Platte (J Wunsch, gilt):** `P3C/J_Flugzeug_ALLES_ROT-WEISS-BLAU_6h06` (0,2 mm, 119 g mit Turm, 429 Wechsel), in Bambu Studio geöffnet, noch nicht auf dem Stick. Drei Einzelplatten (0,16 mm, zusammen 7 h 17) als Ersatz aufgehoben.

**01.01.2027, Flugzeug, letzter Stand (gilt):** Schrift „Verbraucher“ am Sockel und der Sitz schwarz aus Slot 6 (J; 27 und Streifen bleiben rot). Slots 2 Rot, 3 Weiß, 5 Blau transparent, 6 Schwarz. Datei `P3C/J_Flugzeug_ALLES_ROT-WEISS-BLAU-SCHWARZ_6h14` ersetzt die 6h06; die drei Einzelplatten haben noch Rot statt Schwarz. Slot 6 war am 01.01. mit Braun verstopft.

**01.01.2027, Druck ohne Aufsicht (gilt, ersetzt 6h14):** `P3C/J_Flugzeug_ALLES_SICHER_ROT-WEISS-BLAU-SCHWARZ_6h48`. Rand 7 mm ohne Spalt, 18 mm Abstand zum Plattenrand, erste Schicht 15 mm/s, schwache Baumstützen nur in der Kanzel (Enforcer im 3mf: `subtype="support_enforcer"`, `tree(manual)`). Merke: Automatik setzt 66 mm hohe dünne Bäume neben den Rumpf, das ist ohne Aufsicht riskanter als ohne Stützen.

**02.01.2027, Flugzeug-Anleitung:** J will sie auf der Modellhaus-Seite samt Anschluss. Selbst eingebaut (Baubegleiter-Chat überlässt diesem Chat `vorlage/haus*` und `baubegleiter/haus/`), online seit 02.01.2027 (7706622), jetzt 32 Schritte, Flugzeug = Schritte 27 bis 30. Quellen: `vorlage/haus.js`, `haus_kleben.js`, `haus_holen.js`, 3D aus `Solarflugzeug/web/glb.py` nach `baubegleiter/haus/flugzeug.glb`. Motorkabel laut Foto etwa 13 cm, Weg bis hinten aus der Wolke 15 cm: je 10 cm Litze anlöten, bevor der Motor hineinkommt. Flugzeug steht rechts neben dem Haus, Kabel 9/10 (35 cm) reichen mit 7 bzw. 4 cm Reserve. Kabellänge nachmessen, Druck und Passung offen.
