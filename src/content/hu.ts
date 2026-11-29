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
    results: 'Tempók',
    predictions: 'Várható idők',
    cta: 'Számolj',
    skip: 'Ugrás a kalkulátorhoz',
  },
  hero: {
    titleLine1: 'Fuss a saját',
    titleLine2: 'tempódban.',
    lead: 'Add meg egy friss versenyed eredményét, és megmutatjuk a becsült edzéstempóidat öt zónában, a várható versenyidőkkel együtt.',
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
    advice: 'A legjobb, ha egy 4–8 héten belüli, teljes erőből futott verseny eredményét adod meg.',
    submit: 'Számold ki',
    clear: 'Törlés',
  },
  distances: {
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
    heading: 'A becsült tempóid',
    scoreLabel: 'Edzettségi pontszám',
    scoreNote:
      'Egyetlen versenyeredményből számolt becslés az állóképességedről. Nem laborban mért érték.',
    yourRace: 'A versenyed',
    racePace: 'Átlagtempód',
    perKm: '/km',
    zonesHeading: 'Öt edzészóna',
    zonesIntro:
      'Lassútól a gyorsig. Mind az öt egyformán fontos: a jó edzéshét több zónát is használ.',
    effortNote:
      'A tempók iránymutatások. Melegben, szélben, emelkedőn vagy fáradtan az érzésre hallgass, ne a számra: ilyenkor a lassabb futás a helyes.',
    splits: 'Részidők',
    fields: {
      purpose: 'Mire való?',
      feel: 'Milyen érzés?',
      commonMistake: 'Gyakori hiba',
      exampleWorkout: 'Példaedzés',
    },
    announce: (score: string) =>
      `Kész. Edzettségi pontszám: ${score}. A tempók és a várható idők lent olvashatók.`,
  },
  predictions: {
    heading: 'Várható idők más távokon',
    distance: 'Táv',
    time: 'Idő',
    pace: 'Tempó',
    scoreColumn: 'Pontszám alapján',
    note: 'Ezek az idők azt feltételezik, hogy a céltávra megfelelően felkészültél. Rövid versenyből számolva a maratoni becslés általában túl optimista.',
  },
  footer: {
    signOffLine1: 'Jó edzést,',
    signOffLine2: 'és jó versenyt!',
    independent:
      'Független, ingyenes eszköz. Nem áll kapcsolatban más kalkulátorokkal vagy a hivatkozott szerzőkkel.',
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
    name: 'Könnyű',
    purpose:
      'Ez adja a heti kilométereid nagy részét. Az alap-állóképességedet építi, és hozzászoktatja a tested a rendszeres terheléshez. A keményebb edzések között ezekből a futásokból töltődsz vissza.',
    feel: 'Kényelmes, beszélgetős tempó: egész mondatokban tudsz beszélni, nem kapkodsz levegő után. Úgy érzed, sokkal tovább is bírnád. Ha bizonytalan vagy, inkább lassíts.',
    commonMistake:
      'Túl gyorsan futni, mert a lassú tempó „nem is edzés”. Így fáradtan érkezel a kemény napokra, és azok sem sikerülnek jól. A tartomány lassabb vége is teljesen rendben van.',
    exampleWorkout:
      '30–60 perc folyamatos, nyugodt futás. Hogy mennyi, az a mostani heti terhelésedtől függ: ha most kezdesz, a rövidebb végével indíts.',
  },
  marathon: {
    name: 'Maraton',
    purpose:
      'A maratoni versenytempó gyakorlása. Megtanulod hosszan és egyenletesen tartani ezt a sebességet, és közben a frissítésben is rutint szerzel.',
    feel: 'Határozott, de visszafogott. Rövid mondatokban még tudsz beszélni, a légzésed ritmusos, de már figyelned kell rá. Az elején gyanúsan könnyűnek tűnhet.',
    commonMistake:
      'Rövid versenyből számolva ez a tempó gyakran túl optimista. Ha a hosszú szakaszok vége felé nem bírod tartani, lassíts, és ne a számot hajszold.',
    exampleWorkout:
      'Egy nyugodt hosszú futás közepén 2 × 15 perc maratoni tempóban, köztük 5 perc könnyű futással. A szakaszok hossza a felkészültségedtől függ, kezdd rövidebbel.',
  },
  threshold: {
    name: 'Küszöb',
    purpose:
      'Arra tanítja a tested, hogy egy erős, de kontrollált tempót egyre tovább tudj tartani. A 10 km-estől a maratonig minden versenyen sokat számít.',
    feel: 'Kényelmesen kemény: erősen dolgozol, de te irányítasz. Egyszerre csak pár szót tudsz mondani. Versenyen edzett futók nagyjából egy órán át tudják tartani.',
    commonMistake:
      'Versenyt csinálni belőle, és gyorsabban futni a kiírtnál. Ennél az edzésnél az egyenletes, visszafogott futás a lényeg. Ha a végére szétesel, túl gyors volt.',
    exampleWorkout:
      'Bemelegítés után 3 × 8 perc küszöbtempóban, köztük 2 perc kocogással, majd levezetés. Ha még új neked, kezdd 2 × 6 perccel.',
  },
  interval: {
    name: 'Intervall',
    purpose:
      'Rövidebb, kemény szakaszok, amelyek az állóképességed felső határát edzik. Nagyjából a 3 km-es versenytempód környéke.',
    feel: 'Kemény. A szakasz végére mélyen és gyorsan veszed a levegőt, beszélni már nem tudsz. Mégis úgy fejezd be, hogy még egy szakaszt le tudnál futni.',
    commonMistake:
      'Túl gyors kezdés vagy túl rövid pihenő. Ha az utolsó ismétlések sokkal lassabbak az elsőknél, a tempó vagy a mennyiség volt sok.',
    exampleWorkout:
      'Bemelegítés után 5 × 800 m intervalltempóban, köztük 2–3 perc kocogással, majd levezetés. Kezdetnek 3–4 ismétlés is elég; a mennyiség a mostani terhelésedtől függ.',
  },
  repetition: {
    name: 'Ismétlő',
    purpose:
      'Rövid, gyors szakaszok a sebességedért és a futótechnikádért. Megtanulsz nagy tempónál is lazán és gazdaságosan futni. Nagyjából az 1500 m-es versenytempód.',
    feel: 'Gyors és dinamikus, de nem görcsös. A szakaszok rövidek, ezért a légzésed még nem szalad el teljesen. Laza váll, gyors láb: a tempó a lazaságból jöjjön, ne az erőlködésből.',
    commonMistake:
      'Kevés pihenő. Itt a minőség a cél, ezért a következő szakaszt csak akkor kezdd, ha újra frissnek érzed magad. Ha a szakaszok egyre lassabbak, hosszabb pihenő kell.',
    exampleWorkout:
      'Bemelegítés után 6 × 200 m ismétlőtempóban, köztük 200 m nyugodt kocogással vagy sétával. A szakaszok száma a felkészültségedtől függ, kezdd kevesebbel.',
  },
};
