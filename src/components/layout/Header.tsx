import { ChevronDownIcon } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SITE_NAME, hu } from '@/content/hu';
import { toolsMenu } from '@/content/tools';
import { cn } from '@/lib/utils';

export function Header() {
  const { pathname } = useLocation();
  const home = pathname === '/';
  // On the home page, plain hash links keep the share query; elsewhere go home first.
  const anchor = (hash: string) => (home ? `#${hash}` : `/#${hash}`);

  return (
    <header className="surface-dark bg-ink text-paper">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-white"
      >
        {hu.nav.skip}
      </a>
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link
          to="/"
          className="font-display text-xl font-bold tracking-[-0.06em] text-stone uppercase"
        >
          {SITE_NAME}
        </Link>
        <nav
          aria-label="Fő navigáció"
          className="flex items-center gap-4 text-xs font-medium tracking-[0.02em] uppercase sm:gap-5"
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
          {/* Wide screens: every tool as a direct link, no menu. Home items reload: the
              home page reads its tool from the URL on load. */}
          {toolsMenu.items.map((item) => {
            const home = item.to === '/' || item.to.startsWith('/?');
            return (
              <NavLink
                key={item.to}
                to={item.to}
                reloadDocument={home}
                className={cn(
                  'hidden underline-offset-4 hover:underline xl:inline',
                  !home && 'aria-[current=page]:underline',
                )}
              >
                {item.label}
              </NavLink>
            );
          })}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex cursor-pointer uppercase xl:hidden items-center gap-1 rounded-full px-2 py-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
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
        </nav>
      </div>
    </header>
  );
}
