import { ChevronDownIcon } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SITE_NAME, hu } from '@/content/hu';
import { toolsMenu } from '@/content/tools';

export function Header() {
  const { pathname } = useLocation();
  const home = pathname === '/';
  // On the home page, plain hash links keep the share query; elsewhere go home first.
  const anchor = (hash: string) => (home ? `#${hash}` : `/#${hash}`);

  return (
    <header className="border-b border-border">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-white"
      >
        {hu.nav.skip}
      </a>
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link to="/" className="font-serif text-2xl tracking-[-0.02em]">
          {SITE_NAME}
        </Link>
        <nav
          aria-label="Fő navigáció"
          className="flex items-center gap-4 text-sm font-medium sm:gap-5"
        >
          <a
            href={anchor('modszer')}
            className="hidden underline-offset-4 hover:underline md:inline"
          >
            {hu.nav.method}
          </a>
          <a href={anchor('edzo')} className="hidden underline-offset-4 hover:underline md:inline">
            {hu.nav.coach}
          </a>
          {/* Wide screens: the stand-alone tool pages as direct links; the menu still lists all. */}
          {toolsMenu.items
            .filter((item) => !item.to.startsWith('/?') && item.to !== '/')
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="hidden underline-offset-4 hover:underline aria-[current=page]:underline xl:inline"
              >
                {item.label}
              </NavLink>
            ))}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex cursor-pointer items-center gap-1 rounded-full px-2 py-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
              {toolsMenu.label}
              <ChevronDownIcon aria-hidden="true" className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {toolsMenu.items.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                  {/* Home items reload: the home page reads its tool from the URL on load. */}
                  <Link to={item.to} reloadDocument={item.to === '/' || item.to.startsWith('/?')}>
                    {item.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <a href={anchor('kalkulator')} className={buttonVariants({ size: 'sm' })}>
            {hu.nav.cta}
          </a>
        </nav>
      </div>
    </header>
  );
}
