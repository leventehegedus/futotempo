import { photos } from '@/assets/photos';
import { CoachContact } from '@/components/coach/CoachContact';
import { HeroTitle } from '@/components/layout/HeroTitle';
import { HeroPhoto } from '@/components/layout/Photo';
import { coach } from '@/content/coach';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

/** "Edzéstervezés": the coaching offer. Only the text in src/content/coach.ts. */
export default function CoachPage() {
  useDocumentTitle(coach.page.title);

  return (
    <section className="surface-dark relative isolate bg-ink text-paper">
      <HeroPhoto src={photos.street} />
      <div className="container-page flex flex-col gap-8 py-16 md:py-28">
        <HeroTitle line1={coach.page.titleLine1} line2={coach.page.titleLine2} />
        <div className="flex max-w-2xl flex-col gap-6">
          <h2 className="text-2xl md:text-3xl">{coach.heading}</h2>
          <p className="text-base leading-relaxed md:text-lg">{coach.intro}</p>
          <CoachContact />
        </div>
      </div>
    </section>
  );
}
