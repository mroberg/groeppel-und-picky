# groeppel-und-picky.de

Website für die Kinderbuchreihe „Gröppel und Picky“, gebaut mit [Astro](https://astro.build) als statische Seite.

## Lokal starten

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # fertige Seite in dist/
```

## Inhalte ändern

- Links, Termine, Buchdaten: `src/data/site.ts`
- Seiten: `src/pages/`
- Bilder: `public/img/`, Hörprobe und Video: `public/media/`
- Ausmalbilder (PDF): `public/ausmalbilder/`
- Alte WordPress-Adressen werden in `public/.htaccess` weitergeleitet.

## Adventskalender 2026

- Alle Türchen stehen in `src/data/advent.ts`. YouTube-Links bei `youtube` eintragen, die Playlist für den 24.12. bei `youtubePlaylist`.
- Seite: `/adventskalender/`. Der Hinweis oben auf jeder Seite erscheint vom 30.11. bis `adventEnde` (6.1.2027).
- Vorschau aller Türchen: `/adventskalender/?vorschau=razetu`, einen bestimmten Tag simulieren: `?vorschau=razetu&datum=2026-12-05`.

## Bewertungen

- Übernommene Bewertungen (alte Website, Amazon, Thalia): `src/data/bewertungen.ts`
- Neue Bewertungen kommen über das Formular auf `/bewertungen/` in die Datenbank (`server/bewertung.php`).
  Matthias bekommt eine Mail und gibt sie in der Konsole (`/api/konsole.php`) frei. Erst dann erscheinen sie auf der Seite.
- Kurz-Adresse zum Teilen: `groeppel-und-picky.de/bewertung` (oder `/bewerten`)
- Die Tabelle legt sich beim ersten Aufruf selbst an. Optional in `config.php` unter `benachrichtigung` die Adresse für die Mail eintragen.

## Erinnerung an Band 2 (PHP)

Liegt in `server/` und wird beim Deploy nach `/api/` kopiert.

1. Datenbank in Plesk anlegen und `server/schema.sql` einspielen.
2. `server/config.sample.php` als `config.php` **eine Ebene über dem Webordner** ablegen (neben `httpdocs`) und Datenbank- sowie SMTP-Zugangsdaten eintragen.
3. Für die Konsole (`/api/konsole.php`) den Block `admin` mit Benutzer und Passwort in `config.php` ergänzen (siehe `config.sample.php`).
4. Wenn Band 2 erscheint: in der Konsole Testmail schicken, dann an alle senden. Alternativ per SSH im Ordner `public/api`:
   `php versand.php --test=deine@adresse.de`, danach `php versand.php --los`.

## Deploy über Plesk

Plesk holt bei jedem Push auf `main` den neuen Stand von GitHub und führt `scripts/plesk-deploy.sh` aus.
Das Skript baut die Seite, installiert PHPMailer und kopiert alles in den Webordner.

Voraussetzungen und Einrichtung stehen in `docs/plesk-einrichtung.md`.
GitHub Actions prüft nur, ob die Seite fehlerfrei baut.
