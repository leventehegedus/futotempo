/** Thin-line list with "01", "02" … indices. */
export function NumberedList({ items }: { items: readonly string[] }) {
  return (
    <ol className="border-t border-ink/40">
      {items.map((item, i) => (
        <li key={i} className="flex gap-6 border-b border-border py-4">
          <span className="font-sans text-sm text-muted">{String(i + 1).padStart(2, '0')}</span>
          <span className="max-w-2xl text-[15px] leading-relaxed">{item}</span>
        </li>
      ))}
    </ol>
  );
}
