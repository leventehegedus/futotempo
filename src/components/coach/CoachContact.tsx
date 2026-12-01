import { buttonVariants } from '@/components/ui/button';
import { coach } from '@/content/coach';
import { hu } from '@/content/hu';

const mailto = `mailto:${coach.contact}?subject=${encodeURIComponent(coach.emailSubject)}`;

/** Mail button plus the selectable address; renders nothing while no contact is set. */
export function CoachContact() {
  if (!coach.contact) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <a href={mailto} className={buttonVariants()}>
        {coach.buttonLabel}
      </a>
      <p className="text-sm">
        {hu.coach.emailLabel} <span className="font-medium select-all">{coach.contact}</span>
      </p>
    </div>
  );
}
