import Link from "next/link";
import type { QuickSession } from "@/lib/data/explore";
import { Icon } from "@/components/ui/Icon";

export function QuickSessionCard({ session }: { session: QuickSession }) {
  return (
    <Link
      href={session.href}
      aria-label={`${session.title}, ${session.minutes} minutes`}
      className="group flex h-full min-h-60 flex-col justify-between gap-12 rounded-[22px] border border-ink-200 p-6 transition-colors duration-200 hover:border-ink-950"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="font-display text-[64px] font-extrabold leading-[0.9] tracking-[-0.05em]">
          {session.minutes}
          <span className="font-sans text-lg font-semibold tracking-normal text-ink-500"> min</span>
        </p>
        <span
          aria-hidden="true"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-ink-950 text-white"
        >
          <Icon name="play" size={18} />
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-lg font-semibold leading-snug underline-offset-4 group-hover:underline group-focus-visible:underline">
          {session.title}
        </h3>
        <p className="text-sm text-ink-500">{session.meta}</p>
      </div>
    </Link>
  );
}
