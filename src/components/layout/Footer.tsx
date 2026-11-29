import { DISCLAIMER, SITE_NAME, hu } from '@/content/hu';

export function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="container-page flex flex-col gap-10 py-16 md:py-24">
        <p className="h1-display font-serif tracking-[-0.02em]">
          {hu.footer.signOffLine1}
          <br />
          <em>{hu.footer.signOffLine2}</em>
        </p>
        <div className="flex flex-col gap-2 border-t border-paper/25 pt-6 text-sm text-stone">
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
