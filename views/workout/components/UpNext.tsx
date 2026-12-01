import { formatTarget } from "@/lib/player/display";
import type { SessionItem } from "@/lib/types/session";

/** The next three items, so you can set up the next station during rest. */
export function UpNext({ items }: { items: SessionItem[] }) {
	if (items.length === 0) return null;
	return (
		<section aria-labelledby="up-next" className="page-container flex flex-col gap-4 pb-16">
			<h2 id="up-next" className="eyebrow text-ink-400">
				Up next
			</h2>
			<ol className="grid gap-3 sm:grid-cols-3">
				{items.map((item) => (
					<li key={item.id} className="flex flex-col gap-1 rounded-2xl bg-ink-900 p-5">
						<span className="font-mono text-xs text-ink-400">{item.block}</span>
						<span className="font-display text-lg font-bold">{item.name}</span>
						<span className="font-mono text-sm text-ink-300">{formatTarget(item.dose)}</span>
					</li>
				))}
			</ol>
		</section>
	);
}
