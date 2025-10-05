# 📖 Benutzerhandbuch - Lions Club Lauf Adventskalender 2025

## 🎯 Übersicht

Diese Anwendung hilft Ihnen, die Preise für den Lions Club Lauf Adventskalender 2025 intelligent auf 24 Tage zu verteilen und zu verwalten.

## 🚀 Erste Schritte

### 1. Excel-Datei vorbereiten

Ihre Excel-Datei muss folgende Struktur haben:

| Spalte | Inhalt | Beispiel |
|--------|--------|----------|
| A | Firma/Sponsor | "Bäckerei Müller" |
| B | Anzahl | 5 |
| C | Wert (in €) | 20 |
| E | Bezeichnung | "Gutschein" |

**Wichtig:** Die Spalten müssen genau in dieser Reihenfolge sein (A, B, C, E).

### 2. Excel-Datei importieren

1. Öffnen Sie die Anwendung
2. Klicken Sie auf das große Upload-Feld
3. Wählen Sie Ihre Excel-Datei aus
4. Die Datei wird automatisch importiert und validiert

**Was passiert beim Import?**
- Jeder Preis wird einzeln angelegt (z.B. 5× 20€ = 5 einzelne Einträge)
- Hauptpreise (≥500€) werden erkannt
- Spezial-Sponsoren (Partyservice Wendler, HINUNDHAIR) werden markiert

## 🎲 Funktionen

### Automatisch verteilen

Klicken Sie auf den Button **"Automatisch verteilen"** (orange), um alle Preise intelligent zu verteilen.

**Die Verteilung folgt diesen Regeln:**

1. **Hauptpreise (≥500€)**
   - Werden automatisch auf Tag 24 (Heiligabend) verteilt
   - Die 2 wertvollsten Preise erhalten den Ehrenplatz

2. **Spezial-Sponsor: Partyservice Wendler**
   - Wird auf 2 verschiedene Tage in Woche 1 (Tag 1-7) verteilt
   - Gleichmäßige Verteilung der Preise

3. **Spezial-Sponsor: HINUNDHAIR**
   - Wird auf 5 verschiedene Tage verteilt
   - Maximale Präsenz über den gesamten Kalender

4. **Normale Sponsoren**
   - 1-3 Preise → 1 Tag
   - 4-5 Preise → 2 Tage
   - 6+ Preise → 3 Tage

### Komprimieren

Klicken Sie auf **"Komprimieren"** (lila/pink), um identische Preise zusammenzufassen.

**Beispiel:**
- Vorher: 3 einzelne Einträge "10€ Gutschein"
- Nachher: 1 Eintrag "3× 10€ Gutschein"

**Vorteil:** Spart Platz und verbessert die Übersichtlichkeit!

### Optimieren

Klicken Sie auf **"Optimieren"** (blau/cyan), um die Verteilung zu verbessern.

**Die Optimierung läuft in 4 Phasen:**

1. **Sponsor-Spread**
   - Verteilt Sponsoren auf nicht-aufeinanderfolgende Tage
   - Beispiel: Statt Tag 5, 6, 7 → Tag 5, 12, 19

2. **Kapazitäts-Ausgleich**
   - Verschiebt Preise von überfüllten zu unterbesetzten Tagen
   - Ziel: Gleichmäßige Verteilung

3. **Präsenz-Maximierung**
   - Teilt Preise mit Anzahl > 1 auf freie Tage auf
   - Erhöht die Sichtbarkeit der Sponsoren
   - Maximale Anzahl: 5 Tage pro Sponsor

4. **Status-Update**
   - Aktualisiert alle Kapazitäts-Warnungen

**Wann optimieren?**
- Nach der automatischen Verteilung
- Wenn Sie mehr Sponsoren-Präsenz wünschen
- Wenn Tage überfüllt sind

### Manuelle Anpassungen (Drag & Drop)

Sie können Preise auch **manuell verschieben**:

1. Klicken und halten Sie einen Preis
2. Ziehen Sie ihn auf einen anderen Tag
3. Lassen Sie die Maustaste los

**Visuelle Hinweise:**
- Grüner Rahmen = Platz verfügbar
- Oranger Rahmen = Tag voll
- Roter Rahmen = Tag überfüllt

## 📊 Ansichten

### Kalender-Ansicht (Standard)

Zeigt alle 24 Tage als Karten mit:
- Tag-Nummer
- Anzahl der Preise
- Fortschrittsbalken (Kapazität)
- Farbliche Warnung (grün/orange/rot)
- Liste aller Preise des Tages

**Tag 24 (Heiligabend)** ist speziell hervorgehoben mit Weihnachtsbaum-Symbol.

### Sponsoren-Tabelle

Wechseln Sie mit den Buttons **"Grid"** / **"List"** zwischen den Ansichten.

**Die Tabelle zeigt:**
- Sponsoren (Zeilen)
- Tage 1-24 (Spalten)
- Anzahl der Preise pro Tag/Sponsor

**Suchfunktion:**
- Geben Sie einen Sponsor-Namen ein
- Die Tabelle filtert in Echtzeit
- Klicken Sie auf ✕ zum Zurücksetzen

**Preis-Details anzeigen:**
- Klicken Sie auf eine Anzahl in der Tabelle
- Ein Dialog öffnet sich mit allen Preis-Details
- Zeigt: Bezeichnung, Wert, Anzahl, Gesamt-Wert

## 👁️ Adventskalender Preview

Klicken Sie auf **"Preview"** (grün), um die finale Adventskalender-Ansicht zu sehen.

**Features:**
- 24 Türchen im Adventskalender-Design
- Rote Türchen für Tag 1-23
- Goldenes Türchen für Tag 24 (Heiligabend)
- Anzahl-Badge zeigt Preise pro Tag

**Türchen öffnen:**
1. Klicken Sie auf ein Türchen
2. Dialog zeigt alle Preise des Tages
3. Statistiken: Anzahl & Gesamtwert
4. Geöffnete Türchen werden markiert

## 📈 Statistiken

Oben auf der Hauptseite sehen Sie 4 Statistik-Karten:

1. **Tage befüllt**
   - Anzahl der Tage mit mindestens 1 Preis
   - Ziel: 24/24 Tage

2. **Preise verteilt**
   - Gesamtzahl der verteilten Preise
   - Zeigt auch nicht-verteilte Preise

3. **Hauptpreise**
   - Anzahl der Preise ≥500€
   - Werden auf Tag 24 verteilt

4. **Plätze frei / Überfüllt**
   - Grün: Freie Plätze vorhanden
   - Rot: Überfüllte Tage (über Maximum)

## 🔄 Zurücksetzen

Klicken Sie auf **"Zurücksetzen"**, um:
- Alle Verteilungen zu löschen
- Zur Excel-Import-Ansicht zurückzukehren
- Von vorne zu beginnen

**Achtung:** Diese Aktion kann nicht rückgängig gemacht werden!

## 💡 Tipps & Best Practices

### Empfohlener Workflow

1. ✅ Excel-Datei importieren
2. ✅ "Automatisch verteilen" klicken
3. ✅ Ergebnis in beiden Ansichten prüfen
4. ✅ "Komprimieren" klicken (spart Platz)
5. ✅ "Optimieren" klicken (verbessert Verteilung)
6. ✅ Manuelle Anpassungen per Drag & Drop
7. ✅ "Preview" prüfen
8. ✅ Fertig!

### Kapazitäten verstehen

Jeder Tag hat:
- **Ideale Anzahl:** 14 Preise
- **Maximum:** 21 Preise

**Farbcodes:**
- 🟢 **Grün (OK):** ≤ 14 Preise
- 🟠 **Orange (Voll):** 15-21 Preise
- 🔴 **Rot (Überfüllt):** > 21 Preise

**Ziel:** Alle Tage sollten grün oder orange sein!

### Sponsor-Präsenz maximieren

Für **maximale Sichtbarkeit** der Sponsoren:

1. Führen Sie die automatische Verteilung durch
2. Klicken Sie auf "Komprimieren"
3. Klicken Sie auf "Optimieren"

Die Optimierung wird:
- Sponsoren auf verschiedene Tage verteilen (min. 3 Tage Abstand)
- Preise mit Anzahl > 1 aufteilen
- Sponsoren auf bis zu 5 Tage verteilen

### Spezial-Sponsoren ändern

Falls Sie die Spezial-Sponsoren anpassen möchten, kontaktieren Sie den Administrator.

Aktuell sind als Spezial-Sponsoren definiert:
- **Partyservice Wendler** (2 Tage in Woche 1)
- **HINUNDHAIR //by Sonja** (5 Tage verteilt)

## 🎨 Symbole & Badges

**In den Preis-Karten:**
- ⭐ **Hauptpreis** (gelb/gold) = Preis ≥ 500€
- 💜 **Wendler** (lila/pink) = Partyservice Wendler
- 💙 **HINUNDHAIR** (blau/cyan) = HINUNDHAIR //by Sonja

**In der Kalender-Ansicht:**
- 🎄 **Weihnachtsbaum** = Tag 24 (Heiligabend)
- 📦 **Geschenk-Icon** = Normale Tage

## ❓ Häufige Fragen

**Q: Warum sind manche Tage leer?**
A: Möglicherweise nicht genug Preise importiert oder Verteilung noch nicht durchgeführt. Klicken Sie auf "Automatisch verteilen".

**Q: Kann ich die Verteilung speichern?**
A: Die aktuelle Version speichert im Browser (Session). Ein Export wird in einer zukünftigen Version verfügbar sein.

**Q: Was passiert, wenn ich die Seite neu lade?**
A: Alle Daten gehen verloren. Sie müssen die Excel-Datei erneut importieren.

**Q: Wie viele Preise kann ich maximal importieren?**
A: Technisch unbegrenzt, aber empfohlen: max. 500 Einzelpreise für optimale Performance.

**Q: Können mehrere Personen gleichzeitig arbeiten?**
A: Nein, die App ist für Einzelbenutzer konzipiert. Für Teamarbeit nutzen Sie separate Browser-Sessions.

## 📞 Support

Bei Fragen oder Problemen wenden Sie sich an:
- **Technischer Support:** Administrator
- **Fachliche Fragen:** Lions Club Lauf Projektleitung

---

**Version:** 1.0
**Stand:** Dezember 2024
**© Lions Club Lauf**
