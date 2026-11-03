import { matchCopy } from "@/lib/data/programs";
import { MatchForm } from "../../components/MatchForm";

/** "Not sure where to start?" — copy on the left, matcher form on the right. */
export function Match() {
  return (
    <section aria-labelledby="match-title" className="bg-ink-50 py-[120px]">
      <div className="page-container flex flex-wrap gap-16">
        <div className="flex flex-[1_1_360px] flex-col gap-4">
          <h2
            id="match-title"
            className="font-display text-[clamp(40px,4.5vw,64px)] font-extrabold leading-none tracking-[-0.04em]"
          >
            {matchCopy.title}
          </h2>
          <p className="text-lg text-ink-500">{matchCopy.intro}</p>
        </div>
        <MatchForm />
      </div>
    </section>
  );
}
