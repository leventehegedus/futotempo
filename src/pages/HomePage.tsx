import { useRef, useState } from 'react';
import { RaceForm } from '@/components/calculator/RaceForm';
import { EMPTY_FORM, type Race } from '@/components/calculator/schema';
import { PaceToolForm } from '@/components/pace-tool/PaceToolForm';
import {
  PaceToolEmpty,
  PaceToolHelp,
  PaceToolResults,
  type SplitLength,
} from '@/components/pace-tool/PaceToolResults';
import { INITIAL_PACE_TOOL, computePaceTool } from '@/components/pace-tool/state';
import { Results } from '@/components/results/Results';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { hu } from '@/content/hu';
import { RIEGEL, assessResult, formatScore } from '@/lib/pace';

export type Tool = 'zones' | 'pace';

export function HomePage() {
  const [tool, setTool] = useState<Tool>('zones');
  const [n, setN] = useState<number>(RIEGEL.default);

  const [race, setRace] = useState<Race | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const headingRef = useRef<HTMLHeadingElement>(null);

  const [paceState, setPaceState] = useState(INITIAL_PACE_TOOL);
  const [splitKm, setSplitKm] = useState<SplitLength>(1);
  const [showPartial, setShowPartial] = useState(true);
  const paceResult = computePaceTool(paceState);

  const assessment = race ? assessResult(race.metres, race.seconds) : null;
  const valid =
    assessment && (assessment.status === 'ok' || assessment.status === 'lowReliability')
      ? assessment
      : null;

  function handleResult(r: Race) {
    setRace(r);
    const a = assessResult(r.metres, r.seconds);
    if (a.score !== undefined) setAnnouncement(hu.results.announce(formatScore(a.score)));
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  return (
    <Tabs value={tool} onValueChange={(v) => setTool(v as Tool)}>
      <section id="kalkulator" className="container-page scroll-mt-4 py-8 md:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-5 lg:col-span-7 lg:pt-6">
            <h1 className="h1-display">
              {hu.hero.titleLine1}
              <br />
              <em>{hu.hero.titleLine2}</em>
            </h1>
            <p className="max-w-xl text-base leading-relaxed md:text-lg">
              {tool === 'zones' ? hu.tools.leadZones : hu.tools.leadPaceTool}
            </p>
            <TabsList aria-label={hu.tools.label}>
              <TabsTrigger value="zones">{hu.tools.zones}</TabsTrigger>
              <TabsTrigger value="pace">{hu.tools.paceTool}</TabsTrigger>
            </TabsList>
          </div>
          <div className="rounded-[var(--radius-block)] bg-card p-5 sm:p-7 lg:col-span-5">
            <TabsContent value="zones" forceMount className="data-[state=inactive]:hidden">
              <RaceForm
                initial={EMPTY_FORM}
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
                onClear={() => setPaceState(INITIAL_PACE_TOOL)}
              />
            </TabsContent>
          </div>
        </div>
      </section>

      <div aria-live="polite" className="sr-only">
        {tool === 'zones' ? announcement : ''}
      </div>

      <div className="container-page flex flex-col gap-16 pb-20 md:gap-24 md:pb-32">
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
          <>
            {paceResult ? (
              <PaceToolResults
                result={paceResult}
                splitKm={splitKm}
                showPartial={showPartial}
                n={n}
                onSplitKm={setSplitKm}
                onShowPartial={setShowPartial}
                onNChange={setN}
              />
            ) : (
              <PaceToolEmpty />
            )}
            <PaceToolHelp />
          </>
        )}
      </div>
    </Tabs>
  );
}
