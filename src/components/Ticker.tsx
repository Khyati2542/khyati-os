// Slow indigo band under the header. The list is repeated so it is wider than
// any screen, then the whole strip slides left by 50% for a seamless loop.

export default function Ticker({ words }: { words: string[] }) {
  const items = [...words, ...words, ...words, ...words];

  return (
    <div className="overflow-hidden border-b border-line bg-a1 text-[13px] text-on1">
      <p className="sr-only">{words.join(' · ')}</p>
      <ul aria-hidden className="flex w-max py-[9px] motion-safe:animate-marquee">
        {items.map((w, i) => (
          <li key={i} className="flex items-center px-[22px] whitespace-nowrap">
            {w}
            <span className="ml-11 text-[9px] opacity-50">◆</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
