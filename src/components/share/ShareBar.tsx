import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { hu } from '@/content/hu';

interface Props {
  /** Builds the PNG on demand; omitted for tools without a card. */
  makeCard?: () => Promise<{ blob: Blob; filename: string }>;
}

/** Copy/share the current URL, and optionally download the result card. */
export function ShareBar({ makeCard }: Props) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus(hu.share.copied);
    } catch {
      setStatus(hu.share.copyFailed);
    }
  }

  async function share() {
    try {
      await navigator.share({ title: hu.share.shareTitle, url: window.location.href });
    } catch {
      // Cancelled by the user: nothing to report.
    }
  }

  async function download() {
    if (!makeCard) return;
    setBusy(true);
    setStatus(hu.share.downloading);
    try {
      const { blob, filename } = await makeCard();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setStatus(hu.share.downloaded);
    } catch {
      setStatus(hu.share.downloadFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="share-heading"
      className="flex flex-col gap-5 rounded-[var(--radius-block)] bg-card p-6 md:p-8"
    >
      <h2 id="share-heading" className="text-3xl">
        {hu.share.heading}
      </h2>
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={copy}>
          {hu.share.copy}
        </Button>
        {canShare && (
          <Button type="button" variant="outline" onClick={share}>
            {hu.share.share}
          </Button>
        )}
        {makeCard && (
          <Button type="button" variant="secondary" onClick={download} disabled={busy}>
            {hu.share.download}
          </Button>
        )}
      </div>
      <p className="text-sm text-muted">{hu.share.note}</p>
      <p aria-live="polite" className="min-h-5 text-sm font-medium">
        {status}
      </p>
    </section>
  );
}
