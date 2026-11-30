import { buttonVariants } from '@/components/ui/button';
import { coach } from '@/content/coach';
import { hu } from '@/content/hu';

/** Low-key coaching mention at the bottom of the page, on a stone band. */
export function CoachBlock() {
  const mailto = `mailto:${coach.contact}?subject=${encodeURIComponent(coach.emailSubject)}`;
  return (
    <section id="edzo" aria-labelledby="coach-heading" className="scroll-mt-4 bg-stone">
      <div className="container-page grid items-center gap-10 py-16 md:grid-cols-12 md:py-24">
        <div className="flex flex-col gap-6 md:col-span-7">
          <h2 id="coach-heading" className="h2-display">
            {coach.heading}
          </h2>
          <p className="max-w-xl text-base leading-relaxed md:text-lg">{coach.intro}</p>
          {coach.contact && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href={mailto} className={buttonVariants()}>
                {coach.buttonLabel}
              </a>
              <p className="text-sm">
                {hu.coach.emailLabel}{' '}
                <span className="font-medium select-all">{coach.contact}</span>
              </p>
            </div>
          )}
        </div>
        {coach.photo && (
          <img
            src={coach.photo.src}
            alt={coach.photo.alt}
            width={800}
            height={1000}
            loading="lazy"
            className="aspect-[4/5] w-full rounded-[var(--radius-block)] object-cover md:col-span-5"
          />
        )}
      </div>
    </section>
  );
}
