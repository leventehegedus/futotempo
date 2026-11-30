import { Suspense, lazy, useEffect, useRef, useState } from 'react';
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
import { Predictions } from '@/components/results/Predictions';
import { Results } from '@/components/results/Results';
import { ShareBar } from '@/components/share/ShareBar';
import { hu } from '@/content/hu';
import { DISTANCE_LIMITS, RIEGEL, assessResult } from '@/lib/pace';
import { loadStored, saveStored } from '@/state/storage';
import { parseUrlState, toSearch, type SplitKm, type UrlState } from '@/state/url';

// Everything below the form is only needed once there is something to show.
const PaceToolSection = lazy(() => import('@/components/pace-tool/PaceToolSection'));

/** Initial state: URL parameters first, then remembered inputs, then empty. */
function initialState() {
  const fromUrl = parseUrlState(window.location.search);
  const invalidLink = fromUrl === 'invalid';
  const url = invalidLink ? null : fromUrl;
  // A bare "?tool=tempo" (old menu link) carries no inputs: use the remembered ones.
  const empty = !url || Object.keys(url.given).length === 0;
  const state = empty && !invalidLink ? (loadStored() ?? url) : url;
  return { invalidLink, state, n: state?.n ?? RIEGEL.default };
}

/** One calculator: pace, time and distance; with a race distance and time also the zones. */
export function HomePage() {
  const [init] = useState(initialState);
  const [invalidLink, setInvalidLink] = useState(init.invalidLink);
  const [n, setN] = useState<number>(init.n);
  const [announcement, setAnnouncement] = useState('');
  const resultsRef = useRef<HTMLDivElement>(null);

  const [paceState, setPaceState] = useState(() =>
    init.state ? paceStateFromGiven(init.state.solve, init.state.given) : INITIAL_PACE_TOOL,
  );
  const [splitKm, setSplitKm] = useState<SplitKm>(init.state?.splitKm ?? 1);
  const [showPartial, setShowPartial] = useState(init.state?.showPartial ?? true);
  const paceResult = computePaceTool(paceState);

  // Distance and time inside the race limits also give the zones and the predictions.
  const metres = paceResult ? paceResult.distanceKm * 1000 : 0;
  const race =
    paceResult && metres >= DISTANCE_LIMITS.min && metres <= DISTANCE_LIMITS.max
      ? { metres, seconds: paceResult.timeSec }
      : null;
  const assessment = race ? assessResult(race.metres, race.seconds) : null;
  const valid =
    assessment && (assessment.status === 'ok' || assessment.status === 'lowReliability')
      ? assessment
      : null;

  const urlState: UrlState = {
    solve: paceState.solve,
    given: givenFromPaceState(paceState),
    splitKm,
    showPartial,
    n,
  };
  const search = toSearch(urlState);

  // Keep the URL in step with the inputs, and remember them on this device.
  useEffect(() => {
    const url = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
  }, [search]);
  // Save only after a change, so opening a broken link never wipes what was remembered.
  const saved = useRef(search);
  useEffect(() => {
    if (saved.current !== search) saveStored(urlState);
    saved.current = search;
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps -- keyed by serialisation

  return (
    <>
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
            <p className="max-w-xl text-base leading-relaxed md:text-lg">{hu.tools.lead}</p>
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
            <PaceToolForm
              state={paceState}
              result={paceResult}
              onChange={(s) => {
                setInvalidLink(false);
                setPaceState(s);
              }}
              onSubmit={() => {
                if (paceResult) setAnnouncement(hu.results.announce);
                resultsRef.current?.scrollIntoView({ block: 'start' });
              }}
              onClear={() => {
                setPaceState(INITIAL_PACE_TOOL);
                setSplitKm(1);
                setShowPartial(true);
                setAnnouncement('');
              }}
            />
          </div>
        </div>
      </section>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <div
        ref={resultsRef}
        className="container-page flex scroll-mt-6 flex-col gap-16 pt-16 pb-20 md:gap-24 md:pt-24 md:pb-32"
      >
        <Suspense fallback={null}>
          <PaceToolSection
            result={paceResult}
            splitKm={splitKm}
            showPartial={showPartial}
            onSplitKm={setSplitKm}
            onShowPartial={setShowPartial}
          >
            {race && valid ? (
              <Results
                race={race}
                score={valid.score}
                lowReliability={valid.status === 'lowReliability'}
                n={n}
                onNChange={setN}
              />
            ) : (
              <>
                {paceResult && (
                  <Predictions
                    metres={paceResult.metres}
                    seconds={paceResult.timeSec}
                    n={n}
                    onNChange={setN}
                  />
                )}
                <ShareBar />
              </>
            )}
          </PaceToolSection>
        </Suspense>
      </div>

      {/* Decorative photo pair between the calculator and the method section. */}
      <div aria-hidden="true" className="container-page grid gap-3 pb-20 md:grid-cols-3 md:pb-32">
        <Photo src={photos.street} className="aspect-[3/2] md:col-span-2" />
        <Photo src={photos.shoe} className="aspect-[3/2] md:aspect-auto" />
      </div>

      <MethodSection />
      <CoachBlock />
    </>
  );
}
