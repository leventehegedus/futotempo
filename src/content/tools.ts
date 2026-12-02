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
  restHint: 'Reggel, ébredés után, még fekve mérve. A Karvonen-módszerhez kell.',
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
    },
    {
      name: 'Könnyű, alapozó',
      goal: 'Az alap-állóképesség építése. Ebben telik a hosszú, nyugodt futások nagy része.',
    },
    {
      name: 'Közepes',
      goal: 'Egyenletes, tempósabb aerob munka, amely a szívet és a keringést is jobban terheli.',
    },
    {
      name: 'Kemény',
      goal: 'A versenytempó környéke. Itt tanulod hosszabban tartani a kemény, de még kontrollált terhelést.',
    },
    {
      name: 'Maximális',
      goal: 'Rövid, nagyon kemény szakaszok a gyorsaságért és a maximális oxigénfelvételért.',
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
  lead: 'A hőmérsékletből és a páratartalomból megbecsüljük, mennyivel lassabban érdemes futnod. Szélre, erős napra, csúszós talajra vagy rossz levegőre hőmérséklet nélkül is kapsz figyelmeztetést.',
  temp: 'Hőmérséklet (°C)',
  rh: 'Relatív páratartalom (%)',
  pace: 'Tervezett tempó (perc/km)',
  pacePlaceholder: 'pl. 5:00',
  distance: 'Táv (km)',
  session: 'Edzés típusa',
  sessions: { continuous: 'Folyamatos', repetitions: 'Ismétlések' },
  optionalHeading: 'További körülmények',
  wind: 'Szélsebesség (km/h)',
  sun: 'Erős napsütés',
  slippery: 'Csúszós talaj (hó, jég, sár)',
  eaqi: 'Európai levegőminőségi index',
  eaqiNone: 'Nincs megadva',
  eaqiLevels: ['Jó', 'Elfogadható', 'Közepes', 'Rossz', 'Nagyon rossz', 'Rendkívül rossz'],
  errors: {
    temp: 'Adj meg −30 és 50 °C közötti hőmérsékletet.',
    rh: 'A páratartalom 1 és 100 % között legyen.',
    pace: 'Így add meg: 5:00 (perc:másodperc kilométerenként).',
    distance: 'Kilométerben add meg, például 10 vagy 21,0975.',
    wind: 'Adj meg 0 és 150 km/h közötti szélsebességet.',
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
    wind: 'Szélben a tempó nem mérvadó: szembeszélben lassabb, hátszélben gyorsabb leszel ugyanakkora erőfeszítéssel. Ilyenkor futás érzésre.',
    sun: 'Erős napon a test jobban melegszik, mint amit a hőmérséklet mutat. Számíts nagyobb lassulásra, válassz árnyékos útvonalat, és viselj sapkát.',
    slippery:
      'Csúszós talajon a biztonság fontosabb a tempónál. Rövidíts a lépéseiden, és a gyors részeket halaszd jobb időre.',
    cold: 'Fagypont alatt öltözz rétegesen, a bemelegítés legyen hosszabb, és a kemény szakaszok előtt hagyj időt az átmelegedésre.',
    airQuality:
      'Rossz levegőminőségnél érdemes rövidebb vagy könnyebb edzést tartani, esetleg beltérben futni. Ha légúti panaszod van, légy különösen óvatos.',
  },
  help: [
    'A harmatpontot a hőmérsékletből és a relatív páratartalomból számoljuk (Magnus-képlet). Minél magasabb, annál nehezebben hűl a tested.',
    'A hőmérsékletet és a harmatpontot (°C) összeadjuk, ebből olvassuk ki a lassulás tartományát.',
    'A szél, a napsütés, a csúszós talaj, a hideg és a levegőminőség csak figyelmeztetést kapcsol be; ezekre nem számolunk százalékot.',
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

export const windCopy = {
  title: 'Szélkalkulátor – Tempózóna',
  titleLine1: 'Mennyit számít',
  titleLine2: 'a szél?',
  lead: 'Szembeszélben ugyanahhoz a tempóhoz több erőfeszítés kell, hátszélben kevesebb. Add meg a tempódat, a szél erősségét és irányát, megmutatjuk, mekkora erőfeszítésnek felel meg mindez szélcsendben.',
  pace: 'Tempó (perc/km)',
  pacePlaceholder: 'pl. 5:00',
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
    open: 'Nyílt terep (mező, vízpart)',
    rural: 'Vidék, elszórt akadályokkal',
    suburban: 'Elővárosi, fás terület',
    urban: 'Városi beépítés',
  },
  terrainHint:
    'A szélmérés 10 m magasan történik, te lejjebb futsz: ott a szél gyengébb. Ez a terep alapján korrigálja a megadott szélsebességet.',
  errors: {
    pace: 'Így add meg: 5:00 (perc:másodperc kilométerenként), 2:00 és 15:00 között.',
    wind: 'Adj meg 0 és 150 km/h közötti szélsebességet.',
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
    'A légellenállás okozta többletköltség a futó és a szél együttes (relatív) sebességének négyzetével nő (Pugh, 1971). Szélcsendben ez adja a futás össz-energiaköltségének egy kis, állandónak vett hányadát minden tempónál.',
    'A "megfelelő tempó" ugyanazt az oxigénigény-modellt használja, mint az edzéstempóid (Daniels–Gilbert).',
    'Nagyon lassú tempónál és erős szélnél a becslés eltúlozhatja a hatást: ilyenkor inkább tájékozódásra használd, mint pontos számra.',
  ],
  sources: [
    {
      label:
        'Pugh, L. G. C. E.: The influence of wind resistance in running and walking and the mechanical efficiency of work against horizontal or vertical forces, J Physiol 1971',
      href: 'https://pubmed.ncbi.nlm.nih.gov/5574828/',
    },
    {
      label:
        'Pugh, L. G. C. E.: Oxygen intake in track and treadmill running with observations on the effect of air resistance, J Appl Physiol 1970',
      href: 'https://pubmed.ncbi.nlm.nih.gov/5532903/',
    },
    {
      label: 'Wind profile power law (terepi szélsebesség-korrekció a mérési magasságból)',
      href: 'https://en.wikipedia.org/wiki/Wind_profile_power_law',
    },
  ] as { label: string; href: string | null }[],
};
