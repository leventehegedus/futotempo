/** Hungarian copy for the release 2 tools. Written from scratch. */

const ZONE_ORDINALS = ['1-es', '2-es', '3-as', '4-es', '5-ös'];

/** Heart rate zone label: "1-es zóna" … "5-ös zóna" (Hungarian suffix depends on the number). */
function zoneLabel(n: number): string {
  return `${ZONE_ORDINALS[n - 1] ?? n} zóna`;
}

export const toolsMenu = {
  label: 'Eszközök',
  items: [
    { to: '/', label: 'Edzéstempók' },
    { to: '/pulzus', label: 'Pulzuszónák' },
    { to: '/idojaras', label: 'Tempó melegben' },
    { to: '/vo2max', label: 'VO₂max-becslések' },
    { to: '/kaloria', label: 'Kalóriabecslés' },
    { to: '/szel', label: 'Szélkalkulátor' },
    { to: '/lejto', label: 'Lejtőkalkulátor' },
    { to: '/korosztaly', label: 'Korosztályos értékelés' },
  ],
} as const;

/** Header links: the two main tools and the hub page that lists the rest. */
export const HUB_PATH = '/kalkulatorok';
export const headerTools = toolsMenu.items.slice(0, 2);
export const hubLabel = 'További kalkulátorok';

export const hubCopy = {
  title: 'További kalkulátorok – Tempózóna',
  titleLine1: 'További',
  titleLine2: 'kalkulátorok.',
  lead: 'Válassz egy kalkulátort. Mindegyik becslést ad, és semmit nem tárol rólad.',
  heading: 'Kalkulátorok',
  /** Short description per tool, keyed by route. */
  tiles: [
    { to: '/', description: 'Öt edzéstempó-zóna a versenyidődből vagy tempódból.' },
    {
      to: '/pulzus',
      description: 'Öt pulzuszóna az életkorodból vagy a mért maximális pulzusodból.',
    },
    { to: '/idojaras', description: 'Mennyivel érdemes lassabban futnod melegben és párában.' },
    { to: '/vo2max', description: 'Állóképességed becslése Cooper-teszttel vagy pulzusokból.' },
    {
      to: '/kaloria',
      description: 'Egy futás energiafelhasználása a távból vagy az átlagpulzusból.',
    },
    { to: '/szel', description: 'Mekkora erőfeszítésnek felel meg a tempód szélben.' },
    { to: '/lejto', description: 'Mekkora erőfeszítésnek felel meg a tempód emelkedőn és lejtőn.' },
    {
      to: '/korosztaly',
      description: 'Hova esik az időd a korodra és nemedre érvényes mércéhez képest.',
    },
  ],
} as const;

export const common = {
  clear: 'Törlés',
  optional: 'nem kötelező',
  bpm: 'ütés/perc',
  sourcesLabel: 'Források',
  helpHeading: 'Hogyan használd?',
  noMedical:
    'Ez nem orvosi tanács. Ha bizonytalan vagy az egészségi állapotodban, kérdezd meg az orvosodat.',
  notStored: 'Az itt beírt adatokat nem tároljuk, és nem kerülnek bele a linkbe.',
};

export const heartCopy = {
  title: 'Pulzuszónák – Tempózóna',
  titleLine1: 'Pulzuszónák',
  titleLine2: 'öt lépcsőben.',
  lead: 'Az életkorodból vagy a mért maximális pulzusodból kiszámoljuk az öt pulzuszónádat.',
  age: 'Életkor (év)',
  rest: 'Nyugalmi pulzus',
  restHint: 'Reggel, ébredés után, még fekve mérve.',
  measuredMax: 'Mért maximális pulzus',
  measuredMaxHint: 'Ha van terhelésből mért értéked, írd be; ilyenkor nem becsülünk.',
  method: 'Módszer',
  methods: { percentMax: 'A maximális pulzus százaléka', karvonen: 'Karvonen (tartalék)' },
  errors: {
    age: 'Felnőtteknek szól: 18 és 100 év közötti életkort adj meg.',
    rest: 'Adj meg 30 és 110 közötti nyugalmi pulzust.',
    max: 'Adj meg 100 és 230 közötti maximális pulzust.',
    restNotBelowMax: 'A nyugalmi pulzus legyen kisebb a maximálisnál.',
  },
  resultsHeading: 'A pulzuszónáid',
  hrMaxMeasured: 'Maximális pulzus (mért)',
  hrMaxEstimated: 'Maximális pulzus (becsült)',
  hrMaxEstimateNote:
    'Tanaka-képlettel becsülve (208 − 0,7 × életkor). Ez átlagos érték: egyénenként jelentősen eltérhet a valóditól.',
  zone: zoneLabel,
  /** One entry per heart rate zone, from lowest to highest. */
  zoneInfo: [
    {
      name: 'Nagyon könnyű',
      goal: 'Bemelegítés, levezetés és aktív pihenés. Alig érzed a terhelést.',
      details: [
        'Olyan könnyű, hogy közben gond nélkül, hosszan tudsz beszélgetni. Egy lendületes séta is felviheti ide a pulzust: a szív a nyugalminál többet dolgozik, de az izmokat alig terheled.',
        'Ide tartozik a bemelegítés, a levezetés, a regeneráló kocogás és a pihenőnapi mozgás, akár kerékpár vagy úszás is. Nem új ingert ad, hanem segít feldolgozni a kemény edzéseket, és gyorsítja a helyreállást.',
        'A leggyakoribb hiba, hogy a regeneráló futás túl gyorsra sikerül. Ilyenkor nem pihensz, csak tovább fáradsz, és a következő kemény edzés látja kárát. Itt a lassabb a jobb: ha kell, sétálj közbe bátran.',
      ],
    },
    {
      name: 'Könnyű, alapozó',
      goal: 'Az alap-állóképesség építése. Ebben telik a hosszú, nyugodt futások nagy része.',
      details: [
        'Kényelmes, beszélgetős tempó, amit akár órákig is fenn tudsz tartani anélkül, hogy elfáradnál. Sokan túl lassúnak érzik, ezért öntudatlanul gyorsítanak, és kicsúsznak belőle.',
        'Ez az alap, amire minden más épül. Erősíti a szívet, növeli az izmokban az energiát termelő sejtrészek (mitokondriumok) számát, és megtanítja a szervezetet a zsírt is hatékonyabban felhasználni. Közben az ízületek és az inak is fokozatosan hozzászoknak a terheléshez.',
        'Ide tartozik a könnyű futások és a hosszú futás nagy része, különösen az alapozó időszakban, amikor a heti edzésmunka zöme itt telik. Kevés fáradtságot okoz, így marad erőd a keményebb napokra. A zónahatár nem éles: ha néhány ütéssel fölé kerülsz, attól még nem rontottad el az edzést.',
      ],
    },
    {
      name: 'Közepes',
      goal: 'Egyenletes, tempósabb aerob munka, amely a szívet és a keringést is jobban terheli.',
      details: [
        'Kellemesen nehéz: már csak rövid mondatokra futja, a légzésed mélyebb és ütemesebb, az izmaidban is érzed a munkát. Kitartóan még tartható, de figyelmet kíván.',
        'Javítja az aerob teljesítőképességet és az izmok állóképességét, és fejleszti azt a képességet, hogy a szervezet eltakarítsa a terhelés közben keletkező anyagcseretermékeket. A hosszabb versenyeket, akár a maratont is jellemzően már ebben a zónában vagy efölött futják.',
        'Jól illik egy fokozódó futás második felébe, vagy hosszabb, egyenletes futásként a tempósabb edzések előkészítésére. Vigyázz, hogy ne ez legyen minden futásod alapértelmezett tempója: túl kemény ahhoz, hogy pihentessen, de kevés ahhoz, hogy a legnagyobb ingert adja.',
      ],
    },
    {
      name: 'Kemény',
      goal: 'A versenytempó környéke. Itt tanulod hosszabban tartani a kemény, de még kontrollált terhelést.',
      details: [
        'Kemény, de kontrollált erőfeszítés: legfeljebb néhány szót tudsz mondani, a légzésed hangos és szapora. Egy rövidebb versenyen, például egy 5 km-es futáson tartható ilyen intenzitás.',
        'Ez a küszöbedzések zónája. Feljebb tolja azt a határt, ameddig a szervezet még győzi feldolgozni a keletkező tejsavat, így gyorsabb tempót tudsz hosszabb ideig fenntartani. Fejleszti a gyorsasági állóképességet és a tartós teljesítményt.',
        'Jellemző edzései a tempófutás, a küszöbfutás, a rövid pihenőkkel futott hosszabb ismétlések és a dombfutások. Nagy terhelés, ezért a heti edzésmunkának csak kisebb része legyen, könnyű napokkal körülvéve. A fejlődést fokozatosan, hétről hétre építsd.',
      ],
    },
    {
      name: 'Maximális',
      goal: 'Rövid, nagyon kemény szakaszok a gyorsaságért és a maximális oxigénfelvételért.',
      details: [
        'Teljes vagy közel teljes erőbedobás: beszélni nem tudsz, a légzésed kapkodó, és csak rövid ideig bírod. A pulzus késve követi a terhelést, ezért egy rövid szakasz végére érhet csak fel ide. Edzett futók egy 5 km-es versenyt a zóna alsó részén is végigfuthatnak.',
        'Fejleszti a maximális oxigénfelvételt, a gyorsaságot és az izmok idegi vezérlését, vagyis a robbanékonyságot. Megtanít arra is, hogy fáradtan is tartsd a technikát.',
        'Rövid, legfeljebb néhány perces, gyors ismétlésekkel és hosszabb pihenőkkel érdemes edzeni. Ez a legnagyobb terhelés, ezért ez kívánja a legtöbb regenerációt: csak kipihenten, alapos bemelegítés után végezd, és kezdőként előbb építs biztos alapot a könnyebb zónákban. Ha bármilyen egészségügyi kérdésed van, előbb kérd orvos tanácsát.',
      ],
    },
  ],
  notPaceZones:
    'Ez az öt pulzuszóna nem ugyanaz, mint az edzéstempók öt zónája, és nem lehet egyiket a másikra fordítani.',
  influences:
    'A meleg, a koffein, a kevés folyadék, a fáradtság és a stressz is megemeli a pulzust, ezért ugyanannál a tempónál napról napra más lehet.',
  help: [
    'A maximum %-a módszer csak a maximális pulzusból számol. A Karvonen-módszer a nyugalmi pulzust is figyelembe veszi, ezért ahhoz azt is add meg.',
    'Ha van mért maximális pulzusod, az pontosabb az életkorból becsült értéknél. Maximális terhelést csak egészségesen és edzetten végezz.',
    'A zónák határait egész ütésszámra kerekítjük.',
    'A pulzus mellett az érzésre is figyelj: ha beszélni is tudsz közben, az jó jelzés a könnyű zónákra. Az órák pulzusmérése tévedhet, ezért egy-egy furcsa érték miatt ne aggódj.',
  ],
  sources: [
    {
      label:
        'Tanaka, Monahan, Seals: Age-predicted maximal heart rate revisited, J Am Coll Cardiol 2001',
      href: 'https://pubmed.ncbi.nlm.nih.gov/11153730/',
    },
  ],
};

export const weatherCopy = {
  title: 'Tempó melegben – Tempózóna',
  titleLine1: 'Meleg van?',
  titleLine2: 'Igazítsd a tempót.',
  lead: 'A hőmérsékletből és a páratartalomból megbecsüljük, mennyivel lassabban érdemes futnod. Erős napra vagy csúszós talajra hőmérséklet nélkül is kapsz figyelmeztetést.',
  temp: 'Hőmérséklet (°C)',
  rh: 'Relatív páratartalom (%)',
  pace: 'Tervezett tempó (perc/km)',
  pacePlaceholder: 'pl. 5:00',
  distance: 'Táv (km)',
  session: 'Edzés típusa',
  sessions: { continuous: 'Folyamatos', repetitions: 'Ismétlések' },
  optionalHeading: 'További körülmények',
  sun: 'Erős napsütés',
  slippery: 'Csúszós talaj (hó, jég, sár)',
  errors: {
    temp: 'Adj meg −30 és 50 °C közötti hőmérsékletet.',
    rh: 'A páratartalom 1 és 100 % között legyen.',
    pace: 'Így add meg: 5:00 (perc:másodperc kilométerenként).',
    distance: 'Kilométerben add meg, például 10 vagy 21,0975.',
  },
  resultsHeading: 'Becslés a mai körülményekre',
  slowdown: 'Várható lassulás',
  adjustedPace: 'Hőséghez igazított tempó',
  finish: 'Várható idő a távon',
  halfNote: 'Ismétléses edzésnél a százalék felével számolunk.',
  tooHot:
    'Ilyen melegben és párában nem javasolt kemény edzést futni. Nem adunk céltempót: ha futsz, fuss rövidet, lassan, érzésre, és igyál eleget.',
  noSlowdown: 'Ezen a hőmérsékleten és páratartalom mellett nem kell lassítanod.',
  rangeNote:
    'Tartományt mutatunk, nem egyetlen számot: a hőség mindenkit másképp visel. Az első kilométereken figyeld az érzéseidet.',
  credit:
    'A lassulás mértéke Mark Hadley edző hőmérséklet + harmatpont táblázatán alapul. Ez edzői tapasztalati szabály, nem kutatási eredmény.',
  warningsHeading: 'Amire még figyelj',
  noHeatInput:
    'Hőmérséklet, páratartalom és tempó nélkül lassulást nem számolunk, csak az alábbiakra figyelmeztetünk.',
  warnings: {
    sun: 'Erős napon a test jobban melegszik, mint amit a hőmérséklet mutat. Számíts nagyobb lassulásra, válassz árnyékos útvonalat, és viselj sapkát.',
    slippery:
      'Csúszós talajon a biztonság fontosabb a tempónál. Rövidíts a lépéseiden, és a gyors részeket halaszd jobb időre.',
    cold: 'Fagypont alatt öltözz rétegesen, a bemelegítés legyen hosszabb, és a kemény szakaszok előtt hagyj időt az átmelegedésre.',
  },
  help: [
    'A harmatpontot a hőmérsékletből és a relatív páratartalomból számoljuk (Magnus-képlet). Minél magasabb, annál nehezebben hűl a tested.',
    'A hőmérsékletet és a harmatpontot (°C) összeadjuk, ebből olvassuk ki a lassulás tartományát.',
    'A szél, a napsütés, a csúszós talaj, és a hideg csak figyelmeztetést kapcsol be; ezekre nem számolunk százalékot.',
  ],
  sources: [
    {
      label: 'Mark Hadley: Temperature + dew point (Maximum Performance Running, 2013)',
      href: 'https://maximumperformancerunning.blogspot.com/2013/07/temperature-dew-point.html',
    },
  ],
};

export const vo2Copy = {
  title: 'VO₂max-becslések – Tempózóna',
  titleLine1: 'Két becslés',
  titleLine2: 'a VO₂max-ra.',
  lead: 'A VO₂max azt mutatja, hogy kemény terhelés közben a szervezeted percenként legfeljebb mennyi oxigént tud felhasználni, testsúlykilogrammonként. Az állóképesség egyik fő jellemzője: magasabb értékkel általában gyorsabb tempót tudsz tovább fenntartani. Ha időnként megbecsülöd, láthatod, hogyan fejlődik az edzettséged. Itt két egyszerű módon becsülheted meg, laborvizsgálat nélkül.',
  unit: 'ml/kg/perc',
  cooper: {
    heading: '12 perces (Cooper-) teszt',
    intro:
      'Fuss 12 percig olyan gyorsan, amennyire egyenletesen bírod, és mérd meg a megtett távot.',
    metres: 'Megtett táv 12 perc alatt (m)',
    error: 'Adj meg 1000 és 5000 méter közötti távot.',
    limits:
      'A tesztet sík, pontosan kimért pályán érdemes futni. Az eredmény sokat függ a tempóbeosztástól és a napi formától.',
  },
  uth: {
    heading: 'Pulzusalapú VO₂max-becslés',
    intro: 'A mért maximális és a nyugalmi pulzus arányából számol.',
    max: 'Mért maximális pulzus',
    rest: 'Nyugalmi pulzus',
    errors: {
      max: 'Adj meg 100 és 230 közötti, mért maximális pulzust.',
      rest: 'Adj meg 30 és 110 közötti nyugalmi pulzust.',
      order: 'A nyugalmi pulzus legyen kisebb a maximálisnál.',
    },
    limits:
      'A képletet egy kis csoport jól edzett, 21–51 éves férfin vizsgálták, ezért másokra kevésbé megbízható. Csak mért maximummal működik, az életkorból becsült érték itt nem használható.',
    safety:
      'Maximális pulzust csak akkor mérj, ha egészséges és edzett vagy. Ha bizonytalan vagy, előbb kérdezd meg az orvosodat.',
  },
  help: [
    'Mindkét módszer becslés. A valódi VO₂max-ot laborban, gázcsere-méréssel lehet megmérni.',
    'Nem adunk életkor vagy nem szerinti minősítést (például „jó” vagy „kiváló”).',
  ],
  sources: [
    { label: 'Cooper, K. H.: A means of assessing maximal oxygen intake, JAMA 1968', href: null },
    {
      label:
        'Uth, Sørensen, Overgaard, Pedersen: Estimation of VO2max from the ratio between HRmax and HRrest, Eur J Appl Physiol 2004',
      href: null,
    },
  ] as { label: string; href: string | null }[],
};

export const energyCopy = {
  title: 'Kalóriabecslés – Tempózóna',
  titleLine1: 'Mennyi energiát',
  titleLine2: 'használtál el?',
  lead: 'Becslés a futás energiafelhasználására a táv vagy az átlagpulzus alapján.',
  mode: 'Mi alapján számoljunk?',
  modes: { distance: 'Táv alapján', heartRate: 'Átlagpulzus alapján' },
  weight: 'Testsúly (kg)',
  distance: 'Táv (km)',
  duration: 'Időtartam',
  durationPlaceholder: 'pl. 45:00 vagy 1:10:00',
  sex: 'Nem',
  sexes: { male: 'Férfi', female: 'Nő' },
  age: 'Életkor (év)',
  hr: 'Átlagpulzus',
  errors: {
    weight: 'Adj meg 30 és 250 kg közötti testsúlyt.',
    distance: 'Adj meg 0,1 és 200 km közötti távot.',
    duration: 'Így add meg: 45:00 vagy 1:10:00 (legfeljebb 24 óra).',
    age: 'Felnőtteknek szól: 18 és 100 év közötti életkort adj meg.',
    hr: 'Adj meg 60 és 220 közötti átlagpulzust.',
  },
  resultsHeading: 'Becsült energiafelhasználás',
  net: 'Nettó (a futás többlete)',
  gross: 'Bruttó (nyugalmi energiával együtt)',
  perMin: 'Percenként (bruttó)',
  kcal: 'kcal',
  grossNeedsDuration: 'A bruttó értékhez add meg az időtartamot is.',
  outOfRange:
    'Ezekkel az adatokkal a képlet a saját érvényességi tartományán kívül esik, ezért nem adunk becslést.',
  outsideStudy:
    'A képletet 18–45 éves, 47–120 kg-os, rendszeresen edző felnőtteken vizsgálták. Az adataid ezen kívül esnek, ezért a becslés kevésbé megbízható.',
  distanceNote:
    'Sík terepre érvényes közelítés: nagyjából 1 kcal testsúlykilogrammonként és kilométerenként.',
  caveat:
    'Egyenletes, közepes intenzitású futásra és felnőttekre szól. Az egyéni eltérés nagy lehet. Nem fogyási tanács, és nem váltjuk át ételre vagy testzsírra.',
  help: [
    'A nettó érték a futás miatti többletenergia. A bruttó ehhez hozzáadja azt is, amit nyugalomban is elhasználtál volna ennyi idő alatt (nagyjából 1 kcal testsúlykilogrammonként óránként).',
    'A pulzus alapú becslés az átlagpulzusodból, a nemedből, a testsúlyodból és az életkorodból számol. Egyenletes edzésnél pontosabb, mint váltakozó tempónál.',
  ],
  sources: [
    {
      label:
        'Keytel et al.: Prediction of energy expenditure from heart rate monitoring during submaximal exercise, J Sports Sci 2005',
      href: 'https://pubmed.ncbi.nlm.nih.gov/15966347/',
    },
  ] as { label: string; href: string | null }[],
};

export const ageGradeCopy = {
  title: 'Korosztályos értékelés – Tempózóna',
  titleLine1: 'Mennyit ér az idő',
  titleLine2: 'a korodban?',
  lead: 'A korosztályos értékelés a versenyidődet a korodra és nemedre érvényes mércéhez viszonyítja. Add meg az életkorodat, a távot és az idődet, megmutatjuk, hány százalékát éred el a mércének, és mit érne ugyanez az eredmény a legjobb futóéveidben.',
  sex: 'Nem',
  sexes: { male: 'Férfi', female: 'Nő' },
  age: 'Életkor (év)',
  ageHint: 'Egész évben, 5 és 100 között.',
  distance: 'Táv (km)',
  distanceHint: 'Kilométerben, 5 és 42,2 között, vagy válassz alul.',
  presets: 'Gyakori távok',
  time: 'Idő',
  timePlaceholder: 'pl. 50:00 vagy 1:45:00',
  timeHint: 'Perc:másodperc vagy óra:perc:másodperc.',
  errors: {
    age: 'Egész évet adj meg 5 és 100 között.',
    distance: 'A táv 5 km és a maraton (42,2 km) között legyen.',
    time: 'Így add meg: 50:00 vagy 1:45:00; az átlagtempó 2:00 és 15:00 /km között legyen.',
  },
  inputsHeading: 'A megadott adatok',
  resultsHeading: 'A korosztályos eredményed',
  percent: 'Korosztályos teljesítmény',
  equivalentTime: 'Korosztályos egyenértékű idő',
  ageStandard: 'A korosztályod mércéje',
  openStandard: 'A legjobb korosztály mércéje',
  factor: 'Korosztályi szorzó',
  sameScoreHeading: 'Ugyanez a százalék más távokon',
  sameScoreNote: (percent: string, age: string) =>
    `Ennyi idő alatt kellene lefutnod az egyes távokat, hogy ugyanekkora, ${percent}%-os korosztályos teljesítményt érj el ${age} évesen. A kiemelt sor a megadott távod.`,
  columns: { distance: 'Táv', time: 'Idő', pace: 'Tempó' },
  resultExplanation:
    'A százalék azt mutatja meg, hogy az idődet a korodra és nemedre érvényes mércéhez képest hol helyezi el: 100% azt jelenti, hogy pontosan a mércét futottad, efölött jobbat. Az egyenértékű idő azt adja meg, mennyi idő érne ugyanennyit a legjobb futóéveknek megfelelő korosztályban: az idődet megszorozzuk a korosztályi szorzóval. A szorzó a legjobb korosztály és a te korosztályod mércéjének hányadosa.',
  help: [
    'A mércék a korosztályonként és távonként ismert legjobb teljesítményekből készültek. A százalék a te korodra és nemedre érvényes mérce és az idő hányadosa; a legjobb futóévek (kb. 22–29 év) mércéje az alap, amihez a szorzót viszonyítjuk.',
    'A táblázat 5 km és a maraton között 15 távra ad mércét (köztük a 6, 8, 10, 12, 15, 20, 25 és 30 km, a félmaraton, és négy mérföldes táv). Az ezek közé eső távokat a számológép a két szomszédos táblázati táv között számolja ki.',
    'A táblázat országúti futásra készült. Pályaversenyhez (stadionban), ultratávhoz és 5 km-nél rövidebb távhoz más mérce kell, ezeket itt nem számoljuk. A 100%-nál jobb eredmény lehetséges, ha a mércénél jobbat futottál.',
    'A kisebb különbségek a táblázat kiadásától is függnek: itt a 2025-ös táblázat szerepel, a régebbi (például a 2020-as) kiadásra épülő számológépek kicsit mást mutathatnak ugyanarra az eredményre.',
  ],
  sources: [
    {
      label:
        'Alan Jones, Tom Bernhard: Road running age-grade standards, 2025 edition (a USATF Masters Long Distance Running Council hagyta jóvá 2025-ben), nyilvános tulajdonú (CC0) táblázatok',
      href: 'https://github.com/AlanLyttonJones/Age-Grade-Tables',
    },
  ],
};

export const gradientCopy = {
  title: 'Lejtőkalkulátor – Tempózóna',
  titleLine1: 'Mennyit ér a tempód',
  titleLine2: 'dombon?',
  lead: 'Emelkedőn ugyanahhoz a tempóhoz több erőfeszítés kell, lejtőn kevesebb. Add meg a tempódat és azt, mennyit emelkedsz vagy ereszkedsz, megmutatjuk, mekkora erőfeszítésnek felel meg mindez sík terepen.',
  pace: 'Tempó (perc/km)',
  pacePlaceholder: 'pl. 5:00',
  paceHint: 'Perc:másodperc kilométerenként, ahogy az óra mutatja (a vízszintes távra).',
  mode: 'Mit adsz meg?',
  modes: { elevation: 'Szintkülönbség 1 km-en', slope: 'Lejtő meredeksége' },
  elevation: 'Szintkülönbség 1 km-en (m)',
  elevationShort: 'Szintkülönbség',
  elevationHint:
    'Ennyi métert emelkedsz (pozitív) vagy ereszkedsz (negatív) egy kilométeren, például 60 (ez 6%-os lejtő) vagy −40. Hullámzó útvonalon a teljes emelkedés nagyobb, mint a tényleges lejtés: egyenletes emelkedőhöz vagy lejtőhöz való.',
  gradient: 'Lejtő (%)',
  gradientHint:
    'Emelkedőnél pozitív, lejtőnél negatív szám, például 6 (ez 60 m szintkülönbség 1 km-en) vagy −4.',
  errors: {
    pace: 'Így add meg: 5:00 (perc:másodperc kilométerenként), 2:00 és 15:00 között.',
    elevation: 'Adj meg −450 és 450 közötti értéket méterben.',
    gradient: 'Adj meg −45 és 45 közötti meredekséget (százalékban).',
  },
  inputsHeading: 'A megadott adatok',
  resultsHeading: 'A lejtő hatása erre a tempóra',
  equivalentPace: 'Ennek megfelelő tempó sík terepen',
  harder: 'Ennyivel nehezebb, mint sík terepen',
  easier: 'Ennyivel könnyebb, mint sík terepen',
  hypothetical:
    'Ez egy hipotetikus emelkedő (vagy lejtő): a számítás egyenletes meredekséggel számol egy teljes kilométeren át. A valóságban az eredmény eltérhet attól függően, hogy mennyire egyenletes az emelkedő, és attól is, hogy terepen futsz-e (talaj, lépéstechnika), vagy burkolt úton.',
  resultExplanation:
    'Az első szám azt mutatja, mekkora erőfeszítésnek felel meg a megadott tempó ezen a lejtőn: ha sík terepen futnál ugyanakkora erőfeszítéssel, nagyjából ezt a tempót tudnád tartani. A második szám ugyanezt fejezi ki százalékban, a síkon megszokott erőfeszítéshez képest. Emelkedőn mindkét szám azt jelzi, hogy többet kell dolgoznod ugyanazért a tempóért; lejtőn épp fordítva, kevesebbet.',
  help: [
    'A számítás futópadon mért energiafogyasztásra épül: a vizsgálatban a futás költsége a lejtő meredekségétől függött, a sebességtől nem. Ezért a síkra átszámított tempó a lejtős és a sík költség hányadosából adódik.',
    'A lejtő nem lineárisan számít. Emelkedőn a költség egyre gyorsabban nő; lejtőn eleinte csökken (a legolcsóbb futás a mérések szerint −20% körül van), meredekebben viszont ismét emelkedik, mert a fékezés is megterheli az izmokat.',
    'A tempót kilométerenként add meg úgy, ahogy az óra mutatja, vagyis vízszintes távra. A meredekség a szintemelkedés és a vízszintes táv hányadosa százalékban: 100 méteren 6 métert emelkedő út 6%. Ezért 1 km-en 60 m szintkülönbség pontosan 6%-os lejtő.',
    'A vizsgálatban tíz, hegyifutásban jártas férfi futott futópadon, −45% és +45% között. Más futóknál, kezdőknél vagy valódi terepen (talaj, lépéstechnika, a lejtő változása) az eredmény eltérhet.',
  ],
  sources: [
    {
      label:
        'Minetti, Moia, Roi, Susta, Ferretti: Energy cost of walking and running at extreme uphill and downhill slopes, J Appl Physiol 2002',
      href: 'https://doi.org/10.1152/japplphysiol.01177.2001',
    },
  ],
};

export const windCopy = {
  title: 'Szélkalkulátor – Tempózóna',
  titleLine1: 'Mennyit számít',
  titleLine2: 'a szél?',
  lead: 'Szembeszélben ugyanahhoz a tempóhoz több erőfeszítés kell, hátszélben kevesebb. Add meg a tempódat, a szél erősségét és irányát, megmutatjuk, mekkora erőfeszítésnek felel meg mindez szélcsendben.',
  pace: 'Tempó (perc/km)',
  pacePlaceholder: 'pl. 5:00',
  weight: 'Testsúly (kg)',
  weightHint: 'Ha üresen hagyod, 70 kg-mal számolunk.',
  wind: 'Szélsebesség (km/h)',
  direction: 'Szél iránya hozzád képest (a kör tetején te futsz felfelé)',
  directionShort: 'Szélirány',
  directionCategories: {
    head: 'szembeszél',
    headQuarter: 'enyhe szembeszél',
    cross: 'oldalszél',
    tailQuarter: 'enyhe hátszél',
    tail: 'hátszél',
  },
  inputsHeading: 'A megadott adatok',
  terrain: 'Hol mérték a szelet?',
  terrains: {
    rural: 'Vidék, nyílt terep',
    suburbs: 'Elővárosi, fás terület',
    city: 'Városi beépítés',
  },
  terrainHint:
    'A szélmérés 10 m magasan történik, te lejjebb futsz: ott a szél gyengébb. Ez a terep alapján korrigálja a megadott szélsebességet.',
  errors: {
    pace: 'Így add meg: 5:00 (perc:másodperc kilométerenként), 2:00 és 15:00 között.',
    wind: 'Adj meg 0 és 150 km/h közötti szélsebességet.',
    weight: 'Adj meg 30 és 200 kg közötti testsúlyt.',
  },
  resultsHeading: 'A szél hatása erre a tempóra',
  equivalentPace: 'Ennek megfelelő tempó szélcsendben',
  harder: 'Ennyivel nehezebb, mint szélcsendben',
  easier: 'Ennyivel könnyebb, mint szélcsendben',
  noChange:
    'Pontosan oldalszélnél is marad hatás: a szél ekkor is megnöveli a levegővel szembeni relatív sebességedet, nem csak a szembeszél- és hátszél-irányokban.',
  resultExplanation:
    'Az első szám azt mutatja, mekkora erőfeszítésnek felel meg a megadott tempó ebben a szélben: ha szélcsendben futnál ugyanakkora erőfeszítéssel, nagyjából ezt a tempót tudnád tartani. A második szám ugyanezt fejezi ki százalékban, a szélcsendben megszokott erőfeszítéshez képest. Szembeszélben mindkét szám azt jelzi, hogy többet kell dolgoznod ugyanazért a tempóért; hátszélben épp fordítva, kevesebbet.',
  help: [
    'A szél hatását vektorként számoljuk: a szembeszél-összetevő és az oldalszél-összetevő együtt adja ki azt a sebességet, amivel a levegőhöz képest valójában haladsz; ebből csak a haladási irányba eső rész számít erőfeszítésnek. Ezért pontosan oldalszélnél is marad egy kis hatás.',
    'A légellenállásból adódó erőt a testsúlyodból becsült homlokfelületből számoljuk, majd ebből a többletköltséget (Da Silva et al., 2022). Ezért kér a számológép testsúlyt is.',
    'A "megfelelő tempó" ugyanabból az elvből indul ki, mint a számológép futásgazdaságossági modellje: megkeressük, szélcsendben milyen tempó igényelne ugyanannyi energiát.',
  ],
  sources: [
    {
      label:
        'Livingston, Lee: Body surface area prediction in normal-weight and overweight/obese adults, Metabolism 2001 (testfelület a testsúlyból)',
      href: 'https://pubmed.ncbi.nlm.nih.gov/11500314/',
    },
    {
      label:
        'Da Silva et al.: Metabolic cost of overcoming a horizontal opposing force, 2022 (erő–energiaköltség összefüggés)',
      href: null,
    },
    {
      label: 'Wind profile power law (terepi szélsebesség-korrekció a mérési magasságból)',
      href: 'https://en.wikipedia.org/wiki/Wind_profile_power_law',
    },
  ] as { label: string; href: string | null }[],
};
