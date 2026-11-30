import { Link, useLocation } from 'react-router';
import { CoachBlock } from '@/components/coach/CoachBlock';
import { DISCLAIMER, SITE_NAME, hu } from '@/content/hu';
import { toolsMenu } from '@/content/tools';
import { Marquee } from './Marquee';

const COACH_PATH = '/edzestervezes';

export function Footer() {
  const { pathname } = useLocation();
  return (
    <footer className="bg-paper text-ink">
      <Marquee />
      {/* On every page, except the coaching page that already shows the same text. */}
      {pathname !== COACH_PATH && <CoachBlock />}
      <div className="container-page py-10 md:py-16">
        <div className="flex flex-col gap-12 bg-card p-6 md:p-10">
          <div className="grid gap-10 md:grid-cols-2">
            <div className="flex flex-col gap-3 text-sm leading-relaxed">
              <p className="font-medium">{DISCLAIMER}</p>
              <p className="text-muted">{hu.footer.independent}</p>
            </div>
            <nav aria-label={toolsMenu.label} className="flex flex-col gap-3">
              <span className="label-mono text-muted">{toolsMenu.label}</span>
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xl font-medium tracking-[-0.03em] md:text-2xl">
                {toolsMenu.items.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      reloadDocument={item.to === '/' || item.to.startsWith('/?')}
                      className="underline decoration-1 underline-offset-4 hover:text-orange"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Framed sign-off with "+" marks on the corners. */}
          <div className="plus-corners border-y-2 border-ink py-6 md:py-10">
            <p className="h1-display font-display font-medium uppercase">
              {hu.footer.signOffLine1}
              <br />
              <span className="text-orange">{hu.footer.signOffLine2}</span>
            </p>
          </div>

          <p className="label-mono text-muted">
            © {new Date().getFullYear()} {SITE_NAME}
          </p>
        </div>
      </div>
    </footer>
  );
}
