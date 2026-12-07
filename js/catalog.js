/*
  Videolino-Startsammlung: echte, kindgerechte Erklärvideos von YouTube.
  Geprüft am 4.12.2026: jedes Video existiert und darf eingebettet werden.
  Titel und Texte sind für Kinder neu geschrieben (Grundlage: Originaltitel und -beschreibung).

  Felder:
    id    YouTube-Video-ID
    ch    Kanal
    dur   Länge (mm:ss)
    lang  Sprache des Videos (de = Deutsch, en = Englisch)
    age   [ab Jahren, bis Jahre]
    tags  Suchwörter (klein geschrieben, Leerzeichen getrennt)
    title Kindgerechter Titel
    text  Kurze Beschreibung für Kinder
*/
window.KIDEO_CATALOG = [
  { id: "LkKLQcRF1j4", ch: "SRF Kids", dur: "6:03", lang: "de", age: [8, 12], tags: "vulkan vulkane lava magma ausbruch island berg erde feuer",
    title: "Wie entsteht ein Vulkan?",
    text: "Hier erfährst du, wie ein Vulkan entsteht, wo es Vulkane gibt und warum sie manchmal ausbrechen." },
  { id: "2bGf2HRQMIY", ch: "Woozle Goozle", dur: "4:42", lang: "de", age: [5, 9], tags: "vulkan vulkane lava ausbruch experiment",
    title: "Wie kommt die Lava aus dem Vulkan?",
    text: "Woozle will einen echten Vulkanausbruch im Studio zeigen. Dabei lernst du, woher die heiße Lava kommt." },
  { id: "K7Oq9_DU1Mc", ch: "SciShow Kids", dur: "3:05", lang: "en", age: [8, 11], tags: "vulkan vulkane lava ausbruch volcano",
    title: "Alles über Vulkane",
    text: "Jessi und die Robotermaus Squeaks zeigen, wie Vulkane entstehen und was bei einem Ausbruch passiert." },

  { id: "_SepsvRMMrI", ch: "SRF Kids", dur: "8:14", lang: "de", age: [8, 12], tags: "dinosaurier dino dinos saurier t-rex triceratops urzeit fossilien",
    title: "Was du über Dinosaurier wissen musst",
    text: "Wann haben die Dinos gelebt? Und was weiß man heute über T-Rex, Triceratops und Co.?" },
  { id: "WaeZVMnFWdI", ch: "Woozle Goozle", dur: "9:19", lang: "de", age: [5, 9], tags: "dinosaurier dino dinos saurier urzeit fossilien",
    title: "Alles über Dinos",
    text: "Eine Zeitreise 230 Millionen Jahre zurück: Woozle und Weltentdeckerin Maria finden heraus, wie die Dinosaurier gelebt haben." },
  { id: "6sM-Y_UPN38", ch: "SRF Kids", dur: "1:56", lang: "de", age: [8, 12], tags: "dinosaurier dino dinos aussterben asteroid meteorit weltall",
    title: "Warum sind die Dinosaurier ausgestorben?",
    text: "Ein riesiger Asteroid schlug auf der Erde ein. Kurz erklärt, was danach mit den Dinos passiert ist." },
  { id: "xmhd973zsEw", ch: "Die Maus", dur: "13:47", lang: "de", age: [5, 10], tags: "dinosaurier dino dinos saurier spinosaurus modell museum basteln",
    title: "So wird ein Dino-Modell gebaut",
    text: "Jana schaut zu, wie ein riesiges Modell vom Spinosaurus entsteht, dem größten fleischfressenden Dinosaurier." },

  { id: "T-XRrTODu_0", ch: "SRF Kids", dur: "4:47", lang: "de", age: [8, 12], tags: "weltall weltraum all sonnensystem planeten sonne erde sterne",
    title: "Wie ist unser Sonnensystem aufgebaut?",
    text: "Die Erde dreht mit anderen Planeten ihre Runden um die Sonne. Hier siehst du, wie das alles zusammenpasst." },
  { id: "-Hx_ggmlEjI", ch: "Woozle Goozle", dur: "10:03", lang: "de", age: [5, 9], tags: "weltall weltraum all sonnensystem planeten sonne erde mars jupiter",
    title: "Die Sonne und ihre acht Planeten",
    text: "Woozle erkundet unsere Heimat im Weltall: das Sonnensystem mit der Sonne und ihren acht Planeten." },
  { id: "N7ezarEYKxk", ch: "ESA (Europäische Weltraumagentur)", dur: "5:21", lang: "de", age: [6, 10], tags: "weltall weltraum all sonnensystem planeten sonne raumfahrt",
    title: "Mit Paxi durchs Sonnensystem",
    text: "Der kleine Außerirdische Paxi fliegt an allen Planeten vorbei, von den Felsplaneten nah an der Sonne bis ganz nach draußen." },

  { id: "kNodUj4s2sQ", ch: "Woozle Goozle", dur: "3:55", lang: "de", age: [5, 9], tags: "herz körper blut puls mensch gesundheit",
    title: "Wie funktioniert das Herz?",
    text: "Bumm, bumm! Woozle findet heraus, wie dein Herz arbeitet und wohin es das Blut pumpt." },
  { id: "YB2_p8f2Nr8", ch: "SRF Kids", dur: "4:03", lang: "de", age: [8, 12], tags: "herz körper blut blutkreislauf adern mensch gesundheit",
    title: "Wie funktioniert der Blutkreislauf?",
    text: "Dein Blut reist ständig durch den ganzen Körper. Hier erfährst du, wie das Herz es dabei antreibt." },
  { id: "tF9-jLZNM10", ch: "SciShow Kids", dur: "3:36", lang: "en", age: [8, 11], tags: "herz körper puls herzschlag mensch heart",
    title: "So fühlst du deinen Herzschlag",
    text: "Lerne den wichtigsten Muskel deines Körpers kennen und wie du deinen eigenen Puls messen kannst." },

  { id: "WNJy46_KKt0", ch: "Die Maus", dur: "7:22", lang: "de", age: [5, 10], tags: "bienen biene wildbienen pollen blüten insekten frühling natur",
    title: "Warum sammeln Bienen Blütenstaub?",
    text: "In der Wahner Heide leben viele Wildbienen. Im Frühling krabbeln sie aus ihren Erdlöchern und dann geht die Arbeit los." },
  { id: "ibiR74_IAwk", ch: "Der Elefant (WDR)", dur: "3:12", lang: "de", age: [4, 7], tags: "bienen biene honig imker insekten essen",
    title: "Wie kommt der Honig ins Glas?",
    text: "Eine Sachgeschichte: Hier siehst du, wie der Honig aus dem Bienenstock geerntet wird." },
  { id: "DCCUKcVEwVs", ch: "Woozle Goozle", dur: "12:57", lang: "de", age: [5, 9], tags: "bienen biene honig bienenstock insekten",
    title: "Wie machen Bienen Honig?",
    text: "Woozle holt einen ganzen Bienenstock ins Studio und will die Bienen als Haustiere behalten. Was Simón wohl dazu sagt?" },
  { id: "A4YIpGQiD3w", ch: "SciShow Kids", dur: "6:02", lang: "en", age: [8, 11], tags: "bienen biene honig insekten essen bees",
    title: "Wie machen Bienen Honig?",
    text: "Viel von unserem Essen verdanken wir den Bienen. Hier erfährst du, wie aus Blütensaft süßer Honig wird." },

  { id: "soEEoLzvS48", ch: "SRF Kids", dur: "7:18", lang: "de", age: [8, 12], tags: "gewitter blitz donner wetter wolken sturm regen",
    title: "Wie entstehen Blitz und Donner?",
    text: "Es grollt und blitzt am Himmel. Hier erfährst du, was bei einem Gewitter in den Wolken passiert." },
  { id: "7WbJeScdz68", ch: "Die Maus", dur: "4:09", lang: "de", age: [5, 10], tags: "gewitter blitz donner wetter",
    title: "Warum donnert es?",
    text: "Nach dem Blitz kommt der Donner. Die Maus erklärt, woher das laute Krachen kommt." },
  { id: "fEiVi9TB_RQ", ch: "SciShow Kids", dur: "3:38", lang: "en", age: [8, 11], tags: "gewitter blitz donner wetter thunder lightning",
    title: "Woher kommen Blitz und Donner?",
    text: "Wetter-Wissen: Warum es bei einem Gewitter blitzt und kracht." },

  { id: "JZJdtKGe2ss", ch: "SRF Kids", dur: "2:54", lang: "de", age: [8, 12], tags: "regenbogen licht farben wetter regen sonne physik",
    title: "Wie entsteht ein Regenbogen?",
    text: "Ein Regenbogen hat mit Physik zu tun! Reena erklärt, wie die bunten Farben an den Himmel kommen." },
  { id: "fJb8hdlIVy4", ch: "Woozle Goozle", dur: "5:15", lang: "de", age: [5, 9], tags: "regenbogen licht farben wetter regen sonne",
    title: "Woher kommt der Regenbogen?",
    text: "Sonne und Regen gleichzeitig: Dann kann ein Regenbogen erscheinen. Woozle zeigt, wie das genau funktioniert." },
  { id: "P-NYwFuLK_k", ch: "planet schule (ARD)", dur: "4:22", lang: "de", age: [9, 12], tags: "regenbogen licht farben physik wetter",
    title: "Warum ist der Regenbogen bunt?",
    text: "Ein Regenbogen sieht aus wie Zauberei, dahinter steckt aber Wissenschaft. Ein Spickzettel über das Licht und seine Farben." },
  { id: "Cm9ZkYTnCNE", ch: "SciShow Kids", dur: "3:17", lang: "en", age: [8, 11], tags: "regenbogen licht farben experiment rainbow",
    title: "Mach dir deinen eigenen Regenbogen",
    text: "Regenbögen gibt es nicht nur nach dem Regen. Hier lernst du, wie du selbst einen machen kannst." },

  { id: "KD9Sc6IsRPM", ch: "SRF Kids", dur: "2:23", lang: "de", age: [8, 12], tags: "wal wale buckelwal meer ozean tiere meerestiere",
    title: "Der Buckelwal, ein Riese im Meer",
    text: "Wie groß wird ein Buckelwal, wie lebt er und macht er wirklich einen Buckel? Einfach erklärt." },
  { id: "7lNud1oeAiw", ch: "Wilde Tierwelt (ARD)", dur: "21:52", lang: "de", age: [6, 11], tags: "wal wale meer ozean tiere meerestiere sprache reportage",
    title: "Wie sprechen Wale miteinander?",
    text: "Anna geht auf Entdeckungsreise und findet heraus, wie sich Wale unter Wasser verständigen." },
  { id: "GSmBYqmz4Y4", ch: "SciShow Kids", dur: "5:48", lang: "en", age: [8, 11], tags: "wal wale blauwal meer ozean tiere meerestiere whale",
    title: "Blauwale: die größten Tiere aller Zeiten",
    text: "Das größte Tier, das je gelebt hat, gibt es heute noch! Was frisst ein Blauwal und wo lebt er?" },
  { id: "-MjMfaHUfBE", ch: "Woozle Goozle", dur: "3:20", lang: "de", age: [5, 9], tags: "hai haie meer ozean tiere meerestiere fische",
    title: "Welcher ist der größte Hai der Welt?",
    text: "Woozle sucht den größten Hai im Meer. Rätst du mit?" },
  { id: "76ygiRFTWII", ch: "Wilde Tierwelt (ARD)", dur: "24:08", lang: "de", age: [6, 11], tags: "hai haie meer ozean tiere meerestiere tauchen reportage",
    title: "Mit dem Hai unter Wasser",
    text: "Anna taucht ab und lernt Haie aus der Nähe kennen. Sind sie wirklich so gefährlich?" },
  { id: "G3Byg-MYejw", ch: "Wilde Tierwelt (ARD)", dur: "24:14", lang: "de", age: [6, 11], tags: "pinguin pinguine vögel zoo tiere kälte reportage",
    title: "Praktikum bei den Pinguinen",
    text: "Anna hilft bei den Pinguinen mit und erlebt, wie die Tiere leben und versorgt werden." },
  { id: "TwfKCX_8fbA", ch: "SciShow Kids", dur: "3:45", lang: "en", age: [8, 11], tags: "pinguin pinguine eisbär wal wale kälte tiere arktis antarktis",
    title: "Wie bleiben Wale, Pinguine und Eisbären warm?",
    text: "Manche Tiere leben immer in eisiger Kälte. Jessi zeigt, welche Tricks sie gegen das Frieren haben." },

  { id: "OTh0irZ3b0I", ch: "Woozle Goozle", dur: "11:38", lang: "de", age: [6, 10], tags: "strom elektrizität steckdose energie kraftwerk technik",
    title: "Wie kommt der Strom in die Steckdose?",
    text: "Woozle schaltet alle Erfindungen gleichzeitig ein und plötzlich ist alles dunkel. Wo kommt der Strom eigentlich her?" },

  { id: "hl5kHJQM4nk", ch: "Die Maus", dur: "7:15", lang: "de", age: [5, 10], tags: "zähne zahn karies zahnarzt zähneputzen gesundheit körper",
    title: "Wie entstehen Löcher in den Zähnen?",
    text: "Christoph putzt immer fleißig. Trotzdem wird beim Zahnarzt ein Loch entdeckt! So entsteht Karies." },
  { id: "Kvhec_Eo_DE", ch: "SRF Kids", dur: "10:05", lang: "de", age: [7, 12], tags: "zähne zahn karies zähneputzen zahnbürste gesundheit körper",
    title: "Warum ist Zähneputzen so wichtig?",
    text: "Keine Lust auf Zähneputzen? Hier erfährst du, was in deinem Mund passiert und warum die Zahnbürste so wichtig ist." },

  { id: "kWX1jZ4jUoo", ch: "SRF Kids", dur: "6:12", lang: "de", age: [8, 12], tags: "pyramiden pyramide ägypten pharao gizeh geschichte altertum",
    title: "Wie wurden die Pyramiden gebaut?",
    text: "Die Pyramiden von Gizeh in Ägypten sind uralt und riesig. Wie haben die Menschen damals das nur geschafft?" },
  { id: "TV3lycy4qEA", ch: "Woozle Goozle", dur: "3:36", lang: "de", age: [5, 9], tags: "pyramiden pyramide ägypten pharao geschichte",
    title: "Pyramiden: Wie hat man die gebaut?",
    text: "Woozle staunt über die riesigen Pyramiden in Ägypten und findet heraus, wie sie gebaut wurden." },

  { id: "Hrx1-eFceWQ", ch: "Der Elefant (WDR)", dur: "3:59", lang: "de", age: [4, 7], tags: "mond vollmond halbmond mondphasen weltall nacht himmel",
    title: "Warum ist der Mond mal rund und mal halb?",
    text: "Eine Sachgeschichte über den Mond: Warum wir Vollmond oder Halbmond sehen und was die dunklen Flecken sind." },
  { id: "kQimteYWQGk", ch: "SRF Kids", dur: "5:25", lang: "de", age: [8, 12], tags: "mond vollmond halbmond neumond mondphasen weltall himmel",
    title: "Vollmond, Halbmond, Neumond",
    text: "Der Mond sieht nicht jeden Abend gleich aus. Hier erfährst du, warum es die Mondphasen gibt." },
  { id: "TPuzHx274z4", ch: "Checker Welt (BR)", dur: "24:01", lang: "de", age: [6, 11], tags: "mond weltall weltraum raumfahrt astronaut reportage checker",
    title: "Der Mond-Check mit Checker Julian",
    text: "Checker Julian will alles über den Mond herausfinden. Eine spannende Reportage für Kinder." },
  { id: "BQvo7vyCmuE", ch: "Peekaboo Kidz", dur: "6:00", lang: "en", age: [8, 11], tags: "mond mondphasen vollmond halbmond weltall moon",
    title: "Warum verändert der Mond seine Form?",
    text: "Dr. Binocs erklärt die Mondphasen, vom Neumond bis zum Vollmond." },

  { id: "nrtgdsW54nw", ch: "Der Elefant (WDR)", dur: "3:19", lang: "de", age: [4, 7], tags: "müll mülltrennung abfall recycling umwelt tonne",
    title: "Welcher Müll kommt wohin?",
    text: "Was für Müll gibt es und wie trennt man ihn richtig? Eine kurze Sachgeschichte." },
  { id: "lD6O2l95Qas", ch: "Woozle Goozle", dur: "4:32", lang: "de", age: [5, 9], tags: "müll mülltrennung abfall recycling umwelt tonne plastik",
    title: "Welcher Müll gehört in welche Tonne?",
    text: "Plastikverpackung, Papierschnipsel oder Bananenschale: Woozle sortiert den Müll und du kannst mitraten." },
  { id: "FDM4E5ij8GU", ch: "SRF Kids", dur: "8:41", lang: "de", age: [8, 12], tags: "müll recycling abfall umwelt plastik wiederverwertung",
    title: "Recycling: Was passiert mit unserem Abfall?",
    text: "Warum wird Müll wiederverwertet und wo kommt was hin? Viele Fragen zum Recycling, einfach beantwortet." },

  { id: "pREw17MO3ws", ch: "Checker Welt (BR)", dur: "24:30", lang: "de", age: [6, 11], tags: "burg burgen ritter mittelalter geschichte reportage checker",
    title: "Der Burgen-Check",
    text: "Checker Julian erkundet Burgen und findet heraus, wie die Menschen früher dort gelebt haben." },
  { id: "jeRclNOJ0R0", ch: "Der Elefant (WDR)", dur: "23:22", lang: "de", age: [4, 8], tags: "ritter rüstung burg mittelalter geschichte",
    title: "Wie schwer ist eine Ritterrüstung?",
    text: "Lauter Rittergeschichten: Monster Knöpfchen wird Ritter, und du erfährst, wie schwer so eine Rüstung ist." },
  { id: "YT4FuHDCgYw", ch: "planet schule (ARD)", dur: "13:54", lang: "de", age: [9, 12], tags: "burg burgen ritter mittelalter geschichte verteidigung",
    title: "Burgen im Mittelalter: Angriff und Abwehr",
    text: "Wie gut konnte sich eine Burg verteidigen? Alles über den Aufbau einer Burg und wozu Mauern und Türme da waren." },

  { id: "n0_jt_J095c", ch: "Woozle Goozle", dur: "4:44", lang: "de", age: [5, 9], tags: "schmetterling raupe puppe insekten verwandlung natur frühling",
    title: "Wie wird aus einer Raupe ein Schmetterling?",
    text: "Im Sommer flattern Schmetterlinge über die Wiesen. Vorher waren sie Raupen: Woozle zeigt die tolle Verwandlung." },
  { id: "LtV9bTiJ1J0", ch: "Wilde Tierwelt (BR)", dur: "14:30", lang: "de", age: [4, 8], tags: "schmetterling raupe insekten natur tiere",
    title: "Nina und die Schmetterlinge",
    text: "Nina lernt Schmetterlinge kennen: wie sie leben und was sie zum Leben brauchen." },

  { id: "-PCopvU5lf0", ch: "SRF Kids", dur: "2:18", lang: "de", age: [8, 12], tags: "klima klimawandel co2 umwelt luft erde wetter",
    title: "Was hat CO₂ mit dem Klima zu tun?",
    text: "CO₂ ist ein Gas in unserer Luft. Hier erfährst du, warum zu viel davon unser Klima verändert." },
  { id: "E7P6H5cBZrw", ch: "Woozle Goozle", dur: "3:36", lang: "de", age: [6, 10], tags: "klima klimawandel umwelt wetter unwetter",
    title: "Was macht der Klimawandel?",
    text: "Ein Unwetter bedroht Woozles Festival. Dabei finden Woozle und Simón heraus, was der Klimawandel mit dem Wetter zu tun hat." },
  { id: "4i7-h-ySBNI", ch: "Checker Welt (BR)", dur: "24:33", lang: "de", age: [8, 12], tags: "klima klimawandel umwelt reportage checker",
    title: "Der Klima-Check mit Checker Tobi",
    text: "Checker Tobi will verstehen, wie sich unser Klima verändert und was wir alle tun können." },

  { id: "JPTcNZMfirw", ch: "planet schule (ARD)", dur: "6:06", lang: "de", age: [9, 12], tags: "regenwald urwald äquator pflanzen tiere umwelt klima",
    title: "Warum ist der Regenwald so wichtig?",
    text: "Tropische Regenwälder wachsen rund um den Äquator. Hier erfährst du, warum sie für die ganze Welt so wichtig sind." },
  { id: "k2IZ5tjeE1w", ch: "Woozle Goozle", dur: "5:34", lang: "de", age: [5, 9], tags: "regenwald urwald tiere pflanzen umwelt",
    title: "Wie ist es im Regenwald?",
    text: "Woozle holt den Regenwald mitten ins Studio! Zusammen mit Simón entdeckt er Tiere und Pflanzen." },
  { id: "eJ58y5PXcaM", ch: "Wilde Tierwelt (ARD)", dur: "24:29", lang: "de", age: [6, 11], tags: "regenwald amazonas urwald tiere reportage südamerika",
    title: "Abenteuer im Amazonas-Regenwald",
    text: "Pia reist in den Amazonas-Regenwald und entdeckt wilde Tiere. Eine Reportage für Kinder." },

  { id: "S_HB5n-dTdE", ch: "Woozle Goozle", dur: "3:13", lang: "de", age: [5, 9], tags: "schlaf schlafen träume träumen nacht körper gehirn",
    title: "Warum träumen wir?",
    text: "Im Traum können wir fliegen oder haben Superkräfte. Woozle findet heraus, warum wir träumen." },
  { id: "viL7GyTUvco", ch: "SRF Kids", dur: "5:22", lang: "de", age: [8, 12], tags: "schlaf schlafen nacht körper gehirn gesundheit",
    title: "Warum ist Schlaf so wichtig?",
    text: "Während du schläfst, passiert in deinem Körper eine ganze Menge. Raphi erklärt, was genau." },

  { id: "O5d0PghXrww", ch: "Die Maus", dur: "7:25", lang: "de", age: [5, 10], tags: "feuer feuerwehr löschen brand 112 notruf",
    title: "Wie löscht man ein Feuer?",
    text: "Wenn es brennt, ruft man die 112. Johannes begleitet Felix bei der Jugendfeuerwehr und lernt, wie man Feuer löscht." },
  { id: "6LOaOvujfEA", ch: "Die Maus", dur: "22:51", lang: "de", age: [6, 10], tags: "jahreszeiten sommer winter frühling herbst sonne erde weltall astronaut tag nacht",
    title: "Warum gibt es Jahreszeiten?",
    text: "Armin und Astronaut Alexander Gerst erklären, warum es Tag und Nacht und Sommer und Winter gibt." }
];

/* Themen-Knöpfe auf der Startseite */
window.KIDEO_TOPICS = [
  ["Vulkane", "vulkan"], ["Dinosaurier", "dinosaurier"], ["Weltall", "weltall"], ["Mond", "mond"],
  ["Gewitter", "gewitter"], ["Regenbogen", "regenbogen"], ["Wale und Haie", "meer"], ["Bienen", "bienen"],
  ["Mein Körper", "körper"], ["Zähne", "zähne"], ["Ägypten", "ägypten"], ["Ritter", "ritter"],
  ["Müll", "müll"], ["Klima", "klima"], ["Regenwald", "regenwald"], ["Schlafen", "schlaf"],
  ["Feuerwehr", "feuerwehr"], ["Strom", "strom"]
];

/* Wörter, die Kinder oft anders sagen */
window.KIDEO_SYNONYMS = {
  dino: "dinosaurier", dinos: "dinosaurier", saurier: "dinosaurier", trex: "t-rex",
  weltraum: "weltall", all: "weltall", planet: "planeten", sterne: "weltall", rakete: "weltall",
  meer: "meer ozean wal hai pinguin", ozean: "meer", fisch: "hai meer", fische: "hai meer",
  koerper: "körper", korper: "körper", blut: "herz", zahn: "zähne", zaehne: "zähne",
  aegypten: "ägypten", agypten: "ägypten", pharao: "pyramiden", mumie: "ägypten",
  muell: "müll", mull: "müll", abfall: "müll", umwelt: "klima müll regenwald",
  wetter: "gewitter regenbogen klima", blitz: "gewitter", donner: "gewitter", regen: "regenbogen gewitter",
  traum: "träume", traeume: "träume", schlafen: "schlaf", feuer: "feuerwehr", brand: "feuerwehr",
  insekt: "insekten", honig: "bienen", biene: "bienen", tiere: "tiere", tier: "tiere"
};

/* Wörter, die bei der Suche nicht zählen (ohne Umlaute geschrieben) */
window.KIDEO_STOP = ("der die das den dem des ein eine einen einem einer und oder wie was warum wieso weshalb wo wer ist sind gibt es ich du mir mich zu zum zur von vom mit fuer ueber auf in im an am aus bei kann man " +
    "mein meine dein deine funktioniert funktionieren entsteht entstehen machen macht kommt kommen sieht viele alles gross groesste kleine lebt leben " +
    "wird werden haben hat sein koennen erklaert erklaerung erklaer video videos film kinder kind einfach bitte zeig zeige mehr " +
    "the a an of how why what is are for do does").split(" ");

/* Videos mit diesen Wörtern in Titel oder Beschreibung kommen nicht in die Bibliothek */
window.KIDEO_BLOCK = /\b(prank|challenge|horror|scary|grusel|creepy|unboxing|asmr|mukbang|trailer|reaction|gameplay|let'?s play|fortnite|minecraft|roblox|werbung|gewinnspiel|rabattcode|gutscheincode|promo ?code|discount code|sponsored|gesponsert)\b/i;

/* Übersetzungen für die Suche nach englischen Videos (Schlüssel ohne Umlaute) */
window.KIDEO_EN = {
  vulkan: "volcano", vulkane: "volcanoes", dinosaurier: "dinosaurs", dino: "dinosaurs", dinos: "dinosaurs", weltall: "space", weltraum: "space",
  planeten: "planets", planet: "planets", sonnensystem: "solar system", mond: "moon", sonne: "sun", sterne: "stars", gewitter: "thunderstorm",
  blitz: "lightning", regenbogen: "rainbow", wal: "whale", wale: "whales", hai: "shark", haie: "sharks", meer: "ocean animals", pinguin: "penguins",
  pinguine: "penguins", bienen: "bees", biene: "bees", honig: "honey", herz: "heart", koerper: "human body", zaehne: "teeth", zahn: "teeth",
  aegypten: "ancient egypt", pyramiden: "pyramids", ritter: "knights", burg: "castles", burgen: "castles", muell: "recycling", recycling: "recycling",
  klima: "climate change", klimawandel: "climate change", regenwald: "rainforest", schlaf: "sleep", traeume: "dreams", feuerwehr: "firefighters",
  feuer: "fire", strom: "electricity", schmetterling: "butterfly", raupe: "caterpillar", jahreszeiten: "seasons", wetter: "weather", wolken: "clouds",
  schnee: "snow", roboter: "robots", computer: "computers", internet: "internet", auge: "eyes", augen: "eyes", gehirn: "brain", knochen: "bones",
  magnet: "magnets", licht: "light", wasser: "water", erde: "earth", insekten: "insects", ameisen: "ants", spinnen: "spiders", hund: "dogs",
  hunde: "dogs", katze: "cats", katzen: "cats", pferd: "horses", pferde: "horses", elefant: "elephants", loewe: "lions", frosch: "frogs",
  baum: "trees", pflanzen: "plants", blumen: "flowers", steinzeit: "stone age", roemer: "ancient rome", wikinger: "vikings",
  flugzeug: "airplanes", rakete: "rockets", zug: "trains", auto: "cars", schiff: "ships", tiere: "animals", ozean: "ocean", fische: "fish"
};

/* Regale für die Bibliothek: [Kennung, Name, Farbe, Stichwörter, Kanäle mit Extrapunkten].
   Stichwörter ohne Umlaute. wort* = Wortanfang, *wort = irgendwo im Wort (für zusammengesetzte Wörter),
   wort! = zählt nur im Titel und in den Suchwörtern, nicht in der Beschreibung. */
window.KIDEO_SHELVES = [
  ["tiere", "Tiere", "#4f9e84",
    "zecke* blutegel* krabbe* hummer* muschel* *tier *tiere *kaefer *fisch *vogel *voegel *spinne *krabbe *schlange *kroete *katze *pferd *biene *ameise tier tiere tierwelt* tierkind* tierbab* wildtier* haustier* zoo zoos hund* katze* kater pferd* pony* vogel voegel huhn huehner kuh kuehe schwein* schaf* ziege* hase* kaninchen* igel* fuchs* wolf woelfe baer baeren baerin loewe* tiger* elefant* giraffe* affe affen gorilla* schimpans* zebra* nashorn* nilpferd* krokodil* schlange* echse* reptil* frosch* froesch* kroete* fisch* hai haie haifisch* wal wale walross delfin* pinguin* robbe* seehund* eule* adler* falke* spinne* ameise* biene* wespe* hummel* insekt* kaefer* schmetterling* raupe* schnecke* regenwurm* fledermaus* eichhoernchen* hamster* meerschweinchen* papagei* storch* ente* gans gaense* kroko* otter* biber* luchs* hirsch* reh rehe wildschwein* dachs* maulwurf* koala* kaenguru* panda* orang* lama* kamel* krake* oktopus* qualle* koralle* animal* dog dogs puppy* cat cats kitten* bird* fish fishes shark* whale* dolphin* penguin* insect* bee bees ant ants spider* butterfl* frog* snake* lion* elephant* monkey* bear bears horse* owl* bat bats octopus* turtle* schildkroet*",
    { "Wilde Tierwelt": 3, "Elefant, Tiger & Co.": 3 }],
  ["dinos", "Dinosaurier", "#f29e6b",
    "dino dinos dinosaurier* saurier* fossil* urzeit* mammut* t-rex trex flugsaurier* dinosaur*"],
  ["weltall", "Weltall", "#3d6fb6",
    "*planet *rakete weltall weltraum* planet* mond! monde mondes mondlandung* stern! sterne sternbild* sternschnuppe* rakete* astronaut* galaxi* milchstrasse mars jupiter saturn venus merkur neptun uranus pluto sonnensystem* komet* asteroid* meteor* universum raumstation* raumfahrt* teleskop* space moon* rocket* galaxy* solar universe"],
  ["erde", "Erde und Wetter", "#4fb3c4",
    "see! seen! badesee* regentropfen* atmosphaere* strand* kueste* *vulkan *wetter wetter gewitter* blitz* donner* regen regenbogen* schnee* wolke* wind winde sturm* tornado* hurrikan* orkan* vulkan* erdbeben* tsunami* berg berge gebirge* fluss fluesse meer meere ozean* wueste* insel* hoehle* gletscher* eiszeit* gestein* kristall* jahreszeit* erde erdkugel erdkern* kontinent* nordpol* suedpol* arktis* antarktis* weather volcano* earthquake* ocean* river* mountain* desert* cloud* rain snow storm*"],
  ["natur", "Pflanzen und Wald", "#a7c46a",
    "*baum *baeume *blume *pflanze pflanze* baum baeume blume* bluete* blueten samen wald waelder pilz* garten* regenwald* wiese* blatt blaetter herbst fruehling natur! moos kaktus* kakteen getreide* plant plants tree trees forest* flower* seed* leaf leaves mushroom* garden*"],
  ["umwelt", "Umwelt und Klima", "#8bbf6a",
    "*klima *muell *energie umwelt* klima* muell plastik* recycl* abfall* nachhaltig* verschmutz* naturschutz* artenschutz* artensterben* erneuerbar* windkraft* windrad* solarenergie* co2 treibhaus* klimaschutz* climate* pollution* trash garbage"],
  ["koerper", "Mein Körper", "#ef6f5a",
    "koerper* atmung* atmen herz gehirn* hirn blut* zahn zaehne* zahnarzt* zahnpasta* zahnbuerste* zahnspange* milchzahn* *zaehne autismus* adhs *krankheit *knochen *muskel *gehirn knochen* skelett* muskel* haut auge augen ohr ohren nase* lunge* magen* darm* verdauung* schlaf* traum traeume krank* krankheit* medizin* arzt* aerzt* impf* virus viren bakterie* gesund* ernaehrung* sinne! pubertaet* allergie* fieber* corona* body brain* heart* teeth tooth bone bones muscle* skin sleep* germ* virus* sick* doctor* health*"],
  ["gefuehle", "Gefühle und Miteinander", "#8b7cc8",
    "*gefuehl *freund *familie gefuehl* angst aengste wut wuetend* traurig* trauer* freude glueck* gluecklich* freund freunde freundin* freundschaft* familie* geschwister* streit* mobbing* liebe kinderrecht* respekt* mut! mutig* eifersucht* tod sterben einsam* emotion* feeling* friend* friendship* family* kindness"],
  ["experimente", "Experimente und Forschen", "#f4c15d",
    "experiment* versuch versuche physik* chemie* chemisch* magnet* elektri* strom! licht! schall luft! luftdruck kraft! kraefte schwerkraft* gravitation* atom* molekuel* reaktion* forscher* forschung* forschen wissenschaft* nachmachen science* scientist* physics chemistry magnet* electric* light! sound! matter! gravity energy!"],
  ["technik", "Technik und Fahrzeuge", "#4f6fae",
    "architektur* beton* stahl* rettungswagen* krankenwagen* abwasser* *maschine *roboter *flugzeug *schiff *motor technik* maschine* roboter* computer* internet* handy* smartphone* auto autos fahrzeug* zug! zuege eisenbahn* lok! lokomotive* flugzeug* hubschrauber* helikopter* schiff* boot! boote bagger* traktor* kran! motor* erfindung* erfinder* fabrik* herstellung* hergestellt produktion* baustelle* bruecke* tunnel* energie* kraftwerk* robot* machine* car cars train* plane* airplane* ship* boat* truck* engine* invent* technology*"],
  ["essen", "Essen und Trinken", "#e8a03c",
    "suess* suessigkeit* zutat* keks* kuchen* *kuchen *kaese *schokolade saft* *saft *gemuese essen lebensmittel* kochen* backen* brot* broetchen* kaese* milch* schokolade* obst apfel aepfel banane* gemuese* kartoffel* pommes nudel* pizza* zucker* honig* ei! eier fleisch* wurst* reis! mehl* getraenk* kakao* kaffee* tee! bonbon* gummibaer* joghurt* butter* nuss nuesse* food* eat eating cook* fruit* vegetable* bread* cheese* milk* chocolate* sugar*"],
  ["geschichte", "Geschichte", "#b07a4f",
    "geschichte! ritter* burg burgen mittelalter* roemer* roemisch* aegypt* pharao* pyramide* mumie* steinzeit* wikinger* krieg kriege weltkrieg* kaiser* koenig koenige koenigin* piraten* mauer ddr history historical ancient knight* castle* egypt* pyramid* viking* roman romans medieval"],
  ["welt", "Länder und Kulturen", "#4fb39a",
    "land! laender* reise! reisen! stadt staedte* deutschland schweiz oesterreich afrika* asien* amerika* europa* australien* china japan* indien* frankreich* italien* spanien* england brasilien* mexiko* kultur* religion* fest! feste! feiertag* weihnacht* ostern ramadan* islam* christentum judentum* juden* sprache! sprachen! flagge* country countries culture* travel* city cities christmas",
    { "Kinderweltreise": 4 }],
  ["berufe", "Berufe und Alltag", "#d9755a",
    "schule! schultag* schulweg* schulranzen* einschulung* alltag* klo toilette* putzen* waschen* *beruf *feuerwehr *polizei beruf* arbeit arbeiten job jobs feuerwehr* polizei* polizist* baecker* baeckerei* bauer bauern bauernhof* landwirt* post! krankenhaus* einkauf* supermarkt* muellabfuhr* tierarzt* tieraerzt* pilot* handwerk* tischler* schreiner* friseur* verkehr* firefighter* police* farm farmer* hospital",
    { "ORF Kids: Hallo, was machst Du?": 4 }],
  ["nachrichten", "Nachrichten und Politik", "#5c6b8a",
    "nachricht* politik* politisch* wahl wahlen demokratie* regierung* bundestag* parlament* gesetz* praesident* kanzler* minister* abstimmung* news",
    { "logo!": 3 }],
  ["mathe", "Mathe und Deutsch", "#3d8fb6",
    "woerter wort! silbe* *rechnen deutsch! grammatik* praeposition* nomen adjektiv* verben rechtschreib* diktat* gedicht* mathe* mathematik* rechnen* zahl! zahlen! zaehlen* einmaleins* addition* addieren* subtraktion* subtrahieren* multiplikation* multiplizieren* division* dividieren* geometrie* uhr uhrzeit* geld* euro* tabelle* dreieck* kreis! quadrat* rechteck* bruch! brueche* prozent* buchstabe* alphabet* lesen! schreiben! abc grammatik* math* number* count! counting shape shapes letter letters alphabet*",
    { "Lehrerschmidt Grundschule": 6 }],
  ["kunst", "Musik, Kunst und Sport", "#c06c9e",
    "*musik *sport *tanz musik* lied lieder singen* song songs instrument* trommel* gitarre* klavier* geige* orchester* tanz* tanzen kunst kuenstler* malen maler* zeichnen* basteln* bastel* farbe farben sport* fussball* schwimm* olymp* turnen* fahrrad* velo* skateboard* music* dance* paint* draw* soccer football"],
  ["geschichten", "Geschichten und Spaß", "#e9849a",
    "geschichten gutenacht* guetnachtgschichtli maerchen* lustig* witz* witze sesamstrasse elmo ernie bert grobi supergrobi kruemelmonster* kasper* story stories puppe* clown*",
    { "Sesamstraße": 3 }]
];
