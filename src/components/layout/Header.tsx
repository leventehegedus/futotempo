import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { SITE_NAME, hu } from '@/content/hu';

export function Header() {
  return (
    <header className="border-b border-border">
      <a
        href="#kalkulator"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-white"
      >
        {hu.nav.skip}
      </a>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="font-serif text-2xl tracking-[-0.02em]">
          {SITE_NAME}
        </Link>
        <nav aria-label="Fő navigáció" className="flex items-center gap-5 text-sm font-medium">
          <a href="#eredmeny" className="hidden underline-offset-4 hover:underline sm:inline">
            {hu.nav.results}
          </a>
          <a href="#varhato-idok" className="hidden underline-offset-4 hover:underline sm:inline">
            {hu.nav.predictions}
          </a>
          <a href="#kalkulator" className={buttonVariants({ size: 'sm' })}>
            {hu.nav.cta}
          </a>
        </nav>
      </div>
    </header>
  );
}
