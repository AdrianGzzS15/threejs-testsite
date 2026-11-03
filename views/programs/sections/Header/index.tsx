import { programsHeader } from "@/lib/data/programs";

/** Page header: eyebrow, title and intro. */
export function Header() {
  return (
    <section aria-labelledby="programs-title" className="page-container flex flex-col gap-8 pb-14 pt-24">
      <p className="eyebrow text-ink-500">{programsHeader.eyebrow}</p>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1
          id="programs-title"
          className="font-display text-[clamp(64px,10vw,160px)] font-extrabold leading-[0.85] tracking-[-0.055em]"
        >
          {programsHeader.title}
        </h1>
        <p className="max-w-[40ch] text-lg leading-[1.55] text-ink-500">{programsHeader.intro}</p>
      </div>
    </section>
  );
}
