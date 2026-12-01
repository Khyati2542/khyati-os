// Shared building blocks so every section uses the same widths and buttons.

/** Centred content column with the page gutter. */
export const wrap = 'mx-auto w-full max-w-[1240px] px-4 sm:px-[5vw]';

const btnBase =
  'inline-flex h-[42px] items-center gap-2 rounded-[10px] border px-[18px] text-sm font-semibold whitespace-nowrap transition-colors';

/** Quiet button: card background, hairline border. */
export const btn = `${btnBase} border-line bg-card text-ink hover:border-a2`;

/** Main call to action: solid indigo. */
export const btnFill = `${btnBase} border-a1 bg-a1 text-on1 hover:border-a2 hover:bg-a2`;

export function SectionHeading({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
      <h2 className="font-display text-[clamp(32px,4.4vw,52px)] leading-[1.05] font-bold tracking-[-0.03em]">{title}</h2>
      {note && <p className="max-w-[44ch] text-muted">{note}</p>}
    </div>
  );
}

/** Opens in a new tab only for links that leave the page. */
export function extProps(href: string) {
  return href.startsWith('#') ? {} : { target: '_blank', rel: 'noopener' };
}
