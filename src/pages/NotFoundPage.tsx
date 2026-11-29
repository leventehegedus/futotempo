import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';
import { hu } from '@/content/hu';

export function NotFoundPage() {
  return (
    <section className="container-page flex flex-col items-start gap-6 py-24">
      <h1 className="h2-display">{hu.notFound.title}</h1>
      <Link to="/" className={buttonVariants()}>
        {hu.notFound.back}
      </Link>
    </section>
  );
}
