interface Props {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Native checkbox with its label. */
export function CheckboxField({ label, checked, onChange }: Props) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 accent-ink"
      />
      {label}
    </label>
  );
}
