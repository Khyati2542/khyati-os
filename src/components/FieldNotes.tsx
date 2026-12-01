import { articles, type Article } from '@/data/articles';
import { SectionHeading, wrap } from './ui';

function Card({ a }: { a: Article }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-3 text-[13px] text-muted">
        <span>{[a.platform, a.date].filter(Boolean).join(' · ')}</span>
        {a.url ? (
          <span aria-hidden>Read ↗</span>
        ) : (
          <span className="rounded-full border border-dashed border-a2 px-2.5 text-xs text-a1">Drafting</span>
        )}
      </div>
      <h3 className="font-display text-xl leading-[1.25] font-semibold tracking-[-0.01em]">{a.title}</h3>
    </>
  );
  const card =
    'flex h-full min-h-[200px] flex-col gap-3.5 rounded-[18px] border border-line bg-card p-[22px] transition-[translate,border-color] duration-200 motion-reduce:transition-none';

  return a.url ? (
    <a href={a.url} target="_blank" rel="noopener" className={`${card} hover:-translate-y-[3px] hover:border-a2`}>
      {body}
    </a>
  ) : (
    <article className={card}>{body}</article>
  );
}

export default function FieldNotes() {
  if (articles.length === 0) return null;

  return (
    <section id="notes" className={`${wrap} py-[clamp(56px,8vw,104px)]`}>
      <SectionHeading title="Field notes" note="Writing about what I learn while building." />
      <ul className="grid gap-4 lg:grid-cols-3">
        {articles.map((a) => (
          <li key={a.title}>
            <Card a={a} />
          </li>
        ))}
      </ul>
    </section>
  );
}
