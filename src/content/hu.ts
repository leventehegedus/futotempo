/**
 * All Hungarian UI copy. Zone explanations are a DRAFT awaiting the coach's review
 * (see docs/DECISIONS.md). Written from scratch; do not paste text from other sources.
 */
import type { ZoneId } from '@/lib/pace';

/** Placeholder wordmark, defined once. */
export const SITE_NAME = 'Tempózóna';

export const DISCLAIMER = 'Az eredmény becslés, nem helyettesíti az edzői vagy orvosi tanácsot.';

export const hu = {
  nav: {
    coach: 'Edzéstervezés',
    skip: 'Ugrás a kalkulátorhoz',
  },
  hero: {
    titleLine1: 'Fuss a saját',
    titleLine2: 'tempódban.',
  },
  form: {
    distance: 'Táv',
    customDistance: 'Saját táv (km)',
    customPlaceholder: 'pl. 12,5',
    time: 'Időd',
    hours: 'óra',
    minutes: 'perc',
    seconds: 'mp',
    pasteHint: 'Beillesztheted egyben is, pl. 25:30 vagy 1:45:00.',
    advice:
      'A legpontosabb becsléshez az elmúlt 4–8 hétben teljesített, maximális erőbedobással lefutott verseny eredményét add meg.',
    submit: 'Számold ki',
    clear: 'Törlés',
  },
  distances: {
    '30k': '30 km',
    '1500': '1500 m',
    mile: '1 mérföld',
    '3k': '3 km',
    '3200': '3200 m',
    '5k': '5 km',
    '10k': '10 km',
    '15k': '15 km',
    half: 'Félmaraton',
    marathon: 'Maraton',
    custom: 'Egyéni táv',
  } as Record<string, string>,
  errors: {
    distanceOutOfRange: 'A táv 1,5 és 42,195 km között legyen.',
    customDistance: 'Adj meg egy távot kilométerben, például 12,5.',
    invalidTime: 'Adj meg egy érvényes időt. A perc és a másodperc 0 és 59 között legyen.',
    tooSlow:
      'Ebből az eredményből nem tudunk megbízható becslést adni. Próbáld egy rövidebb, teljes erőből futott versennyel.',
    tooFast:
      'Ez az eredmény a világcsúcsok környékén vagy annál is gyorsabb, ezért valószínűleg elírás. Ellenőrizd a távot és az időt.',
  },
  warnings: {
    lowReliability:
      'Ebben a tartományban a becslés kevésbé megbízható. Kezeld óvatosan a számokat, és hallgass inkább az érzéseidre.',
  },
  results: {
    perKm: '/km',
    zonesHeading: 'Edzések',
    zonesIntro:
      'Lassútól a gyorsig. Mind az öt egyformán fontos: a jó edzéshét több zónát is használ. Minden tempó sáv: a maratoni és az ismétléses tempó két vége két becslés (oxigénmodell és Riegel-képlet), a többi zóna az intenzitássáv két szélét mutatja.',
    effortNote:
      'A tempók iránymutatások. Melegben, szélben, emelkedőn vagy fáradtan az érzésre hallgass, ne a számra: ilyenkor a lassabb futás a helyes.',
    splits: 'Idő a példatávokon',
    fields: {
      purpose: 'Mire való?',
      feel: 'Milyen érzés?',
      commonMistake: 'Gyakori hiba',
      exampleWorkout: 'Példaedzés',
    },
    workoutChart: 'A példaedzés időben',
    workoutChartNote: 'Szemléltető példa: minél magasabb az oszlop, annál gyorsabb a tempó.',
    workoutChartTotal: 'Összesen',
    announce: 'Kész. Az eredmény, az edzéstempók és a várható idők lent olvashatók.',
  },
  predictions: {
    heading: 'Várható idők más távokon',
    distance: 'Táv',
    time: 'Idő',
    pace: 'Tempó',
    scoreColumn: 'Oxigénmodell alapján',
    chartTitle: 'Tempó távonként',
    chartX: 'Táv (km)',
    chartYourRace: 'A te távod',
    chartY: 'Tempó (perc/km)',
    chartHint: 'Vidd az egeret egy táv fölé, vagy koppints rá a részletekért.',
    lessReliable: 'kevésbé megbízható',
    note: 'Ezek az idők azt feltételezik, hogy a céltávra megfelelően felkészültél. Rövid versenyből számolva a maratoni becslés általában túl optimista.',
  },
  /** Words in the looping band above the footer (shown uppercase). */
  marquee: ['5k', '10k', 'Félmaraton', 'Maraton'],
  footer: {
    signOffLine1: 'Jó edzést,',
    signOffLine2: 'és jó versenyt!',
    independent:
      'Független, ingyenes eszköz. Nem áll kapcsolatban más kalkulátorokkal vagy a hivatkozott szerzőkkel.',
  },
  tools: {
    paceTool: 'Tempó, idő, táv',
    lead: 'Add meg a tempó, az idő és a táv közül kettőt, a harmadikat kiszámoljuk. Ha egy friss versenyed távját és idejét adod meg, a becsült edzéstempóidat is megmutatjuk öt zónában, a várható versenyidőkkel együtt.',
  },
  paceTool: {
    solveLabel: 'Mit számoljunk?',
    solve: { time: 'Időt', pace: 'Tempót', distance: 'Távot' },
    fields: { pace: 'Tempó (perc/km)', time: 'Idő', distance: 'Táv (km)' },
    placeholders: {
      distance: 'pl. 10 vagy 21,0975',
      time: 'pl. 50:00 vagy 1:45:00',
      pace: 'pl. 5:00',
    },
    calculated: 'számolt',
    calculatedHint: 'Ezt számoljuk. Ha mást számolnál, válts fent.',
    presets: 'Gyakori távok',
    errors: {
      distance: 'Kilométerben add meg, például 10 vagy 21,0975.',
      time: 'Így add meg: 50:00 vagy 1:45:00. Egy szám magában percet jelent.',
      pace: 'Így add meg: 5:00 (perc:másodperc kilométerenként).',
    },
    clear: 'Törlés',
    resultsHeading: 'Az eredmény',
    stats: {
      distance: 'Táv',
      time: 'Idő',
      pace: 'Tempó',
      speed: 'Sebesség',
      perMile: 'Tempó mérföldenként',
      halfway: 'Félidő egyenletes tempó esetén',
    },
    kmh: 'km/h',
    perMile: '/mérföld',
    splitsHeading: 'Részidők',
    splitLength: 'Szakaszhossz',
    showPartial: 'Utolsó, rövidebb szakasz mutatása',
    columns: { segment: 'Szakasz', split: 'Részidő', total: 'Összesen' },
    finish: 'Cél',
    splitsNote:
      'Egyenletes tempót feltételezünk. A valóságban az emelkedők, a szél, a meleg és a fáradás is módosítja a részidőket.',
    emptyHeading: 'Itt jelenik meg az eredmény',
    empty:
      'Adj meg kettőt a három érték közül (tempó, idő, táv), és megmutatjuk a harmadikat, a részidőtáblázatot és a befutóidőket. Versenytáv és idő esetén az edzéstempóidat is.',
    finishHeading: 'Befutóidők ezzel a tempóval',
    finishNote:
      'Egyszerű szorzás: ennyi idő alatt érnél célba, ha végig ezt a tempót tartanád. Nem a formádra vonatkozó előrejelzés.',
    paceTableHeading: 'Részletes iramtábla',
    paceTableNote:
      'Néhány gyakori tempó befutóideje a legtöbb szokásos távon, egyszerű szorzással. A narancssárga sor a te számolt tempód. Tájékozódásra, nem a formádra vonatkozó előrejelzés.',
    paceTableRow: 'Iram',
    paceTableOwn: 'a te tempód',
    help: {
      heading: 'Hogyan használd?',
      items: [
        'A távot kilométerben írd be; tizedesvessző és pont is jó (21,0975 vagy 21.0975).',
        'Az időt óra:perc:másodperc vagy perc:másodperc alakban add meg (1:45:00, 50:00). A tempó perc:másodperc kilométerenként (5:00).',
        'A tempó az idő osztva a távval. 50 perc 10 km-en: 5:00 kilométerenként.',
        'A tempó és a sebesség ugyanazt a mozgást fejezi ki, csak más mértékegységben: a tempó azt mutatja, mennyi idő alatt futsz le egy kilométert, a sebesség pedig azt, hogy egy óra alatt hány kilométert teszel meg. Például 5:00/km pontosan 12 km/h, 6:00/km pedig 10 km/h.',
        'A részidőtáblázat végig egyenletes tempót feltételez. A szakaszok összeadva mindig kiadják a teljes időt.',
      ],
    },
  },
  riegel: {
    column: 'Riegel-képlet',
    exponent: 'Riegel-exponens',
    exponentHelp:
      'Magasabb exponens óvatosabb becslést ad a hosszabb távokra, alacsonyabb optimistábbat. Alapértelmezés: 1,06.',
    unreliable:
      'A Riegel-becslés kevésbé megbízható, ha az ismert vagy a becsült idő 4 percnél rövidebb vagy 4 óránál hosszabb. Ezeket csillaggal jelöltük.',
    methodsNote:
      'A két módszer más elven számol, ezért eltérhetnek egymástól. Mindkettő becslés; egyik sem biztos előrejelzés.',
    scoreUnavailable:
      'Az oxigénmodell becsléséhez és az edzéstempókhoz 1,5 és 42,195 km közötti, értelmezhető versenyeredmény kell.',
  },
  mcmillan: {
    heading: 'McMillan-kalkulátor',
    body: 'Egy másik, független kalkulátor, saját módszerrel. Ha összevetnéd, írd be ott is az eredményedet.',
    yourInput: 'Amit beírhatsz:',
    open: 'Megnyitás új lapon',
    notAffiliated: 'Ez az oldal nem áll kapcsolatban vele, és nem küld neki adatot.',
  },
  share: {
    heading: 'Megosztás',
    copy: 'Link másolása',
    share: 'Megosztás',
    copied: 'A link a vágólapon van.',
    copyFailed: 'Nem sikerült másolni. Jelöld ki és másold ki a böngésző címsorából.',
    download: 'Kártya letöltése (PNG)',
    downloading: 'Kártya készül…',
    downloaded: 'A kártya letöltése elindult.',
    downloadFailed: 'Nem sikerült elkészíteni a képet.',
    note: 'A link csak a beírt értékeket tartalmazza, személyes adatot nem.',
    invalidLink:
      'A megnyitott link hibás vagy hiányos, ezért üres űrlappal kezdünk. Add meg újra az adatokat.',
    shareTitle: 'Edzéstempóim',
  },
  card: {
    title: 'Edzéstempóim',
    basedOn: (race: string) => `${race} versenyeredmény alapján`,
    estimate: 'becslés',
    predictions: 'Várható idők',
  },
  method: {
    heading: 'Hogyan számolunk?',
    intro: 'Röviden arról, honnan jönnek a számok, és mire figyelj, amikor használod őket.',
    sourcesLabel: 'Források',
    items: [
      {
        title: 'Az oxigénmodell',
        body: 'Két publikált regressziós egyenletet használunk (J. Daniels és J. Gilbert, Oxygen Power, 1979). Az egyik megadja, mennyi oxigénbe kerül egy adott sebességű futás, a másik azt, hogy a maximum hányad részét lehet tartani adott ideig. A versenyeredményedből így egy becsült aerob teljesítményértéket kapunk; ezt nem mutatjuk, ebből számoljuk a zónákat és a várható időket. Ez becslés, nem laborban mért érték.',
      },
      {
        title: 'Az öt zóna a mi választásunk',
        body: 'Az egyenletek publikáltak, a zónák pontos helye viszont a mi döntésünk: az ilyen edzésrendszerekben szokásos intenzitástartományokon belül választottunk sávokat. A maratoni tempó a becsült maratoni, az ismétléses tempó a becsült 1500 m-es versenytempó; mindkettőnél a sáv két vége az oxigénmodell és a Riegel-képlet becslése.',
      },
      {
        title: 'Várható idők',
        body: 'Az oxigénmodellből visszaszámoljuk, milyen idő felelne meg ugyanannak a teljesítménynek más távokon. Mellette a Riegel-képlet becslése áll, amely csak a távok arányából számol. A két módszer eltérhet, és egyik sem garancia.',
      },
      {
        title: 'Mire nem figyel a számítás?',
        body: 'Az egyenletek sok futó átlagát írják le, nem a te egyéni futógazdaságosságodat. Nem számolnak az időjárással, a terepszintkülönbséggel vagy azzal, mennyire készültél kifejezetten egy távra. Egyetlen verseny egyetlen adatpont.',
      },
      {
        title: 'Független eszköz',
        body: 'Ez az oldal független. Nem áll kapcsolatban a hivatkozott szerzőkkel vagy más kalkulátorokkal, és ők nem ajánlják. A beírt adataid nem hagyják el a készülékedet.',
      },
    ],
    sources: [
      {
        label:
          'Smyth, Lawlor, Berndsen, Feely: Recommendations for marathon runners, User Modeling and User-Adapted Interaction (nyílt hozzáférés, 7. és 8. egyenlet)',
        href: 'https://doi.org/10.1007/s11257-021-09299-3',
      },
      {
        label: 'Riegel, P. S.: Athletic records and human endurance, American Scientist 69 (1981)',
        href: null,
      },
    ] as { label: string; href: string | null }[],
  },
  coach: {
    emailLabel: 'E-mail:',
  },
  notFound: {
    title: 'Ez az oldal nem létezik.',
    back: 'Vissza a kalkulátorhoz',
  },
} as const;

export interface ZoneCopy {
  name: string;
  purpose: string;
  feel: string;
  commonMistake: string;
  exampleWorkout: string;
}

/** DRAFT awaiting coach review. Ordered from slowest to fastest. */
export const zoneCopy: Record<ZoneId, ZoneCopy> = {
  easy: {
    name: 'Könnyű futás',
    purpose:
      'Ez adja a heti kilométereid nagy részét. Az alap-állóképességedet építi, és hozzászoktatja a tested a rendszeres terheléshez. A keményebb edzések között ezekből a futásokból töltődsz vissza.',
    feel: 'Kényelmes, beszélgetős tempó: egész mondatokban tudsz beszélni, nem kapkodsz levegő után. Úgy érzed, sokkal tovább is bírnád. Ha bizonytalan vagy, inkább lassíts.',
    commonMistake:
      'Túl gyorsan futni, mert a lassú tempó „nem is edzés”. Így fáradtan érkezel a kemény napokra, és azok sem sikerülnek jól. A tartomány lassabb vége is teljesen rendben van.',
    exampleWorkout:
      '30–60 perc folyamatos, nyugodt futás. Hogy mennyi, az a mostani heti terhelésedtől függ: ha most kezdesz, a rövidebb végével indíts.',
  },
  marathon: {
    name: 'Maratoni tempó',
    purpose:
      'A maratoni versenytempó gyakorlása. Megtanulod hosszan és egyenletesen tartani ezt a sebességet, és közben a frissítésben is rutint szerzel.',
    feel: 'Határozott, de visszafogott. Rövid mondatokban még tudsz beszélni, a légzésed ritmusos, de már figyelned kell rá. Az elején gyanúsan könnyűnek tűnhet.',
    commonMistake:
      'Rövid versenyből számolva ez a tempó gyakran túl optimista. Ha a hosszú szakaszok vége felé nem bírod tartani, lassíts, és ne a számot hajszold.',
    exampleWorkout:
      'Egy nyugodt hosszú futás közepén 2 × 15 perc maratoni tempóban, köztük 5 perc könnyű futással. A szakaszok hossza a felkészültségedtől függ, kezdd rövidebbel.',
  },
  threshold: {
    name: 'Küszöbtempó',
    purpose:
      'Arra tanítja a tested, hogy egy erős, de kontrollált tempót egyre tovább tudj tartani. A 10 km-estől a maratonig minden versenyen sokat számít.',
    feel: 'Kényelmesen kemény: erősen dolgozol, de te irányítasz. Egyszerre csak pár szót tudsz mondani. Versenyen edzett futók nagyjából egy órán át tudják tartani.',
    commonMistake:
      'Versenyt csinálni belőle, és gyorsabban futni a kiírtnál. Ennél az edzésnél az egyenletes, visszafogott futás a lényeg. Ha a végére szétesel, túl gyors volt.',
    exampleWorkout:
      'Bemelegítés után 3 × 8 perc küszöbtempóban, köztük 2 perc kocogással, majd levezetés. Ha még új neked, kezdd 2 × 6 perccel.',
  },
  interval: {
    name: 'Intervallumos tempó',
    purpose:
      'Rövidebb, kemény szakaszok, amelyek az állóképességed felső határát edzik. Nagyjából a 3 km-es versenytempód környéke.',
    feel: 'Kemény: a szakasz végére mélyen és gyorsan veszed a levegőt, beszélni már alig tudsz. A cél mégsem a teljes kifulladás — próbáld megőrizni a futótechnikádat az ismétlések alatt is, és úgy fejezd be, hogy még egy szakaszt le tudnál futni.',
    commonMistake:
      'Túl gyors kezdés vagy túl rövid pihenő. Ha az utolsó ismétlések sokkal lassabbak az elsőknél, a tempó vagy a mennyiség volt sok.',
    exampleWorkout:
      'Bemelegítés után 5 × 800 m intervallumos tempóban, köztük 2–3 perc kocogással, majd levezetés. Kezdetnek 3–4 ismétlés is elég; a mennyiség a mostani terhelésedtől függ.',
  },
  repetition: {
    name: 'Ismétléses tempó',
    purpose:
      'Rövid, gyors szakaszok a sebességedért és a futótechnikádért. Megtanulsz nagy tempónál is lazán és gazdaságosan futni. Nagyjából az 1500 m-es versenytempód.',
    feel: 'Gyors és dinamikus, de nem görcsös. A szakaszok rövidek, ezért a légzésed még nem szalad el teljesen. Laza váll, gyors láb: a tempó a lazaságból jöjjön, ne az erőlködésből.',
    commonMistake:
      'Kevés pihenő. Itt a minőség a cél, ezért a következő szakaszt csak akkor kezdd, ha újra frissnek érzed magad. Ha a szakaszok egyre lassabbak, hosszabb pihenő kell.',
    exampleWorkout:
      'Bemelegítés után 6 × 200 m ismétléses tempóban, köztük 200 m nyugodt kocogással vagy sétával. A szakaszok száma a felkészültségedtől függ, kezdd kevesebbel.',
  },
};
