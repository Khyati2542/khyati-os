'use client';

import { useEffect, useRef, useState } from 'react';
import type { Prompt } from '@/lib/content/types';
import { SectionHeading, wrap } from './ui';

const CHARS_PER_TICK = 2;
const TICK_MS = 18;

export default function AskAgent({ prompts }: { prompts: Prompt[] }) {
  const [q, setQ] = useState(0); // selected prompt
  const [n, setN] = useState(0); // characters typed so far
  const [started, setStarted] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  const current = prompts[Math.min(q, prompts.length - 1)];
  const full = current?.answer ?? '';

  // Start typing the first answer once the terminal scrolls into view.
  useEffect(() => {
    const el = terminalRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Type a few characters at a time. Reduced motion → show it all at once.
  useEffect(() => {
    if (!started || n >= full.length) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(
      () => setN(reduce ? full.length : Math.min(full.length, n + CHARS_PER_TICK)),
      reduce ? 0 : TICK_MS,
    );
    return () => clearTimeout(t);
  }, [started, n, full.length]);

  if (!current) return null;

  const ask = (i: number) => {
    setQ(i);
    setN(0);
    setStarted(true);
  };

  return (
    <section id="agent" className={`${wrap} py-[clamp(56px,8vw,104px)]`}>
      <SectionHeading
        title="Interrogate my agent"
        note="Pick a question. The answers are scripted for now; a version grounded in my résumé is on the roadmap."
      />

      <div
        ref={terminalRef}
        className="grid overflow-hidden rounded-[18px] bg-term text-term-ink md:grid-cols-[minmax(220px,300px)_minmax(0,1fr)]"
      >
        <div className="flex flex-wrap gap-2 border-b border-term-line p-5 md:flex-col md:flex-nowrap md:border-r md:border-b-0">
          <p className="mb-1 w-full font-mono text-xs text-term-muted">~/khyati $ pick a question</p>
          {prompts.map((p, i) => {
            const active = i === q;
            return (
              <button
                key={p.cmd}
                type="button"
                onClick={() => ask(i)}
                aria-pressed={active}
                className={`cursor-pointer rounded-[9px] border px-3 py-2.5 text-left font-mono text-sm font-medium transition-colors focus-visible:outline-term-accent ${
                  active
                    ? 'border-term-accent bg-term-accent text-term'
                    : 'border-term-line text-[#c9cde0] hover:border-term-accent'
                }`}
              >
                &gt; {p.cmd}
              </button>
            );
          })}
        </div>

        <div className="min-h-[260px] p-6 font-mono text-sm leading-[1.7]">
          <p className="mb-3 text-term-muted">
            <b className="font-semibold text-term-accent">khyati@os</b>:~$ ask &quot;{current.question}&quot;
          </p>

          {/* All answers are stacked invisibly in one grid cell so the box is
              always as tall as the longest answer and never jumps. */}
          <div className="grid">
            {prompts.map((p) => (
              <p key={p.cmd} aria-hidden className="invisible col-start-1 row-start-1">
                {p.answer}▍
              </p>
            ))}
            <p aria-hidden className="col-start-1 row-start-1">
              {full.slice(0, n)}
              <span className="ml-0.5 inline-block h-[1.05em] w-[0.6em] translate-y-[0.15em] bg-term-accent motion-safe:animate-blink" />
            </p>
          </div>
          <p className="sr-only" aria-live="polite">
            {full}
          </p>
        </div>
      </div>
    </section>
  );
}
