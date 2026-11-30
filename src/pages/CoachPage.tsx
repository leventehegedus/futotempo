import { useEffect } from 'react';
import { photos } from '@/assets/photos';
import { HeroPhoto } from '@/components/layout/Photo';
import { buttonVariants } from '@/components/ui/button';
import { coach } from '@/content/coach';
import { hu } from '@/content/hu';

/** "Edzéstervezés": the coaching offer. Only the text in src/content/coach.ts. */
export default function CoachPage() {
  const mailto = `mailto:${coach.contact}?subject=${encodeURIComponent(coach.emailSubject)}`;

  useEffect(() => {
    const previous = document.title;
    document.title = coach.page.title;
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <section className="surface-dark relative isolate bg-ink text-paper">
      <HeroPhoto src={photos.street} />
      <div className="container-page flex flex-col gap-8 py-16 md:py-28">
        <h1 className="h1-display text-paper">
          <span className="hero-line block overflow-hidden pt-[0.14em]">
            <span>{coach.page.titleLine1}</span>
          </span>
          <span className="hero-line block overflow-hidden pt-[0.14em]">
            <em className="text-orange">{coach.page.titleLine2}</em>
          </span>
        </h1>
        <div className="flex max-w-2xl flex-col gap-6">
          <h2 className="text-2xl md:text-3xl">{coach.heading}</h2>
          <p className="text-base leading-relaxed md:text-lg">{coach.intro}</p>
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
      </div>
    </section>
  );
}
