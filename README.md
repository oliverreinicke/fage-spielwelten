# FaGe Spielwelten

[Spielbibliothek für Lehrpersonen und Lernende öffnen](https://oliverreinicke.github.io/fage-spielwelten/)

Jedes Spiel hat einen Direktlink, ein Lernziel, einen Auftrag und eine Frage für die Auswertung.

## Ein weiteres Spiel veröffentlichen

1. Auf der Website **Für Lehrpersonen → Spiel hinzufügen** wählen.
2. Eine öffentliche Spieladresse eintragen. Für eigenständige HTML-Dateien gibt es dort einen Upload-Link zum Ordner `spiele/`. Ein Spiel mit mehreren Dateien braucht alle Medien und Skripte in der ursprünglichen Ordnerstruktur.
3. Den vorbereiteten Katalogeintrag auf GitHub prüfen und speichern. Lehrpersonen ohne Schreibzugriff können eine Änderung per Pull Request vorschlagen.
4. GitHub Pages baut die Startseite nach einer Änderung auf `main` neu. Die Katalogeinträge liegen in `_data/spiele/`.

## Vorhandene Spiele

Schloss Zytos basiert auf der Webfassung des FaGe-Unterrichtsagenten. Die Originaldatei wird beim Seitenaufbau aus den Segmenten in `_includes/zytos/` zusammengesetzt. Quellenvermerke und Spielinhalte sind darin enthalten. Der Inhalt der Original-HTML-Datei hat den Git-Blob-Hash `b56ecfaf8da7cfbd4468a12f2a130b55d44d49c4`.

Das Bibliothekscover stammt aus Schloss Zytos, die Hafenillustration aus GTA Transporte. GTA startet auf der [Hafenroute](https://oliverreinicke.github.io/h3-hafenroute/).

Die übrigen vier HTML-Spiele sind eigenständige Fassungen aus [D2 Tag 2](https://github.com/oliverreinicke/D2_Venenpunktion_Tag-2), [FLOW](https://github.com/oliverreinicke/flow-gefaessnetz-tag3), [B4 Tag 2](https://github.com/oliverreinicke/B4_Atmung_Spiel-Tag-2) und [H2](https://github.com/oliverreinicke/H2_Technologien_Pruefungsvorbereitung). Um eine aktualisierte Fassung bereitzustellen, die passende Datei im Ordner `spiele/` ersetzen.

Die Website nutzt GitHub Pages mit Jekyll und wird aus dem Stammverzeichnis von `main` veröffentlicht.