import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { RaceForm } from '@/components/calculator/RaceForm';
import { EMPTY_FORM, raceToForm, type Race } from '@/components/calculator/schema';
import { photos } from '@/assets/photos';
import { HeroPhoto, Photo } from '@/components/layout/Photo';
import { PaceToolForm } from '@/components/pace-tool/PaceToolForm';
import {
  INITIAL_PACE_TOOL,
  computePaceTool,
  givenFromPaceState,
  paceStateFromGiven,
} from '@/components/pace-tool/state';
import { CoachBlock } from '@/components/coach/CoachBlock';
import { MethodSection } from '@/components/method/MethodSection';
import { Results } from '@/components/results/Results';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { hu } from '@/content/hu';
import { RIEGEL, assessResult, formatScore } from '@/lib/pace';
import { loadStored, saveStored } from '@/state/storage';
import { parseUrlState, toSearch, type SplitKm, type UrlState } from '@/state/url';

export type Tool = UrlState['tool'];

// The pace tool's results are only needed once that tab is open.
/** Tab look on the dark hero band. */
const HERO_TAB =
  'text-paper hover:bg-paper/10 data-[state=active]:bg-orange data-[state=active]:text-ink';

const PaceToolSection = lazy(() => import('@/components/pace-tool/PaceToolSection'));

/** Initial state: URL parameters first, then remembered inputs, then empty. */
function initialState() {
  const fromUrl = parseUrlState(window.location.search);
  const invalidLink = fromUrl === 'invalid';
  const url = invalidLink ? null : fromUrl;
  const zones = url?.tool === 'zones' ? url : invalidLink ? null : loadStored('zones');
  // A bare "?tool=tempo" (menu link) opens the tab with the remembered inputs.
  const bareTool = url?.tool === 'pace' && Object.keys(url.given).length === 0;
  const pace =
    url?.tool === 'pace' && !bareTool ? url : invalidLink ? null : (loadStored('pace') ?? url);
  const tool: Tool = url?.tool ?? 'zones';
  const n = url?.n ?? (tool === 'zones' ? zones?.n : pace?.n) ?? RIEGEL.default;
  return {
    invalidLink,
    tool,
    n,
    race: zones?.tool === 'zones' ? zones.race : null,
    pace: pace?.tool === 'pace' ? pace : null,
  };
}

export function HomePage() {
  const [init] = useState(initialState);
  const [invalidLink, setInvalidLink] = useState(init.invalidLink);
  const [tool, setTool] = useState<Tool>(init.tool);
  const [n, setN] = useState<number>(init.n);

  const [race, setRace] = useState<Race | null>(init.race);
  const [announcement, setAnnouncement] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const paceResultsRef = useRef<HTMLDivElement>(null);

  const [paceState, setPaceState] = useState(() =>
    init.pace ? paceStateFromGiven(init.pace.solve, init.pace.given) : INITIAL_PACE_TOOL,
  );
  const [splitKm, setSplitKm] = useState<SplitKm>(init.pace?.splitKm ?? 1);
  const [showPartial, setShowPartial] = useState(init.pace?.showPartial ?? true);
  const paceResult = computePaceTool(paceState);

  const assessment = race ? assessResult(race.metres, race.seconds) : null;
  const valid =
    assessment && (assessment.status === 'ok' || assessment.status === 'lowReliability')
      ? assessment
      : null;

  const zonesUrl: UrlState = { tool: 'zones', race: valid ? race : null, n };
  const paceUrl: UrlState = {
    tool: 'pace',
    solve: paceState.solve,
    given: givenFromPaceState(paceState),
    splitKm,
    showPartial,
    n,
  };
  const zonesSearch = toSearch(zonesUrl);
  const paceSearch = toSearch(paceUrl);

  // Keep the URL in step with the open tool, and remember each tool's inputs on this device.
  useEffect(() => {
    const search = tool === 'zones' ? zonesSearch : paceSearch;
    const url = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
  }, [tool, zonesSearch, paceSearch]);
  // Save only after a change, so opening a broken link never wipes what was remembered.
  const saved = useRef({ zones: zonesSearch, pace: paceSearch });
  useEffect(() => {
    if (saved.current.zones !== zonesSearch) saveStored(zonesUrl);
    if (saved.current.pace !== paceSearch) saveStored(paceUrl);
    saved.current = { zones: zonesSearch, pace: paceSearch };
  }, [zonesSearch, paceSearch]); // eslint-disable-line react-hooks/exhaustive-deps -- keyed by serialisation

  function handleResult(r: Race) {
    setInvalidLink(false);
    setRace(r);
    const a = assessResult(r.metres, r.seconds);
    if (a.score !== undefined) setAnnouncement(hu.results.announce(formatScore(a.score)));
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  return (
    <Tabs value={tool} onValueChange={(v) => setTool(v as Tool)}>
      <section
        id="kalkulator"
        className="surface-dark relative isolate scroll-mt-4 bg-ink text-paper"
      >
        <HeroPhoto src={photos.dusk} />
        <div className="container-page grid items-start gap-8 py-10 md:py-20 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-5 lg:col-span-7 lg:pt-6">
            <h1 className="h1-display text-paper">
              {/* Each line slides up out of its own mask (see .hero-line). */}
              <span className="hero-line block overflow-hidden pt-[0.14em]">
                <span>{hu.hero.titleLine1}</span>
              </span>
              <span className="hero-line block overflow-hidden pt-[0.14em]">
                <em className="text-orange">{hu.hero.titleLine2}</em>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed md:text-lg">
              {tool === 'zones' ? hu.tools.leadZones : hu.tools.leadPaceTool}
            </p>
            <TabsList aria-label={hu.tools.label} className="border-paper/40">
              <TabsTrigger value="zones" className={HERO_TAB}>
                {hu.tools.zones}
              </TabsTrigger>
              <TabsTrigger value="pace" className={HERO_TAB}>
                {hu.tools.paceTool}
              </TabsTrigger>
            </TabsList>
            {invalidLink && (
              <p
                role="status"
                className="max-w-xl rounded-[var(--radius-block)] bg-stone p-4 text-sm font-medium text-ink"
              >
                {hu.share.invalidLink}
              </p>
            )}
          </div>
          <div className="surface-light plus-corners rounded-[var(--radius-block)] bg-paper p-5 text-ink sm:p-7 lg:col-span-5">
            <TabsContent value="zones" forceMount className="data-[state=inactive]:hidden">
              <RaceForm
                initial={init.race ? raceToForm(init.race) : EMPTY_FORM}
                onResult={handleResult}
                onClear={() => {
                  setRace(null);
                  setAnnouncement('');
                }}
              />
            </TabsContent>
            <TabsContent value="pace" forceMount className="data-[state=inactive]:hidden">
              <PaceToolForm
                state={paceState}
                result={paceResult}
                onChange={setPaceState}
                onSubmit={() => paceResultsRef.current?.scrollIntoView({ block: 'start' })}
                onClear={() => {
                  setPaceState(INITIAL_PACE_TOOL);
                  setSplitKm(1);
                  setShowPartial(true);
                }}
              />
            </TabsContent>
          </div>
        </div>
      </section>

      <div aria-live="polite" className="sr-only">
        {tool === 'zones' ? announcement : ''}
      </div>

      <div className="container-page flex flex-col gap-16 pt-16 pb-20 md:gap-24 md:pt-24 md:pb-32">
        {tool === 'zones' && valid && race && (
          <Results
            ref={headingRef}
            race={race}
            score={valid.score}
            lowReliability={valid.status === 'lowReliability'}
            n={n}
            onNChange={setN}
          />
        )}
        {tool === 'pace' && (
          <div ref={paceResultsRef} className="flex scroll-mt-6 flex-col gap-16 md:gap-24">
            <Suspense fallback={null}>
              <PaceToolSection
                result={paceResult}
                splitKm={splitKm}
                showPartial={showPartial}
                n={n}
                onSplitKm={setSplitKm}
                onShowPartial={setShowPartial}
                onNChange={setN}
              />
            </Suspense>
          </div>
        )}
      </div>

      {/* Decorative photo pair between the calculator and the method section. */}
      <div aria-hidden="true" className="container-page grid gap-3 pb-20 md:grid-cols-3 md:pb-32">
        <Photo src={photos.street} className="aspect-[3/2] md:col-span-2" />
        <Photo src={photos.shoe} className="aspect-[3/2] md:aspect-auto" />
      </div>

      <MethodSection />
      <CoachBlock />
    </Tabs>
  );
}
