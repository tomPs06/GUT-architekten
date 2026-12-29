# GUT STUDIO – Website

Website von Gilbert, Usslar und Tomschin. Reines HTML + CSS, kein Build-Schritt.
JavaScript gibt es nur für den Portfolio-Viewer (`assets/js/portfolio-viewer.js`) und das Verzeichnis
(`assets/js/verzeichnis.js`), ohne externe Bibliotheken. Das Verzeichnis ersetzt die Menüleiste: Das Dreieck oben
links vor „GUT Studio“ öffnet es. Es steht in einer eigenen freien Spalte (`--rail`), rollt beim Scrollen darin nach unten und ist am Seitenende unten (nur auf der Startseite bleibt es oben neben „GUT Studio“): Das Dreieck wächst, bis es die ganze Seite füllt.
Auf der Startseite wandert das große GUT beim Scrollen in die Kopfzeile (`assets/js/start.js`). Daneben (am Handy darunter) stehen groß die drei Seiten: „GUT gemacht“ (Projekte), „GUT gedacht“ (Idee), „GUT besetzt“ (Team).
Auf der Projekte-Seite steht das Jahr groß und fest im Fenster und wechselt, wenn beim Scrollen die Bilder des nächsten Jahres daneben ankommen (`assets/js/projekte.js`),
es kommt aus `.year` in der jeweiligen Kachel.
Hell und dunkel: `assets/js/modus.js` folgt der Einstellung des Geräts, ein kleiner halber Kreis (Mond) bzw. Kreis (Sonne) oben rechts
schaltet um. Die dunklen Farben stehen oben in `style.css` unter `[data-theme="dark"]`.

**Arbeitsweise:** Änderungen im Branch `entwicklung` machen und testen. Erst danach in `main`
übernehmen und pushen, denn `main` ist sofort live auf gut-studio.de.
Die Dateien lassen sich direkt bei jedem Hoster hochladen (z. B. GitHub Pages oder Netlify).

## Struktur

```
index.html            Startseite
projekte.html         Übersicht aller Projekte
idee.html             Haltung
team.html             Personen, Lebensläufe, Portfolios
buero.html            Nur Weiterleitung auf idee.html (alter Name der Seite)
kontakt.html          Nur Weiterleitung (Kontakt steht im Impressum)
impressum.html        Impressum und darunter die Datenschutzerklärung
projekte/
  vorlage.html        Vorlage für eine Projektseite
  reflektor.html      Projekt „Reflektor“
assets/
  css/style.css       Das komplette Design – Farben, Schrift, Abstände oben als Variablen
  img/favicon.svg     Browser-Icon
  img/projekte/       Projektbilder, ein Unterordner je Projekt
```

Es gibt genau **eine Farbe** (`--accent` oben in `style.css`). Sie markiert alles, was man anklicken kann.

## Neues Projekt anlegen

1. `projekte/vorlage.html` kopieren und umbenennen, z. B. `projekte/hanghaus-binz.html`.
2. Bilder nach `assets/img/projekte/hanghaus-binz/` legen.
3. In der neuen Datei Titel, Metadaten und Text ersetzen; jede `<div class="ph …"></div>` durch
   `<img src="../assets/img/projekte/hanghaus-binz/01.jpg" alt="Beschreibung">` ersetzen.
4. In `projekte.html` ein neues `<li>` (quadratische Kachel, wird automatisch schwarz-weiß; dunkle Fotos mit `--light` über 1 aufhellen; kleine Objekte wie der Carabiner freigestellt als WebP mit durchsichtigem Hintergrund und `class="project-thumb project-thumb--cut"`) nach dem Muster der vorhandenen anlegen (das erste Projekt eines Jahres mit `class="new-year"`, es beginnt eine neue Reihe) und das Projekt im
   Verzeichnis (`<nav class="index">`, steht am Ende **jeder** Seite gleich) eintragen.
   Auf der Startseite steht statt der Projekte ein großes Bild (`assets/img/start/`).
5. Hochformatige Bilder: statt `bleed` die geteilte Ansicht `split` nehmen, siehe `projekte/carabiner.html`.
6. Große Originalfotos nicht in dieses Projekt legen (das Repository ist öffentlich), nur die
   verkleinerten JPGs: `01.jpg` (2400 px) und `01-klein.jpg` (1000 px fürs Handy).
7. Wer die Fotos gemacht hat, steht nur im Impressum unter „Fotos“ (nicht unter den Bildern).

## Team und Portfolios

`team.html` zeigt die drei Personen als **drei Spalten** nebeneinander (Ausbildung, Praxis, Kenntnisse unter „Lebenslauf“ oder mit dem Dreieck im Foto zum Ausklappen). Jede Person hat genau
9 Zellen in fester Reihenfolge: Foto, Name, Kontakt, Knopf, Ausbildung, Praxis, Wettbewerbe, Kenntnisse, Portfolio.
So stehen die Zeilen über alle Spalten auf einer Höhe. Fehlt ein Block (z. B. Praxis), steht dort
`<div class="tc tc-empty" aria-hidden="true"></div>`. Auf dem Handy stehen die Spalten untereinander.

Jedes Portfolio-Feld zeigt **ein Quadrat** (Seite 1 als Cover) mit Umschalter SoSe/WS darüber. Ein Klick öffnet die große Ansicht
(`<dialog class="pf-dialog">` weiter unten in der Datei) mit dem Blätter-Viewer: Seite 1 als Cover,
danach Doppelseiten. Geblättert wird mit Pfeilen, Klick, Pfeiltasten, Scrollen/Wischen; es gibt Vollbild.

Portfolio einbinden (Seiten 21 × 21 cm):

1. Seiten als JPG exportieren (Einzelseiten, ca. 1400 × 1400 px), durchnummeriert `01.jpg`, `02.jpg`, …
   in einen Ordner pro Portfolio legen, z. B. `assets/portfolios/tomschin/sose26/`.
   Aus PDFs mit Druckbögen kann Claude die Seiten automatisch rendern und teilen.
2. In `team.html` ein Quadrat (`<button class="pf-thumb" data-pf-open="ID">`) und den passenden
   Dialog (`<dialog class="pf-dialog" id="ID">` mit `<div class="pv" data-lazy … data-pages="32"
   data-base="assets/portfolios/…/">`) anlegen; `data-pages` ist die Seitenzahl.

Porträts liegen in `assets/img/team/` (3:4). Nach dem Austausch eines Bildes die `?v=`-Nummer
an dessen `src` erhöhen.

## Nach Änderungen an CSS oder JavaScript

Alle Seiten laden `style.css?v=79`, `modus.js?v=8`, `verzeichnis.js?v=20`, (nur Startseite) `start.js?v=3`, (nur Projekte) `projekte.js?v=5` und (nur Team) `portfolio-viewer.js?v=6`. Wer eine
dieser Dateien ändert, zählt die Nummer in **allen** HTML-Dateien hoch (`?v=3` usw.).
Sonst sehen Besucher, die die Seite schon kennen, noch die alte Datei aus ihrem Browser-Speicher.

## Bilder

- Format: JPG oder WebP, ca. 2000 px breit (Titelbild) bzw. 1200 px (Raster), möglichst unter 500 KB.
- Dateinamen ohne Leerzeichen und Umlaute: `01-lageplan.jpg`, `02-grundriss-eg.jpg`.
- Immer einen `alt`-Text angeben.

## Lokal ansehen

Im Terminal im Projektordner:

```bash
python3 -m http.server 8000
```

Dann <http://localhost:8000> im Browser öffnen.

## Zusammenarbeit über GitHub

Die Website liegt auf GitHub und wird über **GitHub Pages** veröffentlicht.
Jede Änderung, die auf `main` landet, ist nach ein bis zwei Minuten online.

Mit **GitHub Desktop** (desktop.github.com):

1. Einmalig: *File → Clone Repository* und das Repository auf den eigenen Rechner holen.
   Nicht in iCloud oder Dropbox ablegen, sondern z. B. unter `~/Projekte/`.
2. Vor jeder Arbeit: **Fetch / Pull origin**, damit man den neuesten Stand hat.
3. Dateien ändern, Bilder hinzufügen …
4. In GitHub Desktop unten links eine kurze Beschreibung eintragen
   (z. B. „Projekt Hanghaus Binz ergänzt“) und **Commit to main** klicken.
5. **Push origin**, damit die Änderung online geht.

Regeln, damit nichts kaputtgeht:

- Immer erst *Pull*, dann arbeiten, dann *Commit* und *Push*.
- Nicht zu dritt gleichzeitig an derselben Datei arbeiten, kurz absprechen.
- Bilder vorher verkleinern (siehe oben). Große Dateien machen das Repository langsam.

## Vor dem Veröffentlichen

- Impressum und Datenschutz mit echten Angaben füllen.
- Domain: gut-studio.de (bei Strato, DNS zeigt auf GitHub Pages).
