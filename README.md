# 🎄 Lions Club Lauf - Adventskalender 2025

Premium Next.js Anwendung zur Verwaltung und Verteilung von Preisen für den Lions Club Lauf Adventskalender 2025.

## ✨ Features

### 📊 Excel Import
- Import von Preisen aus Excel-Dateien (Struktur: Firma, Anzahl, Wert, Bezeichnung)
- Automatische Validierung und Prüfung
- Unterstützung für 117 verschiedene Preise (383 Einzelpreise)

### 🎯 Intelligente Verteilung
- **Automatische Verteilung** mit speziellen Regeln:
  - Hauptpreise (≥500€) auf Tag 24 (Heiligabend)
  - Partyservice Wendler auf 2 Tage in Woche 1
  - HINUNDHAIR auf 5 verschiedene Tage verteilt
  - Sponsor-Frequenz-Regeln: 1-3 Preise = 1 Tag, 4-5 Preise = 2 Tage, 6+ Preise = 3 Tage

### 🔧 Optimierungs-Algorithmus
- **4-Phasen-Optimierung**:
  1. Sponsor-Spread: Verteilt Sponsoren auf nicht-aufeinanderfolgende Tage
  2. Kapazitäts-Ausgleich: Verschiebt Preise von überfüllten auf unterbesetzte Tage
  3. Präsenz-Maximierung: Teilt Preise mit Anzahl > 1 auf freie Tage auf
  4. Status-Update: Aktualisiert Warnungen und Kapazitäten

### 🗜️ Komprimierung
- Fasst identische Preise am gleichen Tag zusammen
- Reduziert Platzbedarf und verbessert Übersicht

### 🖱️ Drag & Drop
- Manuelle Preis-Verschiebung zwischen Tagen
- Premium-Design mit Glassmorphismus-Effekten
- Visuelle Rückmeldung beim Ziehen

### 📅 Zwei Ansichten
1. **Kalender-Grid**: Visuelle Darstellung aller 24 Tage mit Kapazitäts-Indikatoren
2. **Sponsoren-Tabelle**: Matrix-Ansicht (Sponsoren × Tage 1-24)
   - Live-Suchfilter
   - Click auf Anzahl zeigt Preis-Details

### 👁️ Adventskalender Preview
- Authentisches Adventskalender-Design mit 24 Türchen
- Click auf Türchen öffnet Dialog mit allen Preisen des Tages
- Geöffnete Türchen werden markiert
- Statistiken: Anzahl & Gesamtwert pro Tag

## 🚀 Tech Stack

- **Framework**: Next.js 15.0.0 (App Router)
- **React**: 18.2.0
- **TypeScript**: 5.x
- **Styling**: Tailwind CSS 3.4
- **UI Components**: shadcn/ui
- **Drag & Drop**: @dnd-kit
- **Animations**: framer-motion
- **State Management**: Zustand
- **Excel Processing**: xlsx
- **Icons**: lucide-react

## 📦 Installation

```bash
# Dependencies installieren
npm install

# Development Server starten
npm run dev

# Production Build
npm run build

# Production Server starten
npm start
```

## 🎨 Design-System

### Farben
- **Lions Blue**: `rgb(3, 78, 162)`
- **Lions Gold**: `rgb(247, 183, 29)`

### Premium Effects
- Glassmorphismus (`backdrop-blur`, transparente Backgrounds)
- Gradient-Buttons
- Smooth Animations (scaleIn, slideUp)
- Shadow-System (premium, premium-lg)

## 📁 Projekt-Struktur

```
lions-adventskalender/
├── app/
│   ├── page.tsx              # Hauptseite (Admin-Ansicht)
│   ├── preview/
│   │   └── page.tsx          # Adventskalender Preview
│   └── globals.css           # Globale Styles & Animationen
├── components/
│   ├── ExcelImport.tsx       # Excel Import UI
│   ├── PrizeCard.tsx         # Draggable Preis-Karten
│   ├── CalendarDayCard.tsx   # Droppable Tag-Karten
│   ├── DndProvider.tsx       # Drag & Drop Context
│   ├── SponsorDistributionTable.tsx  # Sponsoren-Tabelle
│   └── ui/                   # shadcn/ui Components
├── lib/
│   ├── types.ts              # TypeScript Interfaces
│   ├── store.ts              # Zustand State Management
│   ├── excel-import.ts       # Excel Processing
│   ├── distribution.ts       # Verteilungs-Algorithmus (6 Phasen)
│   ├── compression.ts        # Komprimierungs-Logik
│   └── optimization.ts       # Optimierungs-Algorithmus (4 Phasen)
└── public/                   # Static Assets
```

## 🔑 Wichtige Algorithmen

### Verteilungs-Algorithmus (6 Phasen)
1. **Hauptpreise** auf Tag 24
2. **Gruppierung** nach Sponsor
3. **Tage-Bedarf** berechnen (1-3 Tage je nach Anzahl)
4. **Spezial-Sponsoren** (Wendler, HINUNDHAIR)
5. **Normale Sponsoren** verteilen
6. **Restliche Preise** auf zugewiesene Tage

### Optimierungs-Algorithmus (4 Phasen)
1. **Sponsor-Spread**: Maximiere Abstand zwischen Sponsor-Tagen (min. 3 Tage)
2. **Kapazitäts-Ausgleich**: Verschiebe von überfüllten zu unterbesetzten Tagen
3. **Präsenz-Maximierung**: Teile Preise mit anzahl > 1 auf (max. 5 Tage pro Sponsor)
4. **Status-Update**: Aktualisiere Warnungen (ok, voll, überfüllt)

## 🌐 Deployment (Vercel)

1. Repository zu GitHub pushen
2. Vercel-Account verbinden
3. Repository importieren
4. Automatisches Deployment startet

Vercel erkennt Next.js automatisch und konfiguriert Build-Einstellungen.

## 📝 Lizenz

© 2025 Lions Club Lauf

## 👨‍💻 Entwicklung

Entwickelt mit ❤️ für den Lions Club Lauf Adventskalender 2025
