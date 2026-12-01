import type { CSSProperties } from 'react';
import { nextStop } from '@/data/profile';
import type { Stop } from '@/lib/content/types';
import { SectionHeading, wrap } from './ui';

// The career line. Phone: vertical line down the left. md+: horizontal line
// across the top. Each stop draws the segment to the next one; the segment
// into the "next stop" is dashed.

export default function Route({ stops, openToWork }: { stops: Stop[]; openToWork: boolean }) {
  const route = openToWork ? [...stops, nextStop] : stops;
  const nowIndex = stops.length - 1;

  return (
    <section id="route" className={`${wrap} py-[clamp(56px,8vw,104px)]`}>
      <SectionHeading title="The route so far" note="Stops along the way, and where I’m heading next." />

      <ol
        style={{ '--stops': route.length } as CSSProperties}
        className="grid gap-7 md:grid-cols-[repeat(var(--stops),minmax(0,1fr))] md:gap-0"
      >
        {route.map((s, i) => {
          const last = i === route.length - 1;
          const dashed = route[i + 1]?.next;
          return (
            <li key={i} className="relative grid grid-cols-[34px_minmax(0,1fr)] gap-x-[18px] md:block md:pr-[22px]">
              {!last && (
                <span
                  aria-hidden
                  className={`absolute top-[17px] left-[15px] h-[calc(100%+28px)] w-1 md:top-[15px] md:left-[17px] md:h-1 md:w-full ${
                    dashed
                      ? 'bg-[repeating-linear-gradient(180deg,var(--a2)_0_10px,transparent_10px_18px)] md:bg-[repeating-linear-gradient(90deg,var(--a2)_0_10px,transparent_10px_18px)]'
                      : 'rounded-sm bg-a1'
                  }`}
                />
              )}
              <span
                aria-hidden
                className={`relative z-[1] block size-[34px] rounded-full border-4 ${
                  s.next
                    ? 'border-dashed border-a2 bg-bg'
                    : i === nowIndex
                      ? 'border-a1 bg-a1 shadow-[0_0_0_6px_var(--a4)]'
                      : 'border-a1 bg-bg'
                }`}
              />
              <div className="md:mt-[18px]">
                <p className="font-mono text-xs font-semibold whitespace-nowrap text-a1">{s.when}</p>
                <h3 className="mt-1.5 mb-0.5 font-display text-[19px] leading-tight font-bold">{s.title}</h3>
                <p className="mb-2 text-sm text-muted">{s.org}</p>
                <p className="text-sm text-muted">{s.note}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
