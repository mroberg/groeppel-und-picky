// Adventskalender 2026. Hier stehen alle Türchen.
// YouTube-Links einfach bei `youtube` eintragen. Solange das Feld leer ist,
// zeigt das Türchen „Das Kapitel ist gleich da“.

export const adventJahr = 2026;
// Bis einschließlich diesem Tag ist der Kalender auf der Website zu sehen (Hinweis oben auf jeder Seite).
export const adventEnde = '2027-01-06';
// Zum Ausprobieren: groeppel-und-picky.de/adventskalender/?vorschau=razetu öffnet alle Türchen.
// Mit ?vorschau=razetu&datum=2026-12-05 tut die Seite so, als wäre der 5. Dezember.
export const vorschauSchluessel = 'razetu';

// Alle Hörbuch-Kapitel als YouTube-Playlist (für den 24.12.)
// Alle Kapitel am Stück. Solange kein vollständiger Playlist-Link vorliegt, baut YouTube
// aus den einzelnen Videos automatisch eine Wiedergabeliste (watch_videos).
export const youtubePlaylist = 'https://www.youtube.com/watch_videos?video_ids=oVLmSuBVXyo,8oGMFbdpK7Y,n8zrvZ9ahj4,kD_bTD58smM,LZC14_bDpRI,N-iuRA-2bDQ,9JfzkY0vzpQ,r3dhm9MshCY';

export type Tuer = {
  tag: number;               // 1–24, Bonus: 31 = Silvester, 32 = Neujahr
  art: 'hoeren' | 'ausmalen' | 'geheimnis' | 'raetsel' | 'witz' | 'bild' | 'film' | 'gruss';
  titel: string;
  text?: string;
  bild?: string;             // Bild im Türchen und im Fenster
  alt?: string;
  bild2?: string;            // zweites Bild im Türchen
  alt2?: string;
  pdf?: string;              // Ausmalbild zum Download (Dateiname in /ausmalbilder/)
  youtube?: string;          // Link zum Kapitel auf YouTube
  audio?: string;            // eigene Audiodatei
  video?: string;            // eigenes Video (mit #t=start,ende für einen Ausschnitt)
  antwort?: string;          // Rätsel-Lösung, erscheint erst auf Knopfdruck
  animation?: boolean;       // Zeichen-Animation: ein Stift zeichnet Gröppel
  form: 'fenster' | 'tuer' | 'rund' | 'luke' | 'gross';
};

export const tuerchen: Tuer[] = [
  { tag: 1, art: 'hoeren', form: 'tuer', titel: 'Herzlich willkommen!',
    text: 'Schau mal, da wird gerade jemand gezeichnet! Schön, dass du da bist! Ab heute öffnet sich hier jeden Tag ein Türchen. Dahinter warten Ausmalbilder, Geheimnisse, Rätsel und das ganze Hörbuch „Gröppel und Picky bei den Indianern“, Kapitel für Kapitel. Zum Einstimmen gibt es heute schon mal die Hörprobe.',
    animation: true, audio: '/media/hoerprobe-band1.mp3', bild: '/img/advent/figuren-kerzen.webp', alt: 'Gröppel und Picky mit Kerzen auf dem Kopf' },
  { tag: 2, art: 'ausmalen', form: 'fenster', titel: 'Ausmalbild: Der Weihnachtsbaum',
    text: 'Gröppel und Picky schmücken den Baum. Na ja, Gröppel guckt vor allem, was im Geschenk ist. So bunt sieht es bei uns aus. Drucke dir das Ausmalbild aus und mal es so an, wie du magst.',
    bild: '/img/advent/weihnachtsbaum-farbig.webp', alt: 'Gröppel und Picky vor dem Weihnachtsbaum', pdf: 'Ausmalbild-Weihnachtsbaum.pdf' },
  { tag: 3, art: 'geheimnis', form: 'rund', titel: 'Psst! Ein Geheimnis über Gröppel',
    text: 'Gröppel hat einen blauen Wecker. Und der fällt jeden Morgen vom Tisch. Mal war es angeblich der Wind, mal ein Erdbeben (natürlich nur in Gröppels Hütte!), und einmal soll es sogar hineingeregnet haben. Die Wahrheit? Gröppel haut ihn selbst runter, wenn er klingelt. Picky weiß das natürlich ganz genau.',
    bild: '/img/groeppel.webp', alt: 'Gröppel' },
  { tag: 4, art: 'raetsel', form: 'luke', titel: 'Rätsel: Was bin ich?',
    text: 'Ich habe drei Lichter, rot, gelb und grün, und bin trotzdem keine Ampel. Ich sehe aus wie ein Handy, aber telefonieren kann man mit mir nicht. Wer an meinen Kabeln zieht, landet vielleicht ganz woanders. Was bin ich?',
    antwort: 'Der RaZeTu, der Raum-Zeit-Tunnel von Professor Einfred! Probier ihn auf der Startseite doch mal aus.' },
  { tag: 5, art: 'hoeren', form: 'fenster', titel: "Kapitel 1: Los geht's",
    text: 'Heute geht das Hörbuch los! Picky muss Gröppel mal wieder aus dem Bett werfen, und dann wollen die beiden nur ganz kurz bei Professor Einfred vorbeischauen …',
    youtube: 'https://youtu.be/oVLmSuBVXyo', bild: '/img/szene-01.webp', alt: 'Szene aus Kapitel 1' },
  { tag: 6, art: 'bild', form: 'gross', titel: '2. Advent und Nikolaus!',
    text: 'Zwei Kerzen brennen, und heute ist auch noch Nikolaus! Gröppel und Picky haben dem Weihnachtsmann im Schnee schon zugewunken. Hier ist das Bild zum Ausmalen.',
    bild: '/img/advent/advent-2-kerzen.webp', alt: 'Gröppel und Picky mit je einer Kerze auf dem Kopf', bild2: '/img/advent/weihnachtsmann-farbig.webp', alt2: 'Der Weihnachtsmann winkt Gröppel und Picky am Schneemann zu', pdf: 'Ausmalbild-Weihnachtsmann.pdf' },
  { tag: 7, art: 'geheimnis', form: 'tuer', titel: 'Psst! Ein Geheimnis über Picky',
    text: 'Picky ist der vernünftigste Vogel weit und breit. Aber es gibt einen Trick, mit dem man ihn zu fast allem überreden kann: Man muss ihm nur versprechen, dass er Autogramme geben darf. Genau so hat Gröppel ihn in Professor Einfreds Labor gelockt.',
    bild: '/img/picky.webp', alt: 'Picky' },
  { tag: 8, art: 'hoeren', form: 'rund', titel: 'Kapitel 2: Der Ratzetuu',
    text: 'Im Labor liegt ein seltsames Gerät mit drei bunten Lichtern. Ein Handy? Gröppel will es unbedingt haben …',
    youtube: 'https://youtu.be/8oGMFbdpK7Y', bild: '/img/szene-02.webp', alt: 'Szene aus Kapitel 2' },
  { tag: 9, art: 'film', form: 'luke', titel: 'Exklusiv: Ein Blick in Band 2',
    text: 'Im Frühjahr 2027 geht es weiter: Gröppel und Picky landen mitten auf hoher See bei den Piraten. Hier ist ein erstes Häppchen.',
    video: '/media/teaser-band2.mp4#t=0,25' },
  { tag: 10, art: 'ausmalen', form: 'fenster', titel: 'Ausmalbild: Die Gänsejagd',
    text: 'Gröppel denkt schon an den Weihnachtsbraten. Die Gans findet das gar nicht lustig und rennt, was das Zeug hält! Das Bild gibt es auch zum Ausmalen.',
    bild: '/img/advent/gaensejagd-farbig.webp', alt: 'Gröppel jagt eine Gans, Picky fliegt hinterher', pdf: 'Ausmalbild-Gaensejagd.pdf' },
  { tag: 11, art: 'hoeren', form: 'tuer', titel: 'Kapitel 3: Verschollen in der Zeit',
    text: 'Ein Blitz, ein Piepen, und plötzlich ist alles anders. Wo sind Gröppel und Picky gelandet?',
    youtube: 'https://youtu.be/n8zrvZ9ahj4', bild: '/img/szene-03.webp', alt: 'Szene aus Kapitel 3' },
  { tag: 12, art: 'witz', form: 'rund', titel: 'Zum Lachen',
    text: 'Wie nennt man einen Schneemann mit Sonnenbrand?',
    antwort: 'Eine Pfütze! 😄' },
  { tag: 13, art: 'bild', form: 'gross', titel: '3. Advent',
    text: 'Drei Kerzen! Professor Einfred hat sich etwas ganz Besonderes ausgedacht, damit niemand die Kerzen umstößt. Ob das gut geht?',
    bild: '/img/advent/advent-3-baum.webp', alt: 'Professor Einfred mit drei Kerzen, eine davon auf dem Kopf, davor Gröppel und Picky' },
  { tag: 14, art: 'hoeren', form: 'luke', titel: 'Kapitel 4: Indianer',
    text: 'Gröppel und Picky treffen auf Menschen, die ganz anders leben als sie. Werden sie Freunde?',
    youtube: 'https://youtu.be/kD_bTD58smM', bild: '/img/szene-10.webp', alt: 'Szene aus Kapitel 4' },
  { tag: 15, art: 'geheimnis', form: 'fenster', titel: 'Psst! Ein Geheimnis über Professor Einfred',
    text: 'Vor dem RaZeTu hat Professor Einfred die Straußenei-Abpell-Maschine erfunden. Leider liefen die Eier so schnell durch die Maschine, dass sie eins nach dem anderen herausgeschossen kamen. Alle mussten in Deckung gehen! Im Labor riecht es seitdem ein bisschen nach Ei.',
    bild: '/img/einfred.webp', alt: 'Professor Einfred' },
  { tag: 16, art: 'raetsel', form: 'tuer', titel: 'Weihnachtsrätsel',
    text: 'Es hat Nadeln, aber es näht nicht. Es hat Kugeln, aber es spielt nicht Fußball. Und an Heiligabend leuchtet es. Was ist das?',
    antwort: 'Der Weihnachtsbaum! 🎄' },
  { tag: 17, art: 'hoeren', form: 'rund', titel: 'Kapitel 5: Ein Plan',
    text: 'Jetzt muss eine Idee her, und zwar eine richtig gute!',
    youtube: 'https://youtu.be/LZC14_bDpRI', bild: '/img/szene-14.webp', alt: 'Szene aus Kapitel 5' },
  { tag: 18, art: 'ausmalen', form: 'luke', titel: 'Ausmalbild: Weihnachtschaos',
    text: 'Wenn Gröppel, Picky und der Weihnachtsmann gleichzeitig Geschenke auspacken, fliegen die Fetzen. Und das Rentier steht irgendwie kopf.',
    bild: '/img/advent/ausmalbild-weihnachtschaos.webp', alt: 'Ausmalbild: Weihnachtsmann, Gröppel, Picky und ein Rentier im Geschenke-Durcheinander', pdf: 'Ausmalbild-Weihnachtschaos.pdf' },
  { tag: 19, art: 'film', form: 'fenster', titel: 'Ahoi! Das Piratenschiff',
    text: 'So sieht das Schiff aus, auf dem Gröppel und Picky in Band 2 landen. Ludwig Tredup hat es gezeichnet.',
    bild: '/img/schiff.webp', alt: 'Das Piratenschiff aus Band 2' },
  { tag: 20, art: 'hoeren', form: 'gross', titel: '4. Advent und Kapitel 6: Der Geist des Manitu',
    text: 'Alle vier Kerzen brennen! Und im Hörbuch wird es heute richtig spannend, denn ein Geist geht um …',
    youtube: 'https://youtu.be/N-iuRA-2bDQ', bild: '/img/advent/advent-4-baum.webp', alt: 'Gröppel und Picky mit dem Adventskranz, alle vier Kerzen brennen' },
  { tag: 21, art: 'witz', form: 'tuer', titel: 'Zum Lachen',
    text: 'Gröppel fragt Picky: „Was wünschst du dir zu Weihnachten?“ Picky: „Eine Zahnbürste!“ Gröppel: „Für wen denn?“',
    antwort: 'Picky: „Na, für dich! Dann muss ich dir nicht mehr jeden Tag die Zähne putzen.“ 😄' },
  { tag: 22, art: 'hoeren', form: 'rund', titel: 'Kapitel 7: Überraschung am Morgen',
    text: 'Das letzte Kapitel! Kommen Gröppel und Picky wieder nach Hause?',
    youtube: 'https://youtu.be/9JfzkY0vzpQ', bild: '/img/szene-22.webp', alt: 'Szene aus Kapitel 7' },
  { tag: 23, art: 'geheimnis', form: 'luke', titel: 'Hinter den Kulissen',
    text: 'Das Hörbuch hat Matthias Roberg, der Autor, selbst eingesprochen. Alle Stimmen, von Gröppel über Picky bis zu Professor Einfred, kommen also von ihm.',
    bild: '/img/matthias.webp', alt: 'Matthias Roberg' },
  { tag: 24, art: 'gruss', form: 'gross', titel: 'Frohe Weihnachten!',
    text: 'Heute ist Heiligabend! Gröppel und Picky, Professor Einfred, Ludwig und Matthias wünschen dir und deiner Familie wunderschöne Weihnachten. Danke, dass du jeden Tag vorbeigeschaut hast! Zum Abschluss gibt es heute den Abspann des Hörbuchs. Und wer etwas verpasst hat: Alle Kapitel lassen sich über die Feiertage noch einmal nachhören.',
    youtube: 'https://youtu.be/r3dhm9MshCY', bild: '/img/advent/heilig-abend.webp', alt: 'Der Weihnachtsmann, Gröppel, Picky und ein Rentier packen Geschenke aus' },
  { tag: 31, art: 'ausmalen', form: 'rund', titel: 'Guten Rutsch!',
    text: 'Gröppel und Picky starten mit Raketen ins neue Jahr. Kommt gut rüber! Das Bild gibt es auch zum Ausmalen.',
    bild: '/img/advent/silvester.webp', alt: 'Gröppel und Picky reiten auf Silvesterraketen', pdf: 'Ausmalbild-Silvester.pdf' },
  { tag: 32, art: 'ausmalen', form: 'rund', titel: 'Frohes neues Jahr 2027!',
    text: '2027 wird ein aufregendes Jahr, denn im Frühjahr erscheint Band 2: „Gröppel und Picky und die Piraten“. Hier ist das Neujahrsbild zum Ausmalen.',
    bild: '/img/advent/neujahr.webp', alt: 'Gröppel und Picky mit einem Kalender, auf dem 2027 steht', pdf: 'Ausmalbild-Neujahr.pdf' },
];
