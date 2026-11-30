import { DISCLAIMER, SITE_NAME, hu } from '@/content/hu';
import { Marquee } from './Marquee';

export function Footer() {
  return (
    <footer className="surface-dark bg-ink text-paper">
      <Marquee />
      <div className="container-page flex flex-col gap-10 py-16 md:py-24">
        <p className="h1-display font-display font-bold tracking-[-0.06em] text-stone uppercase">
          {hu.footer.signOffLine1}
          <br />
          <span className="text-paper">{hu.footer.signOffLine2}</span>
        </p>
        <div className="flex flex-col gap-2 border-t border-paper/25 pt-6 text-sm text-paper/75">
          <p className="font-medium text-paper">{DISCLAIMER}</p>
          <p>{hu.footer.independent}</p>
          <p>
            © {new Date().getFullYear()} {SITE_NAME}
          </p>
        </div>
      </div>
    </footer>
  );
}
