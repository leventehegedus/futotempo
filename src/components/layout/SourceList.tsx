interface Props {
  heading: string;
  headingClassName?: string;
  sources: readonly { label: string; href: string | null }[];
}

/** Small "Források" list; entries without a URL are plain text. */
export function SourceList({
  heading,
  headingClassName = 'label-mono text-muted',
  sources,
}: Props) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <h3 className={headingClassName}>{heading}</h3>
      <ul className="flex flex-col gap-1.5">
        {sources.map((s) => (
          <li key={s.label}>
            {s.href ? (
              <a
                href={s.href}
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:no-underline"
              >
                {s.label}
              </a>
            ) : (
              s.label
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
