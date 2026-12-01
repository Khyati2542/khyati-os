'use client';

import { useEffect, useRef, useState } from 'react';
import { btn } from './ui';

// The hero picture: a live diagram of the LLM router. A request passes the PII
// guard, the router picks a model, and each click updates the odds the way a
// bandit learns from feedback.

type Model = { name: string; weight: number };

const START: Model[] = [
  { name: 'Model A', weight: 0.27 },
  { name: 'Model B', weight: 0.58 },
  { name: 'Model C', weight: 0.15 },
];

export default function RouterLab() {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ W: 560, H: 330 });
  const [models, setModels] = useState(START);
  const [pick, setPick] = useState(1);
  const [req, setReq] = useState(142);
  const [routed, setRouted] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0) setSize({ W: width, H: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  function routeAnother() {
    const r = Math.random();
    const next = r < models[0].weight ? 0 : r < models[0].weight + models[1].weight ? 1 : 2;
    const reward = 0.04 + Math.random() * 0.05;
    const nudged = models.map((m, i) => ({
      ...m,
      weight: Math.max(0.05, m.weight + (i === next ? reward : -reward / 2)),
    }));
    const total = nudged.reduce((a, m) => a + m.weight, 0);
    setModels(nudged.map((m) => ({ ...m, weight: m.weight / total })));
    setPick(next);
    setReq((n) => n + 1);
    setRouted(true);
  }

  // Geometry, in real pixels so text stays the same size at every width.
  const { W, H } = size;
  const narrow = W < 460;
  const pad = 18;
  const mx = W - (narrow ? 118 : 150); // left edge of the model boxes
  const P = { x: pad + 22, y: H / 2 };
  const G = { x: W * 0.3, y: H / 2 };
  const R = { x: W * 0.53, y: H / 2 };
  const ys = [H * 0.17, H * 0.5, H * 0.83];
  const barMax = W - mx - pad - 24;

  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    `M${a.x},${a.y} C${(a.x + b.x) / 2},${a.y} ${(a.x + b.x) / 2},${b.y} ${b.x},${b.y}`;
  const tokenPath = `M${P.x},${P.y} L${G.x},${G.y} L${R.x},${R.y} C${(R.x + mx) / 2},${R.y} ${(R.x + mx) / 2},${ys[pick]} ${mx},${ys[pick]}`;

  const node = (p: { x: number; y: number }, r: number, fill: string, label: string, sub?: string) => (
    <g>
      <circle cx={p.x} cy={p.y} r={r} className={fill} stroke="var(--a1)" strokeWidth={2} />
      <text x={p.x} y={p.y + r + 20} textAnchor="middle" className="fill-ink text-[13px] font-semibold">
        {label}
      </text>
      {sub && (
        <text x={p.x} y={p.y + r + 37} textAnchor="middle" className="fill-muted font-mono text-[12px]">
          {sub}
        </text>
      )}
    </g>
  );

  return (
    <figure className="m-0 rounded-[18px] border border-line bg-card px-[18px] pt-[18px] pb-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
        <strong className="font-semibold text-ink">Inside my LLM router</strong>
        <span className="font-mono">request #0{req}</span>
      </div>

      <div ref={box} className="relative my-1.5 h-[300px] sm:h-[330px]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 size-full"
          role="img"
          aria-label={`A prompt flows through a PII guard to a router, which sends it to ${models[pick].name}.`}
        >
          <path d={curve(P, G)} fill="none" stroke="var(--a1)" strokeWidth={3} />
          <path d={curve(G, R)} fill="none" stroke="var(--a1)" strokeWidth={3} />
          {ys.map((y, i) => (
            <path
              key={i}
              d={curve(R, { x: mx, y })}
              fill="none"
              stroke={i === pick ? 'var(--a1)' : 'var(--a3)'}
              strokeWidth={i === pick ? 3 : 1.5}
              strokeDasharray={i === pick ? undefined : '4 5'}
            />
          ))}

          {node(P, 16, 'fill-a4', 'Prompt', narrow ? undefined : 'user text')}
          {node(G, 20, 'fill-card', 'PII guard', narrow ? undefined : 'redacts')}
          {node(R, 24, 'fill-a1', 'Router', 'bandit')}
          <text x={G.x} y={G.y - 36} textAnchor="middle" className="fill-muted font-mono text-[12px]">
            {narrow ? '▇▇@▇▇.com' : 'email: ▇▇▇▇@▇▇▇.com'}
          </text>

          {models.map((m, i) => {
            const y = ys[i];
            const on = i === pick;
            return (
              <g key={m.name}>
                <rect
                  x={mx}
                  y={y - 22}
                  width={W - mx - pad}
                  height={44}
                  rx={10}
                  className={on ? 'fill-a1' : 'fill-card'}
                  stroke={on ? 'var(--a1)' : 'var(--a3)'}
                />
                <text x={mx + 12} y={y - 3} className={`text-[13px] font-semibold ${on ? 'fill-on1' : 'fill-ink'}`}>
                  {m.name}
                </text>
                <rect
                  x={mx + 12}
                  y={y + 6}
                  width={Math.max(4, barMax * m.weight)}
                  height={6}
                  rx={3}
                  className={on ? 'fill-on1' : 'fill-a2'}
                  opacity={0.85}
                />
                <text
                  x={W - pad - 10}
                  y={y - 3}
                  textAnchor="end"
                  className={`font-mono text-[12px] ${on ? 'fill-on1' : 'fill-muted'}`}
                >
                  {Math.round(m.weight * 100)}%
                </text>
              </g>
            );
          })}

          <circle r={6} className="fill-a1 motion-reduce:hidden" stroke="var(--card)" strokeWidth={2}>
            <animateMotion key={tokenPath} dur="2.6s" repeatCount="indefinite" path={tokenPath} />
          </circle>
        </svg>
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
        <span aria-live="polite">
          {routed
            ? `Sent to ${models[pick].name}. Its feedback nudges the odds for the next request.`
            : 'Prompt is cleaned, then routed to the model that has performed best so far.'}
        </span>
        <button type="button" onClick={routeAnother} className={`${btn} h-9 cursor-pointer text-[13px]`}>
          Route another request ↻
        </button>
      </figcaption>
    </figure>
  );
}
