import { Button } from '@/components/ui/button';
import { hu } from '@/content/hu';

/** "Számold ki" submit and the quiet clear button under a form. */
export function FormActions({
  onClear,
  clearLabel = hu.form.clear,
  className,
  submitDisabled,
}: {
  onClear: () => void;
  clearLabel?: string;
  className?: string;
  /** True while any input is invalid: the form cannot be submitted. */
  submitDisabled?: boolean;
}) {
  return (
    <div className={className ?? 'flex flex-wrap items-center gap-3'}>
      <Button type="submit" disabled={submitDisabled} className="grow sm:grow-0">
        {hu.form.submit}
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={onClear}>
        {clearLabel}
      </Button>
    </div>
  );
}
