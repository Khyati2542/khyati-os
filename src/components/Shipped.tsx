import type { Project } from '@/lib/content/types';
import ProjectViz from './ProjectViz';
import { SectionHeading, extProps, wrap } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');

// Bento rhythm on wide screens: wide + normal, then normal + wide, repeating.
const isWide = (i: number) => i % 4 === 0 || i % 4 === 3;

function Tile({ p, i }: { p: Project; i: number }) {
  const featured = i === 0; // the first project is the solid indigo tile
  const Tag = p.href ? 'a' : 'article';

  return (
    <Tag
      {...(p.href ? { href: p.href, ...extProps(p.href) } : {})}
      className={`flex flex-col gap-3.5 rounded-[18px] border p-[22px] transition-[translate,border-color] duration-200 hover:-translate-y-[3px] motion-reduce:transition-none ${
        isWide(i) ? 'md:col-span-2' : ''
      } ${featured ? 'border-a1 bg-a1 text-on1' : 'border-line bg-card hover:border-a2'}`}
    >
      <div className={`flex justify-between text-[13px] ${featured ? 'text-on1/80' : 'text-muted'}`}>
        <span>
          {pad(i + 1)} · {p.kind}
        </span>
        {p.href && <span aria-hidden>↗</span>}
      </div>

      {p.visual && (
        <div
          aria-hidden
          className={`rounded-xl p-3.5 font-mono text-xs leading-relaxed ${featured ? 'bg-on1/12 text-on1' : 'bg-a4 text-ink'}`}
        >
          <ProjectViz visual={p.visual} />
        </div>
      )}

      <h3 className="font-display text-[22px] leading-[1.15] font-bold tracking-[-0.02em]">{p.title}</h3>
      <p className={`text-[15px] ${featured ? 'text-on1/80' : 'text-muted'}`}>{p.desc}</p>

      {p.tags.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-1.5">
          {p.tags.map((t) => (
            <span
              key={t}
              className={`rounded-full border px-2.5 py-0.5 text-xs ${featured ? 'border-on1/35' : 'border-line'}`}
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </Tag>
  );
}

export default function Shipped({ projects }: { projects: Project[] }) {
  return (
    <section id="work" className={`${wrap} py-[clamp(56px,8vw,104px)]`}>
      <SectionHeading title="Things I shipped" note="Each one started as a question I couldn’t stop thinking about." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <Tile key={p.id} p={p} i={i} />
        ))}
      </div>
    </section>
  );
}
